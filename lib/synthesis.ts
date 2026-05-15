import { generateJson } from "@/lib/llm";
import {
  buildCoverageIndicators,
  buildMockAgentResult,
  buildMockFinalAnswer,
  buildResearchBrief,
  toCitation,
} from "@/lib/mockData";
import type {
  AgentResult,
  FinalAnswer,
  ResearchMode,
  SearchResult,
  SourceCitation,
} from "@/lib/types";
import { clampScore } from "@/lib/utils";

interface SynthesisCompletion {
  executiveSummary: string[];
  detailedAnswer: string;
  citations: string[];
  confidenceScore: number;
  changeDrivers: string[];
  disagreements: string[];
}

interface SynthesisRun {
  agent: AgentResult;
  finalAnswer: FinalAnswer;
  mode: ResearchMode;
  warning?: string;
}

function sourceContext(sources: SearchResult[]) {
  return sources
    .map(
      (source) =>
        `[${source.id}] ${source.title}\nURL: ${source.url}\nSnippet: ${source.snippet}`,
    )
    .join("\n\n");
}

function agentContext(agents: AgentResult[]) {
  return agents
    .map(
      (agent) =>
        `${agent.name}\nSummary: ${agent.summary}\nFindings:\n${agent.findings
          .map((finding) => `- ${finding}`)
          .join("\n")}\nCitations: ${agent.citations.join(", ")}`,
    )
    .join("\n\n");
}

function citationsFromIds(ids: string[], sources: SearchResult[]): SourceCitation[] {
  const sourceMap = new Map(sources.map((source) => [source.id, source]));
  const citations = ids
    .flatMap((id) => {
      const source = sourceMap.get(id);
      return source ? [toCitation(source)] : [];
    })
    .slice(0, 6);

  if (citations.length > 0) {
    return citations;
  }

  return sources.slice(0, 4).map(toCitation);
}

function normalizeSynthesis(
  completion: SynthesisCompletion,
  fallback: FinalAnswer,
): SynthesisCompletion {
  return {
    executiveSummary:
      Array.isArray(completion.executiveSummary) && completion.executiveSummary.length > 0
        ? completion.executiveSummary.slice(0, 4)
        : fallback.executiveSummary,
    detailedAnswer: completion.detailedAnswer || fallback.detailedAnswer,
    citations:
      Array.isArray(completion.citations) && completion.citations.length > 0
        ? completion.citations.slice(0, 6)
        : fallback.citations.map((citation) => citation.id),
    confidenceScore:
      typeof completion.confidenceScore === "number"
        ? clampScore(completion.confidenceScore)
        : fallback.confidenceScore,
    changeDrivers:
      Array.isArray(completion.changeDrivers) && completion.changeDrivers.length > 0
        ? completion.changeDrivers.slice(0, 5)
        : fallback.changeDrivers,
    disagreements:
      Array.isArray(completion.disagreements) && completion.disagreements.length > 0
        ? completion.disagreements.slice(0, 5)
        : fallback.disagreements,
  };
}

export async function runSynthesis(
  query: string,
  sources: SearchResult[],
  agents: AgentResult[],
): Promise<SynthesisRun> {
  const fallback = buildMockFinalAnswer(query, sources);
  const fallbackAgent = buildMockAgentResult("synthesizer", query, sources);
  const startedAt = new Date().toISOString();
  const llmResult = await generateJson<SynthesisCompletion>({
    system:
      "You are Synthesizer, the final agent in a multi-agent research workspace. Merge specialist findings into a precise, cited answer. Be concise, explicit about uncertainty, and never cite a source id that was not provided.",
    prompt: `Research question:
${query}

Specialist agent outputs:
${agentContext(agents)}

Sources:
${sourceContext(sources)}

Return JSON with this shape:
{
  "executiveSummary": ["2-4 concise bullets"],
  "detailedAnswer": "3-6 paragraphs with inline source ids like [src-1] where useful",
  "citations": ["source ids used"],
  "confidenceScore": 0.0,
  "changeDrivers": ["what could change this answer"],
  "disagreements": ["notable disagreements or uncertainty"]
}`,
    fallback: {
      executiveSummary: fallback.executiveSummary,
      detailedAnswer: fallback.detailedAnswer,
      citations: fallback.citations.map((citation) => citation.id),
      confidenceScore: fallback.confidenceScore,
      changeDrivers: fallback.changeDrivers,
      disagreements: fallback.disagreements,
    },
    temperature: 0.22,
  });

  const completion = normalizeSynthesis(llmResult.data, fallback);
  const citations = citationsFromIds(completion.citations, sources);
  const answerWithoutBrief = {
    executiveSummary: completion.executiveSummary,
    detailedAnswer: completion.detailedAnswer,
    citations,
    confidenceScore: completion.confidenceScore,
    changeDrivers: completion.changeDrivers,
    disagreements: completion.disagreements,
    coverage: buildCoverageIndicators(sources),
  };

  return {
    mode: llmResult.mode,
    warning: llmResult.warning,
    agent: {
      role: "synthesizer",
      name: "Synthesizer",
      status: "complete",
      summary: fallbackAgent.summary,
      findings: [
        "Merged specialist findings into a structured answer.",
        `Selected ${citations.length} citation${citations.length === 1 ? "" : "s"} for the final brief.`,
        "Carried forward uncertainty and change drivers instead of hiding caveats.",
      ],
      citations: citations.map((citation) => citation.id),
      confidence: completion.confidenceScore,
      startedAt,
      completedAt: new Date().toISOString(),
    },
    finalAnswer: {
      ...answerWithoutBrief,
      researchBrief: buildResearchBrief(query, answerWithoutBrief),
    },
  };
}
