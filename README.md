# Better-Perplexity: Multi-Agent Research Workspace

A polished take-home demo for Tenex/10X: a Next.js research workspace where a user asks a question, multiple specialist agents work over web-search results in parallel, and the app returns a structured, cited research brief.

The app runs without API keys by falling back to deterministic mock search and mock LLM output. Add keys and the same interfaces switch to live providers.

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Copy `.env.example` to `.env.local` for live mode:

```bash
OPENAI_API_KEY=...
OPENAI_MODEL=gpt-4.1-mini

TAVILY_API_KEY=...
# or
EXA_API_KEY=...
# or
SERPAPI_API_KEY=...
```

Search provider priority is Tavily, then Exa, then SerpAPI. If none are configured, or if a provider fails, the API returns a degraded/mock session with warnings surfaced in the UI.

## Architecture

```text
app/
  page.tsx                  # App shell
  api/research/route.ts     # Research orchestration endpoint
components/
  ResearchWorkspace.tsx     # Client workspace state and layout
  ResearchInput.tsx         # Prompt composer
  AgentActivityPanel.tsx    # Agent progress and coverage indicators
  FinalAnswer.tsx           # Structured answer artifact
  SourceList.tsx            # Retrieved sources
  ResearchBrief.tsx         # Copyable markdown export
lib/
  types.ts                  # Shared contracts
  search.ts                 # Tavily/Exa/SerpAPI/mock search adapters
  llm.ts                    # OpenAI Responses API JSON helper
  agents.ts                 # Parallel specialist agent execution
  synthesis.ts              # Final synthesis agent
  mockData.ts               # Deterministic local fallback data
```

The API route is the boundary between UI and agent work. The frontend never calls OpenAI or search providers directly.

## Agent Pipeline

1. Receive the research query.
2. Generate 3-5 focused search queries.
3. Retrieve and dedupe sources through the configured search adapter.
4. Run Source Scout, Skeptic, and Analyst concurrently with `Promise.all`.
5. Run Synthesizer over the specialist results and sources.
6. Return a typed `ResearchSession` with agents, citations, confidence, coverage, warnings, and a copyable brief.

## Tradeoffs

- The demo uses a single JSON-returning endpoint instead of a streaming transport. The UI still shows staged live progress while the server performs the full run.
- The OpenAI adapter uses direct `fetch` calls to the Responses API instead of adding SDK weight.
- Source snippets are used as the research context. A production system would add page fetching, extraction, ranking, and source-quality scoring.
- Mock mode is intentionally first-class so reviewers can run the app immediately without credential setup.

## How This Differs From A Basic Perplexity Clone

A basic clone retrieves sources and asks one model to answer. This app separates the work into visible roles: retrieval coverage, skeptical critique, structured analysis, and final synthesis. The result is more inspectable, easier to degrade gracefully, and better suited to future extensions like agent-level streaming, source audits, or human review checkpoints.

## Future Improvements

- Stream server-sent events for real-time agent status and partial findings.
- Add source extraction, reranking, and duplicate clustering.
- Persist research sessions locally or in a lightweight database.
- Add citation-to-claim highlighting in the final answer.
- Support provider selection and per-agent model configuration.
