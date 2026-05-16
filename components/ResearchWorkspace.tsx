"use client";

import { BrainCircuit } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AgentActivityPanel } from "@/components/AgentActivityPanel";
import { FinalAnswer } from "@/components/FinalAnswer";
import { ResearchBrief } from "@/components/ResearchBrief";
import { ResearchInput } from "@/components/ResearchInput";
import { SourceList } from "@/components/SourceList";
import type { AgentResult, AgentRole, ResearchSession } from "@/lib/types";

const agentOrder: Array<{
  role: AgentRole;
  name: string;
  queued: string;
  running: string;
  complete: string;
  runningFindings: string[];
  completeFindings: string[];
}> = [
  {
    role: "source-scout",
    name: "Source Scout",
    queued: "Waiting for query fan-out and source retrieval.",
    running: "Searching focused variants, deduping links, and scoring source coverage.",
    complete: "Source set ranked by relevance, freshness, and coverage role.",
    runningFindings: ["Query fan-out active", "Checking source mix"],
    completeFindings: ["Coverage map ready", "Best citations promoted"],
  },
  {
    role: "skeptic",
    name: "Skeptic",
    queued: "Waiting for retrieved evidence.",
    running: "Stress-testing assumptions, incentives, and claims that may not generalize.",
    complete: "Counterarguments and weak spots have been isolated for synthesis.",
    runningFindings: ["Scanning for contradictions", "Separating claims from evidence"],
    completeFindings: ["Risks identified", "Uncertainty preserved"],
  },
  {
    role: "analyst",
    name: "Analyst",
    queued: "Waiting for source snippets.",
    running: "Extracting facts, timelines, entities, and practical implications.",
    complete: "Fact pattern converted into a decision-ready answer frame.",
    runningFindings: ["Extracting timeline", "Mapping entities"],
    completeFindings: ["Key facts structured", "Implications framed"],
  },
  {
    role: "synthesizer",
    name: "Synthesizer",
    queued: "Waiting for specialist handoffs.",
    running: "Merging specialist findings into a cited answer with explicit caveats.",
    complete: "Final research brief assembled with citations and confidence language.",
    runningFindings: ["Reconciling disagreements", "Selecting final citations"],
    completeFindings: ["Brief assembled", "Caveats attached"],
  },
];

function stagedAgents(elapsedMs: number): AgentResult[] {
  const now = new Date().toISOString();

  return agentOrder.map((agent, index) => {
    const startAt = index === 0 ? 0 : index < 3 ? 520 : 1600;
    const completeAt = index === 0 ? 1700 : index < 3 ? 2850 : 5200;
    const status =
      elapsedMs <= 0 || elapsedMs < startAt
        ? "queued"
        : elapsedMs < completeAt
          ? "running"
          : "complete";

    return {
      role: agent.role,
      name: agent.name,
      status,
      summary: status === "queued" ? agent.queued : status === "running" ? agent.running : agent.complete,
      findings: status === "queued" ? [] : status === "running" ? agent.runningFindings : agent.completeFindings,
      citations: [],
      confidence: status === "complete" ? 0.62 + index * 0.05 : 0,
      startedAt: now,
      completedAt: status === "complete" ? now : undefined,
    };
  });
}

export function ResearchWorkspace() {
  const [session, setSession] = useState<ResearchSession | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [lastQuery, setLastQuery] = useState<string | null>(null);

  useEffect(() => {
    if (!isLoading) {
      return;
    }

    const startedAt = Date.now();
    const interval = window.setInterval(() => {
      setElapsedMs(Date.now() - startedAt);
    }, 120);

    return () => window.clearInterval(interval);
  }, [isLoading]);

  const visibleAgents = useMemo(() => {
    if (session && !isLoading) {
      return session.agents;
    }

    return stagedAgents(isLoading ? elapsedMs : 0);
  }, [elapsedMs, isLoading, session]);

  async function runResearch(query: string) {
    setLastQuery(query);
    setIsLoading(true);
    setElapsedMs(0);
    setError(null);
    setSession(null);

    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(payload?.error ?? "Research request failed.");
      }

      const nextSession = (await response.json()) as ResearchSession;
      setSession(nextSession);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Research request failed.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="relative z-10 min-h-screen">
      {/* Header */}
      <header className="relative overflow-hidden border-b border-white/[0.06]">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-signal/[0.05] via-transparent to-ember/[0.04]" />
        <div className="relative mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-8">
          <div className="flex items-center gap-3.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-signal/25 bg-gradient-to-br from-signal/15 to-transparent">
              <span className="font-mono text-[11px] font-bold tracking-tight text-signal">BP</span>
            </div>
            <div>
              <h1 className="text-sm font-semibold leading-tight text-white">Better Perplexity</h1>
              <p className="text-[11px] leading-tight text-white/35">Multi-agent research workspace</p>
            </div>
          </div>

          <div className="hidden items-center gap-4 md:flex">
            <div className="flex items-center gap-2 font-mono text-[11px] text-white/30">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-signal" />
              4 AGENTS READY
            </div>
            <div className="flex items-center gap-1.5 rounded-md border border-white/[0.07] bg-white/[0.025] px-3 py-1.5 font-mono text-[11px] text-white/20">
              <BrainCircuit className="h-3 w-3" aria-hidden="true" />
              RESEARCH CONSOLE
            </div>
          </div>
        </div>
      </header>

      <ResearchInput isLoading={isLoading} onSubmit={runResearch} submittedQuery={session?.query} />

      <div className="mx-auto grid max-w-7xl gap-5 px-6 py-6 md:px-8 lg:grid-cols-[minmax(0,1fr)_372px]">
        <div className="grid gap-5">
          {error && (
            <section className="flex items-center gap-3 rounded-lg border border-red-500/20 bg-red-500/[0.07] px-4 py-3 text-sm text-red-200">
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-red-400/30 bg-red-400/15">
                <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
              </span>
              <span className="flex-1">{error}</span>
              {lastQuery && (
                <button
                  onClick={() => runResearch(lastQuery)}
                  className="rounded-md bg-red-500/20 px-3 py-1.5 text-xs text-red-100 hover:bg-red-500/30"
                >
                  Retry
                </button>
              )}
            </section>
          )}
          <FinalAnswer session={session} isLoading={isLoading} />
          <ResearchBrief session={session} />
        </div>

        <div className="grid content-start gap-5 lg:sticky lg:top-6">
          <AgentActivityPanel
            agents={visibleAgents}
            coverage={session?.finalAnswer.coverage}
            confidence={session?.finalAnswer.confidenceScore}
            isLoading={isLoading}
            mode={session?.mode}
            warnings={session?.warnings ?? []}
          />
          <SourceList sources={session?.sources ?? []} isLoading={isLoading} />
        </div>
      </div>
    </main>
  );
}
