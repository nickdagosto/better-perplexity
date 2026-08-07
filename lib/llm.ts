import type { ResearchMode } from "@/lib/types";

interface JsonRequest<T> {
  system: string;
  prompt: string;
  fallback: T;
  temperature?: number;
}

interface LlmResult<T> {
  data: T;
  mode: ResearchMode;
  warning?: string;
}

const OPENAI_RESPONSES_URL = "https://api.openai.com/v1/responses";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function extractTextFromResponse(payload: unknown): string | null {
  if (!isRecord(payload)) {
    return null;
  }

  if (typeof payload.output_text === "string") {
    return payload.output_text;
  }

  const output = payload.output;
  if (!Array.isArray(output)) {
    return null;
  }

  const parts: string[] = [];

  for (const item of output) {
    if (!isRecord(item) || !Array.isArray(item.content)) {
      continue;
    }

    for (const content of item.content) {
      if (isRecord(content) && typeof content.text === "string") {
        parts.push(content.text);
      }
    }
  }

  return parts.length > 0 ? parts.join("\n") : null;
}

function parseJsonPayload<T>(text: string): T {
  const trimmed = text.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  const jsonText = fencedMatch?.[1] ?? trimmed;

  return JSON.parse(jsonText) as T;
}

export async function generateJson<T>({
  system,
  prompt,
  fallback,
  temperature = 0.2,
}: JsonRequest<T>): Promise<LlmResult<T>> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return {
      data: fallback,
      mode: "mock",
      warning: "OPENAI_API_KEY is not configured; using deterministic mock LLM output.",
    };
  }

  const model = process.env.OPENAI_MODEL ?? "gpt-5.6-luna";

  function buildBody(includeTemperature: boolean) {
    return JSON.stringify({
      model,
      ...(includeTemperature ? { temperature } : {}),
      input: [
        {
          role: "system",
          content: [
            {
              type: "input_text",
              text: `${system}\nReturn only valid JSON. Do not include markdown fences or commentary.`,
            },
          ],
        },
        {
          role: "user",
          content: [{ type: "input_text", text: prompt }],
        },
      ],
    });
  }

  // Reasoning-style models (e.g. o1/o3, gpt-5.6-luna) reject the `temperature`
  // parameter outright. Detected lazily on first failure so normal models are unaffected.
  let includeTemperature = true;

  for (let attempt = 0; attempt <= 2; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    try {
      const response = await fetch(OPENAI_RESPONSES_URL, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: buildBody(includeTemperature),
        signal: controller.signal,
      });

      if (response.status === 429) {
        const retryAfter = response.headers.get("Retry-After");
        const delayMs = retryAfter
          ? Math.min(parseInt(retryAfter, 10) * 1000, 60000)
          : Math.min(2000 * 2 ** attempt, 30000);
        clearTimeout(timeoutId);
        if (attempt < 2) {
          await sleep(delayMs);
          continue;
        }
        return { data: fallback, mode: "degraded", warning: "OpenAI rate limited; retry limit reached." };
      }

      if (!response.ok) {
        const errorText = await response.text();

        if (
          includeTemperature &&
          response.status === 400 &&
          errorText.includes("'temperature' is not supported") &&
          attempt < 2
        ) {
          includeTemperature = false;
          clearTimeout(timeoutId);
          continue;
        }

        return {
          data: fallback,
          mode: "degraded",
          warning: `OpenAI request failed with ${response.status}: ${errorText.slice(0, 180)}`,
        };
      }

      const payload: unknown = await response.json();
      const text = extractTextFromResponse(payload);

      if (!text) {
        return {
          data: fallback,
          mode: "degraded",
          warning: "OpenAI response did not include parseable text; using fallback output.",
        };
      }

      return { data: parseJsonPayload<T>(text), mode: "live" };
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return { data: fallback, mode: "degraded", warning: "OpenAI request timed out after 30s." };
      }
      return {
        data: fallback,
        mode: "degraded",
        warning: error instanceof Error ? error.message : "Unknown OpenAI adapter error.",
      };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  return { data: fallback, mode: "degraded", warning: "OpenAI request failed after retries." };
}
