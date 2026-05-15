"use client";

import { BrainCircuit, Command, Network, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { AgentActivityPanel } from "@/components/AgentActivityPanel";
import { FinalAnswer } from "@/components/FinalAnswer";
import { ResearchBrief } from "@/components/ResearchBrief";
import { ResearchInput } from "@/components/ResearchInput";
import { SourceList } from "@/components/SourceList";
import type { AgentResult, AgentRole, ResearchSession } from "@/lib/types";

const agentOrder: Array<{ role: AgentRole; name: string; summary: string }> = [
  {
    role: "source-scout",
    name: "Source Scout",
    summary: "Standing by to fan out focused searches and score source coverage.",
  },
  {
    role: "skeptic",
    name: "Skeptic",
    summary: "Waiting to stress-test assumptions, incentives, and weak evidence.",
  },
  {
    role: "analyst",
    name: "Analyst",
    summary: "Ready to extract facts, timelines, entities, and implications.",
  },
  {
    role: "synthesizer",
    name: "Synthesizer",
    summary: "Queued to merge agent outputs into a cited research brief.",
  },
];

function stagedAgents(elapsedMs: number): AgentResult[] {
  const now = new Date().toISOString();

  return agentOrder.map((agent, index) => {
    const startAt = index === 0 ? 0 : index < 3 ? 520 : 1600;
    const completeAt = index === 0 ? 1800 : index < 3 ? 2600 : 4200;
    const status = elapsedMs < startAt ? "queued" : elapsedMs < completeAt ? "running" : "complete";

    return {
      role: agent.role,
      name: agent.name,
      status,
      summary:
        status === "queued"
          ? agent.summary
          : status === "running"
            ? `${agent.name} is processing retrieved evidence and updating the shared research state.`
            : `${agent.name} completed its pass and handed structured findings to the workspace.`,
      findings:
        status === "complete"
          ? [
              "Structured notes are ready for synthesis.",
              "Citations and uncertainty are being preserved for the final brief.",
            ]
          : [],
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

    return stagedAgents(elapsedMs);
  }, [elapsedMs, isLoading, session]);

  async function runResearch(query: string) {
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
      <header className="border-b border-white/10 bg-black/20">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-6 md:px-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="grid gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-white/50">
              <span className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1">
                <Command className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
                Better-Perplexity
              </span>
              <span className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1">
                <Network className="h-3.5 w-3.5 text-ember" aria-hidden="true" />
                Parallel agents
              </span>
            </div>
            <div>
              <h1 className="text-3xl font-semibold leading-tight text-white md:text-5xl">
                Multi-Agent Research Workspace
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-white/60 md:text-base">
                A cited research console that splits retrieval, critique, analysis, and
                synthesis into visible specialist work.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs text-white/60">
            <div className="rounded-lg border border-white/10 bg-white/[0.035] p-3">
              <BrainCircuit className="mb-2 h-4 w-4 text-violet" aria-hidden="true" />
              Typed agents
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.035] p-3">
              <Search className="mb-2 h-4 w-4 text-signal" aria-hidden="true" />
              Search adapter
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.035] p-3">
              <Command className="mb-2 h-4 w-4 text-ember" aria-hidden="true" />
              Brief export
            </div>
          </div>
        </div>
      </header>

      <ResearchInput isLoading={isLoading} onSubmit={runResearch} />

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 md:px-6 lg:grid-cols-[minmax(0,1fr)_390px]">
        <div className="grid gap-6">
          {error && (
            <section className="rounded-lg border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-100">
              {error}
            </section>
          )}
          <FinalAnswer session={session} isLoading={isLoading} />
          <ResearchBrief session={session} />
        </div>

        <div className="grid content-start gap-6 lg:sticky lg:top-6">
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
