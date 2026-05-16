import {
  buildFocusedSearchQueries,
  buildMockSearchResults,
} from "@/lib/mockData";
import type { ResearchMode, SearchProviderName, SearchResult } from "@/lib/types";

interface SearchBundle {
  searchQueries: string[];
  sources: SearchResult[];
  mode: ResearchMode;
  warnings: string[];
}

interface SearchAdapter {
  name: SearchProviderName;
  search(query: string, maxResults: number): Promise<SearchResult[]>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function stringValue(value: unknown) {
  return typeof value === "string" ? value : undefined;
}

function numberValue(value: unknown) {
  return typeof value === "number" ? value : undefined;
}

function withTimeout(ms: number) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ms);

  return {
    signal: controller.signal,
    clear: () => clearTimeout(timeout),
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJson(url: string, init?: RequestInit): Promise<unknown> {
  let lastError: Error = new Error("No fetch attempts made.");

  for (let attempt = 0; attempt <= 2; attempt++) {
    const { signal, clear } = withTimeout(10000);

    try {
      const response = await fetch(url, { ...init, signal });

      if (response.status === 429) {
        const retryAfter = response.headers.get("Retry-After");
        const delayMs = retryAfter
          ? Math.min(parseInt(retryAfter, 10) * 1000, 30000)
          : Math.min(1000 * 2 ** attempt, 10000);
        lastError = new Error("Search provider rate limited (429).");
        clear();
        await sleep(delayMs);
        continue;
      }

      if (!response.ok) {
        throw new Error(`Search provider returned ${response.status}.`);
      }

      return (await response.json()) as unknown;
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        throw new Error("Search provider request timed out.");
      }
      lastError = error instanceof Error ? error : new Error("Unknown search error.");
      if (attempt < 2) {
        clear();
        await sleep(Math.min(500 * 2 ** attempt, 5000));
      }
    } finally {
      clear();
    }
  }

  throw lastError;
}

function getTavilyAdapter(apiKey: string): SearchAdapter {
  return {
    name: "tavily",
    async search(query, maxResults) {
      const payload = await fetchJson("https://api.tavily.com/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          api_key: apiKey,
          query,
          max_results: maxResults,
          search_depth: "advanced",
          include_answer: false,
        }),
      });

      const results = isRecord(payload) && Array.isArray(payload.results) ? payload.results : [];

      return results.flatMap((item, index): SearchResult[] => {
        if (!isRecord(item)) {
          return [];
        }

        const url = stringValue(item.url);
        const title = stringValue(item.title);
        const snippet = stringValue(item.content) ?? stringValue(item.snippet);

        if (!url || !title || !snippet) {
          return [];
        }

        return [
          {
            id: `tavily-${index + 1}`,
            title,
            url,
            snippet,
            provider: "tavily",
            score: numberValue(item.score),
            publishedDate: stringValue(item.published_date),
          },
        ];
      });
    },
  };
}

function getExaAdapter(apiKey: string): SearchAdapter {
  return {
    name: "exa",
    async search(query, maxResults) {
      const payload = await fetchJson("https://api.exa.ai/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
        },
        body: JSON.stringify({
          query,
          numResults: maxResults,
          contents: {
            text: true,
          },
        }),
      });

      const results = isRecord(payload) && Array.isArray(payload.results) ? payload.results : [];

      return results.flatMap((item, index): SearchResult[] => {
        if (!isRecord(item)) {
          return [];
        }

        const url = stringValue(item.url);
        const title = stringValue(item.title);
        const snippet =
          stringValue(item.text) ?? stringValue(item.summary) ?? stringValue(item.highlights);

        if (!url || !title || !snippet) {
          return [];
        }

        return [
          {
            id: `exa-${index + 1}`,
            title,
            url,
            snippet,
            provider: "exa",
            score: numberValue(item.score),
            publishedDate: stringValue(item.publishedDate),
          },
        ];
      });
    },
  };
}

function getSerpApiAdapter(apiKey: string): SearchAdapter {
  return {
    name: "serpapi",
    async search(query, maxResults) {
      const url = new URL("https://serpapi.com/search.json");
      url.searchParams.set("engine", "google");
      url.searchParams.set("q", query);
      url.searchParams.set("api_key", apiKey);
      url.searchParams.set("num", String(maxResults));

      const payload = await fetchJson(url.toString());
      const results =
        isRecord(payload) && Array.isArray(payload.organic_results)
          ? payload.organic_results
          : [];

      return results.flatMap((item, index): SearchResult[] => {
        if (!isRecord(item)) {
          return [];
        }

        const urlValue = stringValue(item.link);
        const title = stringValue(item.title);
        const snippet = stringValue(item.snippet);

        if (!urlValue || !title || !snippet) {
          return [];
        }

        return [
          {
            id: `serpapi-${index + 1}`,
            title,
            url: urlValue,
            snippet,
            provider: "serpapi",
            publishedDate: stringValue(item.date),
          },
        ];
      });
    },
  };
}

function getSearchAdapter(): SearchAdapter | null {
  if (process.env.TAVILY_API_KEY) {
    return getTavilyAdapter(process.env.TAVILY_API_KEY);
  }

  if (process.env.EXA_API_KEY) {
    return getExaAdapter(process.env.EXA_API_KEY);
  }

  if (process.env.SERPAPI_API_KEY) {
    return getSerpApiAdapter(process.env.SERPAPI_API_KEY);
  }

  return null;
}

function dedupeSources(sources: SearchResult[]) {
  const seen = new Set<string>();
  const deduped: SearchResult[] = [];

  for (const source of sources) {
    const key = source.url.replace(/\/$/, "");

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    deduped.push({
      ...source,
      id: `src-${deduped.length + 1}`,
    });
  }

  return deduped;
}

export async function retrieveSources(query: string): Promise<SearchBundle> {
  const searchQueries = buildFocusedSearchQueries(query);
  const adapter = getSearchAdapter();

  if (!adapter) {
    return {
      searchQueries,
      sources: buildMockSearchResults(query),
      mode: "mock",
      warnings: ["No search API key configured; using mock search results."],
    };
  }

  const settled = await Promise.allSettled(
    searchQueries.map((focusedQuery) => adapter.search(focusedQuery, 3)),
  );
  const warnings = settled.flatMap((result, index) => {
    if (result.status === "fulfilled") {
      return [];
    }

    return [
      `${adapter.name} failed for "${searchQueries[index]}": ${
        result.reason instanceof Error ? result.reason.message : "Unknown search error"
      }`,
    ];
  });

  const sources = dedupeSources(
    settled.flatMap((result) => (result.status === "fulfilled" ? result.value : [])),
  ).slice(0, 8);

  if (sources.length === 0) {
    return {
      searchQueries,
      sources: buildMockSearchResults(query),
      mode: "degraded",
      warnings: [
        ...warnings,
        `${adapter.name} returned no usable sources; using mock search results.`,
      ],
    };
  }

  return {
    searchQueries,
    sources,
    mode: warnings.length > 0 ? "degraded" : "live",
    warnings,
  };
}
