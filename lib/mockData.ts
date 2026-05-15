import type {
  AgentResult,
  AgentRole,
  CoverageIndicators,
  FinalAnswer,
  SearchResult,
  SourceCitation,
} from "@/lib/types";

const nowIso = () => new Date().toISOString();

const roleNames: Record<AgentRole, string> = {
  "source-scout": "Source Scout",
  skeptic: "Skeptic",
  analyst: "Analyst",
  synthesizer: "Synthesizer",
};

export function buildFocusedSearchQueries(query: string) {
  const trimmed = query.trim();

  return [
    trimmed,
    `${trimmed} latest evidence and data`,
    `${trimmed} counterarguments risks criticism`,
    `${trimmed} timeline key facts stakeholders`,
    `${trimmed} expert analysis implications`,
  ];
}

export function buildMockSearchResults(query: string): SearchResult[] {
  const slug = encodeURIComponent(query.trim().toLowerCase().replace(/\s+/g, "-"));

  return [
    {
      id: "src-1",
      title: `Research dossier: ${query}`,
      url: `https://example.com/research/${slug}`,
      snippet:
        "Mock source covering the strongest available claims, evidence quality, and the main context a researcher would inspect first.",
      provider: "mock",
      score: 0.92,
      publishedDate: "2026-04-18",
    },
    {
      id: "src-2",
      title: `Recent signals and primary data for ${query}`,
      url: `https://example.com/data/${slug}`,
      snippet:
        "Mock source with recent figures, trend signals, and primary-data-style references for the research question.",
      provider: "mock",
      score: 0.86,
      publishedDate: "2026-03-29",
    },
    {
      id: "src-3",
      title: `Counterarguments and weak claims around ${query}`,
      url: `https://example.com/critique/${slug}`,
      snippet:
        "Mock source focused on disputed assumptions, selection effects, incentives, and claims that need stronger evidence.",
      provider: "mock",
      score: 0.81,
      publishedDate: "2026-02-12",
    },
    {
      id: "src-4",
      title: `Timeline, entities, and implications: ${query}`,
      url: `https://example.com/timeline/${slug}`,
      snippet:
        "Mock source organizing the topic into a timeline, named stakeholders, decision points, and second-order implications.",
      provider: "mock",
      score: 0.78,
      publishedDate: "2026-01-24",
    },
    {
      id: "src-5",
      title: `Expert briefing note on ${query}`,
      url: `https://example.com/briefing/${slug}`,
      snippet:
        "Mock source that reads like an expert briefing note with a balanced view of adoption, constraints, and open questions.",
      provider: "mock",
      score: 0.74,
      publishedDate: "2025-12-08",
    },
  ];
}

export function toCitation(source: SearchResult): SourceCitation {
  return {
    id: source.id,
    title: source.title,
    url: source.url,
    snippet: source.snippet,
    provider: source.provider,
    publishedDate: source.publishedDate,
  };
}

export function buildMockAgentResult(
  role: AgentRole,
  query: string,
  sources: SearchResult[],
): AgentResult {
  const citations = sources.slice(0, role === "skeptic" ? 4 : 3).map((source) => source.id);
  const startedAt = nowIso();

  const templates: Record<AgentRole, Pick<AgentResult, "summary" | "findings" | "confidence">> = {
    "source-scout": {
      summary:
        "Found a balanced starter set of sources spanning baseline context, recent signals, critique, and timeline analysis.",
      findings: [
        `The query "${query}" benefits from separating current evidence from longer-running structural claims.`,
        "The strongest source mix includes at least one current overview, one data-heavy reference, and one explicit critique.",
        "Mock mode is active, so links demonstrate the citation workflow rather than live web retrieval.",
      ],
      confidence: 0.72,
    },
    skeptic: {
      summary:
        "Flagged the main uncertainty as evidence freshness and whether the cited claims generalize beyond the source context.",
      findings: [
        "Claims that rely on recent market or policy movement could change quickly.",
        "Several likely conclusions depend on definitions, measurement windows, and incentives of the actors involved.",
        "The answer should avoid treating directional signals as settled consensus.",
      ],
      confidence: 0.67,
    },
    analyst: {
      summary:
        "Extracted the key facts into a decision-ready frame: what is known, what matters, and where the implications land.",
      findings: [
        "The most useful framing is evidence first, then actors, then implications.",
        "Recentness and source diversity are the largest drivers of confidence.",
        "The practical answer should distinguish near-term signals from durable fundamentals.",
      ],
      confidence: 0.7,
    },
    synthesizer: {
      summary:
        "Merged the scout, skeptic, and analyst outputs into a concise answer with citations and explicit uncertainty.",
      findings: [
        "The final response emphasizes what can be supported now while naming what would change the answer.",
        "Confidence is moderate because the mock adapter cannot verify live source freshness.",
        "The brief is formatted for quick sharing with source links and caveats intact.",
      ],
      confidence: 0.69,
    },
  };

  return {
    role,
    name: roleNames[role],
    status: "complete",
    citations,
    startedAt,
    completedAt: nowIso(),
    ...templates[role],
  };
}

