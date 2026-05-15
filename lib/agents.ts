import { generateJson } from "@/lib/llm";
import {
  buildMockAgentResult,
  buildMockFinalAnswer,
  toCitation,
} from "@/lib/mockData";
import { retrieveSources } from "@/lib/search";
import { runSynthesis } from "@/lib/synthesis";
import type {
  AgentResult,
  AgentRole,
  ResearchMode,
  ResearchSession,
  SearchResult,
} from "@/lib/types";

interface AgentCompletion {
  summary: string;
  findings: string[];
  citations: string[];
  confidence: number;
}

interface AgentRun {
  agent: AgentResult;
  mode: ResearchMode;
  warning?: string;
}

const agentPrompts: Record<
  Exclude<AgentRole, "synthesizer">,
  { name: string; mission: string }
> = {
  "source-scout": {
    name: "Source Scout",
    mission:
      "Evaluate source relevance, coverage, freshness, and what source types are missing.",
  },
  skeptic: {
    name: "Skeptic",
    mission:
      "Look for counterarguments, contradictions, weak claims, incentives, and confidence reducers.",
  },
  analyst: {
    name: "Analyst",
    mission:
      "Extract key facts, timelines, entities, causal factors, implications, and decision-useful structure.",
  },
};

function sourceContext(sources: SearchResult[]) {
  return sources
    .map(
      (source) =>
        `[${source.id}] ${source.title}\nURL: ${source.url}\nSnippet: ${source.snippet}`,
    )
    .join("\n\n");
}

function normalizeCompletion(
  completion: AgentCompletion,
  fallback: AgentResult,
): AgentCompletion {
  return {
    summary: completion.summary || fallback.summary,
    findings:
      Array.isArray(completion.findings) && completion.findings.length > 0
        ? completion.findings.slice(0, 6)
        : fallback.findings,
    citations:
      Array.isArray(completion.citations) && completion.citations.length > 0
        ? completion.citations.slice(0, 5)
        : fallback.citations,
    confidence:
      typeof completion.confidence === "number" ? completion.confidence : fallback.confidence,
  };
}

async function runAgent(
  role: Exclude<AgentRole, "synthesizer">,
  query: string,
  sources: SearchResult[],
): Promise<AgentRun> {
  const prompt = agentPrompts[role];
  const fallbackAgent = buildMockAgentResult(role, query, sources);
  const startedAt = new Date().toISOString();
  const llmResult = await generateJson<AgentCompletion>({
    system: `You are ${prompt.name}, one specialist inside a multi-agent research workspace. ${prompt.mission}`,
    prompt: `Research question:
${query}

Sources:
${sourceContext(sources)}

Return JSON with this shape:
{
  "summary": "one sentence",
  "findings": ["3-6 crisp findings"],
  "citations": ["source ids used, such as src-1"],
  "confidence": 0.0
}`,
    fallback: {
      summary: fallbackAgent.summary,
      findings: fallbackAgent.findings,
      citations: fallbackAgent.citations,
      confidence: fallbackAgent.confidence,
    },
    temperature: 0.18,
  });

  const completion = normalizeCompletion(llmResult.data, fallbackAgent);

  return {
    mode: llmResult.mode,
    warning: llmResult.warning,
    agent: {
      role,
      name: prompt.name,
      status: "complete",
      summary: completion.summary,
      findings: completion.findings,
      citations: completion.citations,
      confidence: completion.confidence,
      startedAt,
      completedAt: new Date().toISOString(),
    },
  };
}

function resolveMode(modes: ResearchMode[]): ResearchMode {
  if (modes.every((mode) => mode === "live")) {
    return "live";
  }

  if (modes.every((mode) => mode === "mock")) {
    return "mock";
  }

  return "degraded";
}

export async function runResearchSession(query: string): Promise<ResearchSession> {
  const sessionStart = Date.now();
  const createdAt = new Date().toISOString();
  const searchBundle = await retrieveSources(query);
  const specialistRuns = await Promise.all([
    runAgent("source-scout", query, searchBundle.sources),
    runAgent("skeptic", query, searchBundle.sources),
    runAgent("analyst", query, searchBundle.sources),
  ]);
  const synthesisRun = await runSynthesis(query, searchBundle.sources, specialistRuns.map((run) => run.agent));
  const completedAt = new Date().toISOString();
  const allWarnings = [
    ...searchBundle.warnings,
    ...specialistRuns.flatMap((run) => (run.warning ? [run.warning] : [])),
    ...(synthesisRun.warning ? [synthesisRun.warning] : []),
  ];
  const finalAnswer =
    synthesisRun.finalAnswer ??
    buildMockFinalAnswer(query, searchBundle.sources.length ? searchBundle.sources : []);

  if (finalAnswer.citations.length === 0) {
    finalAnswer.citations = searchBundle.sources.slice(0, 3).map(toCitation);
  }

  return {
    id: crypto.randomUUID(),
    query,
    createdAt,
    completedAt,
    elapsedMs: Date.now() - sessionStart,
    mode: resolveMode([
      searchBundle.mode,
      ...specialistRuns.map((run) => run.mode),
      synthesisRun.mode,
    ]),
    searchQueries: searchBundle.searchQueries,
    sources: searchBundle.sources,
    agents: [...specialistRuns.map((run) => run.agent), synthesisRun.agent],
    finalAnswer,
    warnings: Array.from(new Set(allWarnings)).slice(0, 8),
  };
}
