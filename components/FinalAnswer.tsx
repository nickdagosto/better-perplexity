"use client";

import {
  BadgeCheck,
  ChartNoAxesCombined,
  CircleHelp,
  FileText,
  Gauge,
  Link2,
  Scale,
  ShieldAlert,
} from "lucide-react";
import { getConfidenceLabel, getCoverageVerdict } from "@/lib/researchSignals";
import type { ResearchSession } from "@/lib/types";
import { formatPercent } from "@/lib/utils";

interface FinalAnswerProps {
  session: ResearchSession | null;
  isLoading: boolean;
}

const CIRCUM = 2 * Math.PI * 24;

function LoadingAnswer() {
  return (
    <section className="overflow-hidden rounded-lg border border-white/[0.07] bg-white/[0.025]">
      <div className="border-b border-white/[0.06] bg-black/15 p-6">
        <div className="flex items-start justify-between gap-6">
          <div className="flex-1 grid gap-3">
            <div className="h-5 w-40 rounded-full shimmer" />
            <div className="h-8 w-3/4 rounded-lg shimmer" />
            <div className="h-4 w-48 rounded-full shimmer" />
          </div>
          <div className="h-20 w-32 shrink-0 rounded-xl shimmer" />
        </div>
      </div>
      <div className="grid gap-3 border-b border-white/[0.06] p-6 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-20 rounded-lg shimmer" />
        ))}
      </div>
      <div className="grid gap-4 p-6">
        <div className="h-4 w-32 rounded-full shimmer" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-20 rounded-lg shimmer" />
        ))}
      </div>
    </section>
  );
}

function EmptyAnswer() {
  return (
    <section className="flex min-h-[320px] flex-col items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.02] px-8 py-12 text-center md:min-h-[360px]">
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-signal/20 bg-signal/[0.07]">
        <Gauge className="h-5 w-5 text-signal" aria-hidden="true" />
      </div>
      <p className="mb-2 font-mono text-[11px] uppercase tracking-widest text-signal/55">
        Research console idle
      </p>
      <h2 className="mb-3 text-xl font-semibold text-white md:text-2xl">
        Ready for an evidence run
      </h2>
      <p className="max-w-md text-sm leading-6 text-white/45">
        Submit a research question and the workspace will coordinate retrieval,
        critique, analysis, and synthesis into a cited brief.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        {["Sources graded", "Agents traced", "Brief exportable"].map((label) => (
          <span
            key={label}
            className="rounded-md border border-white/[0.07] bg-white/[0.03] px-3 py-1.5 text-xs text-white/35"
          >
            {label}
          </span>
        ))}
      </div>
    </section>
  );
}

function MetricTile({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: typeof Gauge;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="grid gap-2 rounded-lg border border-white/[0.06] bg-black/20 p-4">
      <div className="flex items-center gap-1.5 text-[11px] text-white/40">
        <Icon className="h-3.5 w-3.5 text-ember/70" aria-hidden="true" />
        {label}
      </div>
      <p className="font-mono text-2xl font-bold text-white">{value}</p>
      <p className="text-[11px] leading-4 text-white/40">{detail}</p>
    </div>
  );
}

function FindingCard({ item, index }: { item: string; index: number }) {
  return (
    <div className="flex gap-4 rounded-lg border border-white/[0.06] bg-black/15 p-4">
      <div className="shrink-0 pt-0.5">
        <span className="flex h-6 w-6 items-center justify-center rounded-md border border-signal/25 bg-signal/[0.08] font-mono text-[11px] font-bold text-signal">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
      <p className="text-sm leading-6 text-white/75">{item}</p>
    </div>
  );
}

