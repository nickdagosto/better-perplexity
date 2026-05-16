import type { AgentResult, CoverageIndicators, SearchResult } from "@/lib/types";
import { clampScore } from "@/lib/utils";

export interface SourceQuality {
  label: string;
  grade: "A" | "B" | "C";
  score: number;
  domain: string;
  freshness: string;
  tags: string[];
}

export interface CoverageVerdict {
  label: string;
  detail: string;
  score: number;
}

const currentYear = new Date().getFullYear();

function readableDomain(url: string) {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "");

    return hostname;
  } catch {
    return "unknown source";
  }
}

function textIncludes(source: SearchResult, pattern: RegExp) {
  return pattern.test(`${source.title} ${source.snippet}`.toLowerCase());
}

function freshnessScore(source: SearchResult) {
  if (!source.publishedDate) {
    return 0.48;
  }

  const year = Number(source.publishedDate.slice(0, 4));

  if (!Number.isFinite(year)) {
    return 0.5;
  }

  if (year >= currentYear) {
    return 0.95;
  }

  if (year === currentYear - 1) {
    return 0.78;
  }

  if (year === currentYear - 2) {
    return 0.58;
  }

  return 0.36;
}

export function assessSourceQuality(source: SearchResult): SourceQuality {
  const relevance = source.score ?? (source.provider === "mock" ? 0.72 : 0.68);
  const freshness = freshnessScore(source);
  const dataSignal = textIncludes(source, /data|dataset|filing|benchmark|survey|report|study/);
  const critiqueSignal = textIncludes(source, /critic|risk|counter|weak|skeptic|disputed/);
  const expertSignal = textIncludes(source, /expert|briefing|analysis|dossier|primary/);
  const providerBoost = source.provider === "mock" ? -0.08 : 0.04;
  const signalBoost = [dataSignal, critiqueSignal, expertSignal].filter(Boolean).length * 0.04;
  const score = clampScore(relevance * 0.58 + freshness * 0.3 + providerBoost + signalBoost);
  const tags = [
    dataSignal ? "Data signal" : null,
    critiqueSignal ? "Counterpoint" : null,
    expertSignal ? "Expert context" : null,
    freshness > 0.8 ? "Fresh" : null,
    source.provider === "mock" ? "Demo source" : null,
  ].filter((tag): tag is string => Boolean(tag));

  return {
    label: score >= 0.78 ? "High signal" : score >= 0.58 ? "Useful context" : "Needs backup",
    grade: score >= 0.78 ? "A" : score >= 0.58 ? "B" : "C",
    score,
    domain: readableDomain(source.url),
    freshness:
      freshness >= 0.9
        ? "Current"
        : freshness >= 0.7
          ? "Recent"
          : source.publishedDate
            ? "Older"
            : "Undated",
    tags,
  };
}

export function getCoverageVerdict(coverage?: CoverageIndicators): CoverageVerdict {
  if (!coverage) {
    return {
      label: "Awaiting evidence",
      detail: "Coverage metrics will resolve after retrieval and synthesis.",
      score: 0,
    };
  }

  const score =
    coverage.sourceDiversity * 0.28 +
    coverage.citationDensity * 0.24 +
    coverage.contradictionCheck * 0.28 +
    coverage.recency * 0.2;

  if (score >= 0.78) {
    return {
      label: "Strong coverage",
      detail: "The answer has diverse sources, explicit critique, and enough citation density.",
      score,
    };
  }

  if (score >= 0.58) {
    return {
      label: "Workable coverage",
      detail: "Good for a demo brief, but one or two stronger references would improve confidence.",
      score,
    };
  }

  return {
    label: "Thin coverage",
    detail: "Treat this as provisional until retrieval finds stronger supporting and opposing sources.",
    score,
  };
}

export function getConfidenceLabel(score: number) {
  if (score >= 0.82) {
    return "High confidence";
  }

  if (score >= 0.62) {
    return "Moderate confidence";
  }

  return "Low confidence";
}

export function getAgentEvidenceCount(agent: AgentResult) {
  return agent.citations.length;
}
