"use client";

import {
  Activity,
  CheckCircle2,
  CircleDashed,
  Loader2,
  Radar,
  ShieldQuestion,
  Waypoints,
} from "lucide-react";
import type {
  AgentResult,
  AgentRole,
  AgentStatus,
  CoverageIndicators,
  ResearchMode,
} from "@/lib/types";
import { cn, formatPercent } from "@/lib/utils";

interface AgentActivityPanelProps {
  agents: AgentResult[];
  coverage?: CoverageIndicators;
  confidence?: number;
  isLoading: boolean;
  mode?: ResearchMode;
  warnings: string[];
}

const icons: Record<AgentRole, typeof Radar> = {
  "source-scout": Radar,
  skeptic: ShieldQuestion,
  analyst: Activity,
  synthesizer: Waypoints,
};

const statusLabel: Record<AgentStatus, string> = {
  queued: "Queued",
  running: "Running",
  complete: "Complete",
  error: "Error",
};

function StatusIcon({ status }: { status: AgentStatus }) {
  if (status === "complete") {
    return <CheckCircle2 className="h-4 w-4 text-signal" aria-hidden="true" />;
  }

  if (status === "running") {
    return <Loader2 className="h-4 w-4 animate-spin text-ember" aria-hidden="true" />;
  }

  return <CircleDashed className="h-4 w-4 text-white/40" aria-hidden="true" />;
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between text-xs">
        <span className="text-white/60">{label}</span>
        <span className="font-mono text-white/75">{formatPercent(value)}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-signal via-ember to-violet"
          style={{ width: formatPercent(value) }}
        />
      </div>
    </div>
  );
}

export function AgentActivityPanel({
  agents,
  coverage,
  confidence,
  isLoading,
  mode,
  warnings,
}: AgentActivityPanelProps) {
  return (
    <aside className="grid gap-5">
      <section className="grid gap-3">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-medium uppercase text-signal">Agent mesh</p>
            <h2 className="text-lg font-semibold text-white">Activity</h2>
          </div>
          <span className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-white/60">
            {mode ? mode.toUpperCase() : isLoading ? "RUNNING" : "READY"}
          </span>
        </div>

        <div className="grid gap-3">
          {agents.map((agent) => {
            const Icon = icons[agent.role];

            return (
              <article
                key={agent.role}
                className={cn(
                  "relative overflow-hidden rounded-lg border border-white/10 bg-white/[0.045] p-4 shadow-insetLine",
                  agent.status === "running" && "scan-line border-signal/30",
                )}
              >
                <div className="relative z-10 grid gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-black/25">
                        <Icon className="h-4 w-4 text-white/80" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-white">{agent.name}</h3>
                        <p className="text-xs text-white/50">{statusLabel[agent.status]}</p>
                      </div>
                    </div>
                    <StatusIcon status={agent.status} />
                  </div>
                  <p className="text-sm leading-6 text-white/70">{agent.summary}</p>
                  {agent.findings.length > 0 && (
                    <ul className="grid gap-2 text-xs leading-5 text-white/60">
                      {agent.findings.slice(0, 2).map((finding) => (
                        <li key={finding} className="border-l border-white/10 pl-3">
                          {finding}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="grid gap-3 rounded-lg border border-white/10 bg-black/20 p-4 shadow-insetLine">
        <div>
          <p className="text-xs font-medium uppercase text-ember">Signal quality</p>
          <h2 className="text-lg font-semibold text-white">Coverage</h2>
        </div>
        <div className="grid gap-4">
          <ScoreBar label="Confidence" value={confidence ?? (isLoading ? 0.48 : 0)} />
          <ScoreBar label="Source diversity" value={coverage?.sourceDiversity ?? 0} />
          <ScoreBar label="Citation density" value={coverage?.citationDensity ?? 0} />
          <ScoreBar label="Contradiction check" value={coverage?.contradictionCheck ?? 0} />
          <ScoreBar label="Recency" value={coverage?.recency ?? 0} />
        </div>
      </section>

      {warnings.length > 0 && (
        <section className="grid gap-2 rounded-lg border border-ember/20 bg-ember/[0.08] p-4">
          <h2 className="text-sm font-semibold text-ember">Degraded mode notes</h2>
          {warnings.slice(0, 3).map((warning) => (
            <p key={warning} className="text-xs leading-5 text-white/60">
              {warning}
            </p>
          ))}
        </section>
      )}
    </aside>
  );
}