export function buildCoverageIndicators(sources: SearchResult[]): CoverageIndicators {
  const providerCount = new Set(sources.map((source) => source.provider)).size;
  const sourceDiversity = Math.min(1, sources.length / 6 + providerCount * 0.08);
  const hasCritique = sources.some((source) =>
    `${source.title} ${source.snippet}`.toLowerCase().match(/critic|risk|counter|weak|skeptic/),
  );

  return {
    sourceDiversity,
    citationDensity: Math.min(1, sources.length / 5),
    contradictionCheck: hasCritique ? 0.82 : 0.58,
    recency: sources.some((source) => source.publishedDate?.startsWith("2026")) ? 0.82 : 0.62,
  };
}

export function buildResearchBrief(query: string, answer: Omit<FinalAnswer, "researchBrief">) {
  const citations = answer.citations
    .map((citation, index) => `${index + 1}. ${citation.title} — ${citation.url}`)
    .join("\n");
  const summary = answer.executiveSummary.map((item) => `- ${item}`).join("\n");
  const changeDrivers = answer.changeDrivers.map((item) => `- ${item}`).join("\n");
  const disagreements = answer.disagreements.map((item) => `- ${item}`).join("\n");

  return `# Research Brief: ${query}

## Executive Summary
${summary}

## Detailed Answer
${answer.detailedAnswer}

## Confidence
${Math.round(answer.confidenceScore * 100)}%

## What Could Change This Answer
${changeDrivers}

## Disagreements and Uncertainty
${disagreements}

## Sources
${citations}`;
}

export function buildMockFinalAnswer(
  query: string,
  sources: SearchResult[],
): FinalAnswer {
  const citations = sources.slice(0, 4).map(toCitation);
  const answerWithoutBrief = {
    executiveSummary: [
      `The best current answer to "${query}" is directional rather than absolute: the evidence supports a measured conclusion, but the confidence depends on source freshness and definitions.`,
      "The strongest read comes from combining current signals with a counterargument pass instead of relying on a single optimistic narrative.",
      "Mock mode is active, so the structure, agent workflow, citations, and export behavior are fully demonstrable while live retrieval waits for API keys.",
    ],
    detailedAnswer:
      `For ${query}, the multi-agent pass suggests a pragmatic answer: treat the available evidence as a set of signals, not a final verdict. The Source Scout prioritizes sources that separate current observations from broader claims. The Analyst converts those observations into a timeline, stakeholder map, and implication set. The Skeptic keeps the answer honest by calling out where evidence could be stale, overly narrow, or dependent on definitions.\n\nThe result is a moderately confident conclusion. If this were running with live provider keys, the same pipeline would replace these mock citations with fresh search results, then ask each agent to reason over the retrieved snippets before synthesis. That architecture matters because it keeps retrieval, critique, extraction, and writing as separate steps instead of collapsing everything into a single chat response.`,
    citations,
    confidenceScore: 0.69,
    changeDrivers: [
      "New primary data, filings, benchmark results, policy changes, or credible reporting that shifts the evidence base.",
      "A clearer definition of the research scope, timeframe, geography, or stakeholder group.",
      "Contradictory sources from more authoritative or more recent references than the current set.",
    ],
    disagreements: [
      "Optimistic interpretations may overweight early signals while skeptical interpretations may underweight compounding adoption or learning effects.",
      "Some claims are sensitive to the measurement window and could reverse if the latest data is unusually noisy.",
    ],
    coverage: buildCoverageIndicators(sources),
  };

  return {
    ...answerWithoutBrief,
    researchBrief: buildResearchBrief(query, answerWithoutBrief),
  };
}
