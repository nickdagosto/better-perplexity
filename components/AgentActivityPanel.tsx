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
    stripe: string;
    iconBg: string;
    progressFill: string;
    findingBorder: string;
    findingText: string;
    activeStep: string;
    completeStep: string;
    runningBorder: string;
  }
> = {
  "source-scout": {
    eyebrow: "Retrieval",
    accent: "text-signal",
    stripe: "bg-signal",
    iconBg: "bg-signal/10 border-signal/20",
    progressFill: "bg-signal",
    findingBorder: "border-signal/25",
    findingText: "text-signal/80",
    activeStep: "Ranking evidence",
    completeStep: "Sources mapped",
    runningBorder: "border-signal/25",
  },
  skeptic: {
    eyebrow: "Adversarial",
    accent: "text-ember",
    stripe: "bg-ember",
    iconBg: "bg-ember/10 border-ember/20",
    progressFill: "bg-ember",
    findingBorder: "border-ember/25",
    findingText: "text-ember/80",
    activeStep: "Testing weak claims",
    completeStep: "Risks isolated",
    runningBorder: "border-ember/25",
  },
  analyst: {
    eyebrow: "Extraction",
    accent: "text-violet",
    stripe: "bg-violet",
    iconBg: "bg-violet/10 border-violet/20",
    progressFill: "bg-violet",
    findingBorder: "border-violet/25",
    findingText: "text-violet/80",
    activeStep: "Structuring facts",
    completeStep: "Fact pattern ready",
    runningBorder: "border-violet/25",
  },
  synthesizer: {
    eyebrow: "Assembly",
    accent: "text-fog/70",
    stripe: "bg-fog/50",
    iconBg: "bg-white/[0.06] border-white/10",
    progressFill: "bg-fog/60",
    findingBorder: "border-white/20",
    findingText: "text-white/50",
    activeStep: "Reconciling findings",
    completeStep: "Brief finalized",
    runningBorder: "border-white/20",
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
  return <CircleDashed className="h-4 w-4 text-white/25" aria-hidden="true" />;
}

function progressForAgent(agent: AgentResult) {
  if (agent.status === "complete") return 1;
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
  if (agent.status === "running") return roleMeta[agent.role].activeStep;
  if (agent.status === "complete") return roleMeta[agent.role].completeStep;
  if (agent.status === "error") return "Needs attention";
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
    <div className="grid gap-1.5">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-white/50">{label}</span>
        <span className="font-mono text-white/60">{formatPercent(value)}</span>
      </div>
      <div className="h-px overflow-hidden rounded-full bg-white/[0.08]">
        <div
          className="h-full rounded-full bg-gradient-to-r from-signal/70 via-signal to-ember/80 transition-all duration-700"
          style={{ width: formatPercent(value) }}
        />
      </div>
      {detail && <p className="text-[10px] leading-4 text-white/30">{detail}</p>}
    </div>
  );
}

