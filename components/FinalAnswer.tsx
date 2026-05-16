"use client";

import {
  BadgeCheck,
  ChartNoAxesCombined,
  Check,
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

function LoadingAnswer() {
  return (
    <section className="grid gap-5 rounded-lg border border-white/10 bg-white/[0.04] p-5 shadow-insetLine md:p-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-signal/10">
            <FileText className="h-5 w-5 text-signal" aria-hidden="true" />
          </div>
          <div className="grid gap-2">
            <div className="h-4 w-48 rounded-full bg-white/10" />
            <div className="h-3 w-32 rounded-full bg-white/[0.08]" />
          </div>
        </div>
        <div className="h-10 w-28 rounded-lg bg-white/[0.06]" />
      </div>
      <div className="grid gap-3 rounded-lg border border-white/10 bg-black/20 p-4">
        <div className="h-3 w-24 rounded-full bg-signal/20" />
        <div className="h-3 w-full rounded-full bg-white/10" />
        <div className="h-3 w-11/12 rounded-full bg-white/10" />
        <div className="h-3 w-5/6 rounded-full bg-white/[0.08]" />
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="h-24 rounded-lg border border-white/10 bg-black/20" />
        ))}
      </div>
    </section>
  );
}

function EmptyAnswer() {
  return (
    <section className="grid min-h-[300px] place-items-center rounded-lg border border-white/10 bg-white/[0.035] px-5 py-8 text-center shadow-insetLine md:min-h-[340px]">
      <div className="grid max-w-xl gap-4">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-black/30">
          <Gauge className="h-5 w-5 text-signal" aria-hidden="true" />
        </div>
        <div className="grid gap-2">
          <p className="text-xs font-medium uppercase text-signal">Research console idle</p>
          <h2 className="text-xl font-semibold text-white md:text-2xl">Ready for an evidence run</h2>
          <p className="text-sm leading-6 text-white/60">
            Submit a question and the workspace will coordinate retrieval, critique,
            analysis, and synthesis into a cited brief.
          </p>
        </div>
        <div className="grid gap-2 text-left text-xs text-white/50 sm:grid-cols-3">
          <div className="rounded-md border border-white/10 bg-black/20 px-3 py-2">Sources graded</div>
          <div className="rounded-md border border-white/10 bg-black/20 px-3 py-2">Agents traced</div>
          <div className="rounded-md border border-white/10 bg-black/20 px-3 py-2">Brief exportable</div>
        </div>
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
    <div className="rounded-lg border border-white/10 bg-black/25 p-4 shadow-insetLine">
      <div className="flex items-center gap-2 text-xs text-white/50">
        <Icon className="h-4 w-4 text-ember" aria-hidden="true" />
        {label}
      </div>
      <p className="mt-3 font-mono text-2xl text-white">{value}</p>
      <p className="mt-1 text-xs leading-5 text-white/50">{detail}</p>
    </div>
  );
}

