export type ResearchMode = "live" | "mock" | "degraded";

export type SearchProviderName = "tavily" | "exa" | "serpapi" | "mock";

export type AgentRole =
  | "source-scout"
  | "skeptic"
  | "analyst"
  | "synthesizer";

export type AgentStatus = "queued" | "running" | "complete" | "error";

export interface SearchResult {
  id: string;
  title: string;
  url: string;
  snippet: string;
  provider: SearchProviderName;
  score?: number;
  publishedDate?: string;
}

export interface SourceCitation {
  id: string;
  title: string;
  url: string;
  snippet: string;
  provider: SearchProviderName;
  publishedDate?: string;
}

export interface AgentResult {
  role: AgentRole;
  name: string;
  status: AgentStatus;
  summary: string;
  findings: string[];
  citations: string[];
  confidence: number;
  startedAt: string;
  completedAt?: string;
  error?: string;
}

export interface CoverageIndicators {
  sourceDiversity: number;
  citationDensity: number;
  contradictionCheck: number;
  recency: number;
}

export interface FinalAnswer {
  executiveSummary: string[];
  detailedAnswer: string;
  citations: SourceCitation[];
  confidenceScore: number;
  changeDrivers: string[];
  disagreements: string[];
  coverage: CoverageIndicators;
  researchBrief: string;
}

export interface ResearchSession {
  id: string;
  query: string;
  createdAt: string;
  completedAt: string;
  elapsedMs: number;
  mode: ResearchMode;
  searchQueries: string[];
  sources: SearchResult[];
  agents: AgentResult[];
  finalAnswer: FinalAnswer;
  warnings: string[];
}

export interface ResearchRequest {
  query: string;
}
