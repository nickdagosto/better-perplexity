"use client";

import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  Clock3,
  Loader2,
  Radar,
  ShieldQuestion,
  SignalHigh,
  Waypoints,
} from "lucide-react";
import type {
  AgentResult,
  AgentRole,
  AgentStatus,
  CoverageIndicators,
  ResearchMode,
} from "@/lib/types";
import {
  getAgentEvidenceCount,
  getConfidenceLabel,
  getCoverageVerdict,
} from "@/lib/researchSignals";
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

const roleMeta: Record<
  AgentRole,
  {
    eyebrow: string;
    accent: string;
    border: string;
    glow: string;
    activeStep: string;
    completeStep: string;
  }
> = {
  "source-scout": {
    eyebrow: "Retrieval",
    accent: "text-signal",
    border: "border-signal/30",
    glow: "bg-signal/10",
    activeStep: "Ranking evidence",
    completeStep: "Sources mapped",
  },
  skeptic: {
    eyebrow: "Adversarial pass",
    accent: "text-ember",
    border: "border-ember/30",
    glow: "bg-ember/10",
    activeStep: "Testing weak claims",
    completeStep: "Risks isolated",
  },
  analyst: {
    eyebrow: "Extraction",
    accent: "text-violet",
    border: "border-violet/30",
    glow: "bg-violet/10",
    activeStep: "Structuring facts",
    completeStep: "Fact pattern ready",
  },
  synthesizer: {
    eyebrow: "Assembly",
    accent: "text-fog",
    border: "border-white/20",
    glow: "bg-white/10",
    activeStep: "Reconciling findings",
    completeStep: "Brief finalized",
  },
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

function progressForAgent(agent: AgentResult) {
  if (agent.status === "complete") {
    return 1;
  }

  if (agent.status === "running") {
    const runningProgress: Record<AgentRole, number> = {
      "source-scout": 0.58,
      skeptic: 0.46,
      analyst: 0.54,
      synthesizer: 0.72,
    };

    return runningProgress[agent.role];
  }

  return 0;
}

function statusCopy(agent: AgentResult) {
  if (agent.status === "running") {
    return roleMeta[agent.role].activeStep;
  }

  if (agent.status === "complete") {
    return roleMeta[agent.role].completeStep;
  }

  if (agent.status === "error") {
    return "Needs attention";
  }

  return "Queued";
}

function ScoreBar({
  label,
  value,
  detail,
}: {
  label: string;
  value: number;
  detail?: string;
}) {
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
      {detail && <p className="text-[11px] leading-4 text-white/40">{detail}</p>}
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
  const coverageVerdict = getCoverageVerdict(coverage);
  const confidenceValue = confidence ?? (isLoading ? 0.48 : 0);

  return (
    <aside className="grid gap-5">
      <section className="grid gap-3">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-medium uppercase text-signal">Agent operations</p>
            <h2 className="text-lg font-semibold text-white">Activity</h2>
          </div>
          <span className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-xs text-white/60">
            {mode ? mode.toUpperCase() : isLoading ? "RUNNING" : "READY"}
          </span>
        </div>

        <div className="grid gap-2.5">
          {agents.map((agent) => {
            const Icon = icons[agent.role];
            const meta = roleMeta[agent.role];
            const progress = progressForAgent(agent);
            const evidenceCount = getAgentEvidenceCount(agent);

            return (
              <article
                key={agent.role}
                className={cn(
                  "relative overflow-hidden rounded-lg border bg-white/[0.045] p-4 shadow-insetLine",
                  agent.status === "running" ? `${meta.border} scan-line` : "border-white/10",
                )}
              >
                <div className="relative z-10 grid gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-lg border border-white/10",
                          meta.glow,
                        )}
                      >
                        <Icon className={cn("h-4 w-4", meta.accent)} aria-hidden="true" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold text-white">{agent.name}</h3>
                          <span className="rounded border border-white/10 px-1.5 py-0.5 text-[10px] uppercase text-white/40">
                            {meta.eyebrow}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-white/50">{statusCopy(agent)}</p>
                      </div>
                    </div>
                    <StatusIcon status={agent.status} />
                  </div>

                  <div className="grid gap-1.5">
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          agent.status === "complete" ? "bg-signal" : "bg-ember",
                        )}
                        style={{ width: formatPercent(progress) }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-white/40">
                      <span>{statusLabel[agent.status]}</span>
                      <span className="font-mono">{formatPercent(progress)}</span>
                    </div>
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
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-white/50">
                    <div className="rounded-md border border-white/10 bg-black/20 px-2.5 py-2">
                      <p className="mb-1 text-white/40">Evidence</p>
                      <p className="font-mono text-white/70">{evidenceCount} cited</p>
                    </div>
                    <div className="rounded-md border border-white/10 bg-black/20 px-2.5 py-2">
                      <p className="mb-1 text-white/40">Agent confidence</p>
                      <p className="font-mono text-white/70">
                        {agent.confidence > 0 ? formatPercent(agent.confidence) : "Pending"}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 rounded-lg border border-white/10 bg-black/25 p-4 shadow-insetLine">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase text-ember">Signal quality</p>
            <h2 className="text-lg font-semibold text-white">Coverage</h2>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-right">
            <p className="font-mono text-lg text-white">{formatPercent(coverageVerdict.score)}</p>
            <p className="text-[11px] text-white/40">coverage</p>
          </div>
        </div>

        <div className="rounded-lg border border-white/10 bg-white/[0.035] p-3">
          <div className="flex items-center gap-2">
            <SignalHigh className="h-4 w-4 text-signal" aria-hidden="true" />
            <p className="text-sm font-semibold text-white">{coverageVerdict.label}</p>
          </div>
          <p className="mt-2 text-xs leading-5 text-white/60">{coverageVerdict.detail}</p>
        </div>

        <div className="grid gap-4">
          <ScoreBar
            label={getConfidenceLabel(confidenceValue)}
            value={confidenceValue}
            detail="Synthesizer confidence after critique and citation selection."
          />
          <ScoreBar label="Source diversity" value={coverage?.sourceDiversity ?? 0} />
          <ScoreBar label="Citation density" value={coverage?.citationDensity ?? 0} />
          <ScoreBar label="Contradiction check" value={coverage?.contradictionCheck ?? 0} />
          <ScoreBar label="Recency" value={coverage?.recency ?? 0} />
        </div>
      </section>

      {warnings.length > 0 && (
        <section className="grid gap-2 rounded-lg border border-ember/20 bg-ember/[0.08] p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-ember" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-ember">Runtime notes</h2>
          </div>
          {warnings.slice(0, 3).map((warning) => (
            <p key={warning} className="text-xs leading-5 text-white/60">
              {warning}
            </p>
          ))}
          <div className="mt-1 flex items-center gap-2 text-[11px] text-white/40">
            <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
            Fallbacks keep the demo usable when provider keys are missing or limited.
          </div>
        </section>
      )}
    </aside>
  );
}