export function FinalAnswer({ session, isLoading }: FinalAnswerProps) {
  if (isLoading && !session) {
    return <LoadingAnswer />;
  }

  if (!session) {
    return <EmptyAnswer />;
  }

  const { finalAnswer } = session;
  const paragraphs = finalAnswer.detailedAnswer
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
  const coverageVerdict = getCoverageVerdict(finalAnswer.coverage);
  const confidenceLabel = getConfidenceLabel(finalAnswer.confidenceScore);
  const providerCount = new Set(finalAnswer.citations.map((citation) => citation.provider)).size;

  return (
    <article className="overflow-hidden rounded-lg border border-white/[0.07] bg-white/[0.025] fade-in-up">
      {/* Header */}
      <header className="border-b border-white/[0.06] bg-black/20 p-6 md:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex-1 grid gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md border border-signal/25 bg-signal/[0.08] px-2.5 py-1 text-[11px] font-medium text-signal">
                <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                Evidence-grade answer
              </span>
              <span className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-white/35">
                {session.mode.toUpperCase()} MODE
              </span>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-white/30">
                Research question
              </p>
              <h1 className="mt-1.5 max-w-3xl text-2xl font-semibold leading-snug text-white md:text-3xl">
                {session.query}
              </h1>
            </div>
            <p className="font-mono text-[11px] text-white/35">
              {(session.elapsedMs / 1000).toFixed(1)}s &middot; {session.agents.length} agents &middot;{" "}
              {finalAnswer.citations.length} citations
            </p>
          </div>

          {/* Confidence ring */}
          <div className="flex items-center gap-4 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 lg:shrink-0">
            <div className="relative h-14 w-14">
              <svg
                viewBox="0 0 56 56"
                className="h-full w-full -rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="28"
                  cy="28"
                  r="24"
                  fill="none"
                  stroke="rgba(255,255,255,0.07)"
                  strokeWidth="3.5"
                />
                <circle
                  cx="28"
                  cy="28"
                  r="24"
                  fill="none"
                  stroke="rgba(124,247,212,0.75)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={String(CIRCUM)}
                  style={{
                    strokeDashoffset: CIRCUM * (1 - finalAnswer.confidenceScore),
                    transition: "stroke-dashoffset 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
                  }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-mono text-sm font-bold text-white">
                  {Math.round(finalAnswer.confidenceScore * 100)}
                </span>
              </div>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-white/30">
                Confidence
              </p>
              <p className="mt-0.5 text-sm font-semibold text-white">{confidenceLabel}</p>
              <p className="mt-1 max-w-[148px] text-[11px] leading-4 text-white/40">
                Coverage · contradiction check · synthesis
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Metric tiles */}
      <section className="grid gap-3 border-b border-white/[0.06] p-6 md:grid-cols-3 md:p-7">
        <MetricTile
          icon={ChartNoAxesCombined}
          label="Coverage"
          value={formatPercent(coverageVerdict.score)}
          detail={coverageVerdict.label}
        />
        <MetricTile
          icon={Link2}
          label="Citation base"
          value={String(finalAnswer.citations.length)}
          detail={`${providerCount} provider${providerCount === 1 ? "" : "s"} represented`}
        />
        <MetricTile
          icon={Scale}
          label="Counterweight"
          value={formatPercent(finalAnswer.coverage.contradictionCheck)}
          detail="Skeptical pass coverage"
        />
      </section>

      <div className="grid gap-7 p-6 md:p-7">
        {/* Executive summary */}
        <section className="grid gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-signal/55">
              Executive summary
            </p>
            <h2 className="mt-0.5 text-base font-semibold text-white">Decision-ready readout</h2>
          </div>
          <div className="grid gap-2.5">
            {finalAnswer.executiveSummary.map((item, index) => (
              <FindingCard key={item} item={item} index={index} />
            ))}
          </div>
        </section>

        {/* Analysis memo */}
        <section className="rounded-lg border border-white/[0.06] bg-black/15">
          <div className="flex items-center gap-2.5 border-b border-white/[0.06] px-5 py-3.5">
            <FileText className="h-4 w-4 text-signal/70" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-white">Analysis Memo</h2>
          </div>
          <div className="grid gap-4 p-5 text-sm leading-7 text-white/65">
            {paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>

        {/* Citations */}
        <section className="grid gap-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-violet/55">
                Citations
              </p>
              <h2 className="mt-0.5 text-base font-semibold text-white">Source trail</h2>
            </div>
            <span className="rounded-md border border-white/[0.07] bg-black/20 px-2.5 py-1 font-mono text-[11px] text-white/40">
              {finalAnswer.citations.length} refs
            </span>
          </div>
          <div className="grid gap-1.5">
            {finalAnswer.citations.map((citation, index) => (
              <a
                key={citation.id}
                href={citation.url}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-3 rounded-lg border border-white/[0.06] bg-black/15 px-3.5 py-2.5 text-sm text-white/60 transition hover:border-signal/25 hover:text-white"
              >
                <span className="shrink-0 rounded border border-signal/20 bg-signal/[0.08] px-1.5 py-0.5 font-mono text-[10px] text-signal">
                  [{index + 1}]
                </span>
                <span className="grid min-w-0 flex-1 gap-0.5">
                  <span className="truncate text-xs font-medium text-white/80 group-hover:text-white">
                    {citation.title}
                  </span>
                  <span className="font-mono text-[10px] text-white/30">
                    {citation.provider}
                    {citation.publishedDate ? ` · ${citation.publishedDate}` : ""}
                  </span>
                </span>
                <Link2
                  className="ml-auto h-3.5 w-3.5 shrink-0 text-white/25 transition group-hover:text-signal"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </section>

        {/* Change drivers + disagreements */}
        <section className="grid gap-3 md:grid-cols-2">
          <div className="grid content-start gap-3 rounded-lg border border-white/[0.06] bg-black/15 p-4">
            <div className="flex items-center gap-2">
              <CircleHelp className="h-3.5 w-3.5 text-ember/70" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-white">What Could Change This?</h2>
            </div>
            <ul className="grid gap-2 text-xs leading-5 text-white/55">
              {finalAnswer.changeDrivers.map((driver) => (
                <li key={driver} className="border-l border-ember/20 pl-3">
                  {driver}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid content-start gap-3 rounded-lg border border-white/[0.06] bg-black/15 p-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-3.5 w-3.5 text-violet/70" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-white">Disagreements</h2>
            </div>
            <ul className="grid gap-2 text-xs leading-5 text-white/55">
              {finalAnswer.disagreements.map((item) => (
                <li key={item} className="border-l border-violet/20 pl-3">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </article>
  );
}