function RadarPolygon({
  confidence,
  coverage,
}: {
  confidence: number;
  coverage?: CoverageIndicators;
}) {
  const metrics = [
    confidence,
    coverage?.sourceDiversity ?? 0,
    coverage?.citationDensity ?? 0,
    coverage?.contradictionCheck ?? 0,
    coverage?.recency ?? 0,
  ];

  const size = 96;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 38;
  const n = metrics.length;
  const startAngle = -Math.PI / 2;

  function pt(i: number, r: number) {
    const angle = startAngle + (i * 2 * Math.PI) / n;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  }

  const gridLevels = [0.33, 0.66, 1];
  const axes = Array.from({ length: n }, (_, i) => pt(i, maxR));
  const dataPoints = metrics.map((v, i) => pt(i, Math.max(v, 0.06) * maxR));
  const dataPath =
    dataPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ") + " Z";

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      {gridLevels.map((level) => {
        const pts = Array.from({ length: n }, (_, i) => pt(i, level * maxR));
        const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ") + " Z";
        return (
          <path
            key={level}
            d={d}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth="0.75"
          />
        );
      })}
      {axes.map((p, i) => (
        <line
          key={i}
          x1={cx}
          y1={cy}
          x2={p.x}
          y2={p.y}
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="0.75"
        />
      ))}
      <path
        d={dataPath}
        fill="rgba(124,247,212,0.1)"
        stroke="rgba(124,247,212,0.5)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {dataPoints.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r="2" fill="rgba(124,247,212,0.85)" />
      ))}
    </svg>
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
    <aside className="grid gap-4">
      {/* Agent pipeline header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-signal/60">Agent pipeline</p>
          <h2 className="text-base font-semibold text-white">Activity</h2>
        </div>
        <span className="rounded-md border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 font-mono text-[10px] text-white/35">
          {mode ? mode.toUpperCase() : isLoading ? "RUNNING" : "READY"}
        </span>
      </div>

      {/* Agent cards */}
      <div className="grid gap-2">
        {agents.map((agent) => {
          const Icon = icons[agent.role];
          const meta = roleMeta[agent.role];
          const progress = progressForAgent(agent);
          const evidenceCount = getAgentEvidenceCount(agent);

          return (
            <article
              key={agent.role}
              className={cn(
                "relative flex overflow-hidden rounded-md border border-white/[0.07] bg-white/[0.025]",
                agent.status === "running" && cn("scan-line", meta.runningBorder),
              )}
            >
              {/* Role color stripe */}
              <div className={cn("w-0.5 shrink-0", meta.stripe)} />

              {/* Card content */}
              <div className="relative z-10 flex-1 min-w-0 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-md border",
                        meta.iconBg,
                      )}
                    >
                      <Icon className={cn("h-3.5 w-3.5", meta.accent)} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold leading-tight text-white">
                          {agent.name}
                        </span>
                        <span className="hidden rounded border border-white/[0.07] px-1.5 py-0.5 font-mono text-[9px] uppercase text-white/30 sm:inline">
                          {meta.eyebrow}
                        </span>
                      </div>
                      <p className="text-[11px] leading-tight text-white/38">{statusCopy(agent)}</p>
                    </div>
                  </div>
                  <StatusIcon status={agent.status} />
                </div>

                {/* Progress track */}
                <div className="mt-3 h-px overflow-hidden rounded-full bg-white/[0.07]">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all duration-700",
                      agent.status === "complete" ? meta.progressFill : "bg-ember/60",
                    )}
                    style={{ width: formatPercent(progress) }}
                  />
                </div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="font-mono text-[10px] text-white/28">{statusLabel[agent.status]}</span>
                  <span className="font-mono text-[10px] text-white/28">{formatPercent(progress)}</span>
                </div>

                {/* Summary */}
                <p className="mt-2.5 text-xs leading-5 text-white/50">{agent.summary}</p>

                {/* Findings as pills */}
                {agent.findings.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {agent.findings.slice(0, 2).map((finding) => (
                      <span
                        key={finding}
                        className={cn(
                          "rounded border px-2 py-0.5 text-[10px]",
                          meta.findingBorder,
                          meta.findingText,
                        )}
                      >
                        {finding}
                      </span>
                    ))}
                  </div>
                )}

                {/* Evidence count — shown only when complete */}
                {agent.status === "complete" && evidenceCount > 0 && (
                  <p className="mt-2 font-mono text-[10px] text-white/25">
                    {evidenceCount} citations
                    {agent.confidence > 0 && (
                      <span className="ml-2 text-white/30">· {formatPercent(agent.confidence)} conf.</span>
                    )}
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Coverage section */}
      <section className="grid gap-4 rounded-lg border border-white/[0.07] bg-black/20 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-ember/60">Signal quality</p>
            <h2 className="text-base font-semibold text-white">Coverage</h2>
          </div>
          <div className="text-right">
            <p className="font-mono text-xl font-bold leading-tight text-white">
              {formatPercent(coverageVerdict.score)}
            </p>
            <p className="font-mono text-[10px] text-white/30">overall</p>
          </div>
        </div>

        {/* Radar + verdict */}
        <div className="flex items-center gap-4">
          <div className="shrink-0">
            <RadarPolygon confidence={confidenceValue} coverage={coverage} />
          </div>
          <div className="min-w-0">
            <div className="mb-1.5 flex items-center gap-2">
              <SignalHigh className="h-3.5 w-3.5 shrink-0 text-signal" aria-hidden="true" />
              <p className="text-sm font-semibold text-white">{coverageVerdict.label}</p>
            </div>
            <p className="text-[11px] leading-[1.55] text-white/45">{coverageVerdict.detail}</p>
          </div>
        </div>

        {/* Score bars */}
        <div className="grid gap-3 border-t border-white/[0.06] pt-4">
          <ScoreBar
            label={getConfidenceLabel(confidenceValue)}
            value={confidenceValue}
            detail="Confidence after critique and citation selection."
          />
          <ScoreBar label="Source diversity" value={coverage?.sourceDiversity ?? 0} />
          <ScoreBar label="Citation density" value={coverage?.citationDensity ?? 0} />
          <ScoreBar label="Contradiction check" value={coverage?.contradictionCheck ?? 0} />
          <ScoreBar label="Recency" value={coverage?.recency ?? 0} />
        </div>
      </section>

      {/* Warnings */}
      {warnings.length > 0 && (
        <section className="grid gap-2 rounded-lg border border-ember/15 bg-ember/[0.06] p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-3.5 w-3.5 text-ember" aria-hidden="true" />
            <h2 className="text-xs font-semibold text-ember">Runtime notes</h2>
          </div>
          {warnings.slice(0, 3).map((warning) => (
            <p key={warning} className="text-xs leading-5 text-white/50">
              {warning}
            </p>
          ))}
          <div className="mt-1 flex items-center gap-1.5 text-[10px] text-white/30">
            <Clock3 className="h-3 w-3" aria-hidden="true" />
            Fallbacks keep the demo usable when provider keys are missing or limited.
          </div>
        </section>
      )}
    </aside>
  );
}