function FindingCard({ item, index }: { item: string; index: number }) {
  return (
    <div className="rounded-lg border border-white/10 bg-black/20 p-4 shadow-insetLine">
      <div className="mb-3 flex items-center gap-2 text-xs text-white/40">
        <span className="font-mono text-signal">0{index + 1}</span>
        <span>Executive finding</span>
      </div>
      <div className="flex gap-3">
        <Check className="mt-1 h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
        <p className="text-sm leading-6 text-white/75">{item}</p>
      </div>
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
    <article className="overflow-hidden rounded-lg border border-white/10 bg-white/[0.04] shadow-insetLine">
      <header className="border-b border-white/10 bg-black/25 p-5 md:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="grid gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-md border border-signal/30 bg-signal/10 px-2.5 py-1 text-xs font-medium text-signal">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Evidence-grade answer
              </span>
              <span className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-xs text-white/60">
                {session.mode.toUpperCase()} MODE
              </span>
            </div>
            <div>
              <p className="text-xs font-medium uppercase text-white/40">Research question</p>
              <h1 className="mt-2 max-w-3xl text-2xl font-semibold leading-tight text-white md:text-3xl">
                {session.query}
              </h1>
            </div>
            <p className="text-sm text-white/50">
              Completed in {(session.elapsedMs / 1000).toFixed(1)}s with{" "}
              {session.agents.length} agents and {finalAnswer.citations.length} selected
              citations.
            </p>
          </div>

          <div className="grid min-w-[220px] gap-3 rounded-lg border border-white/10 bg-white/[0.035] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-white/60">
                <Gauge className="h-4 w-4 text-ember" aria-hidden="true" />
                {confidenceLabel}
              </div>
              <span className="font-mono text-2xl text-white">
                {formatPercent(finalAnswer.confidenceScore)}
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-ember to-signal"
                style={{ width: formatPercent(finalAnswer.confidenceScore) }}
              />
            </div>
            <p className="text-xs leading-5 text-white/50">
              Confidence reflects source coverage, contradiction checks, and synthesis
              uncertainty.
            </p>
          </div>
        </div>
      </header>

      <section className="grid gap-3 border-b border-white/10 p-5 md:grid-cols-3 md:p-6">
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

      <div className="grid gap-6 p-5 md:p-6">
        <section className="grid gap-3">
          <div>
            <p className="text-xs font-medium uppercase text-signal">Executive summary</p>
            <h2 className="mt-1 text-lg font-semibold text-white">Decision-ready readout</h2>
          </div>
          <div className="grid gap-3">
            {finalAnswer.executiveSummary.map((item, index) => (
              <FindingCard key={item} item={item} index={index} />
            ))}
          </div>
        </section>

        <section className="grid gap-3 rounded-lg border border-white/10 bg-black/20 p-4 md:p-5">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-signal" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-white">Analysis Memo</h2>
          </div>
          <div className="grid gap-4 text-sm leading-7 text-white/75">
            {paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>

        <section className="grid gap-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase text-violet">Citations</p>
              <h2 className="mt-1 text-lg font-semibold text-white">Source trail</h2>
            </div>
            <span className="rounded-md border border-white/10 bg-black/20 px-2.5 py-1 font-mono text-xs text-white/50">
              {finalAnswer.citations.length} refs
            </span>
          </div>
          <div className="grid gap-2">
            {finalAnswer.citations.map((citation, index) => (
              <a
                key={citation.id}
                href={citation.url}
                target="_blank"
                rel="noreferrer"
                className="group flex items-start gap-3 rounded-lg border border-white/10 bg-black/20 p-3 text-sm text-white/70 transition hover:border-signal/40 hover:text-white"
              >
                <span className="rounded-md border border-signal/20 bg-signal/10 px-2 py-1 font-mono text-xs text-signal">
                  [{index + 1}]
                </span>
                <span className="grid min-w-0 gap-1">
                  <span className="font-medium">{citation.title}</span>
                  <span className="truncate text-xs text-white/40">{citation.url}</span>
                  <span className="text-[11px] uppercase text-white/40">
                    {citation.provider}
                    {citation.publishedDate ? ` / ${citation.publishedDate}` : ""}
                  </span>
                </span>
                <Link2
                  className="ml-auto mt-1 h-4 w-4 shrink-0 text-white/40 transition group-hover:text-signal"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </section>

        <section className="grid gap-3 md:grid-cols-2">
          <div className="grid content-start gap-3 rounded-lg border border-white/10 bg-black/20 p-4">
            <div className="flex items-center gap-2">
              <CircleHelp className="h-4 w-4 text-ember" aria-hidden="true" />
              <h2 className="text-base font-semibold text-white">What Could Change This?</h2>
            </div>
            <ul className="grid gap-2 text-sm leading-6 text-white/70">
              {finalAnswer.changeDrivers.map((driver) => (
                <li key={driver} className="border-l border-ember/25 pl-3">
                  {driver}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid content-start gap-3 rounded-lg border border-white/10 bg-black/20 p-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-violet" aria-hidden="true" />
              <h2 className="text-base font-semibold text-white">Disagreements</h2>
            </div>
            <ul className="grid gap-2 text-sm leading-6 text-white/70">
              {finalAnswer.disagreements.map((item) => (
                <li key={item} className="border-l border-violet/25 pl-3">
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
