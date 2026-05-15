"use client";

import { Check, FileText, Gauge, Link2 } from "lucide-react";
import type { ResearchSession } from "@/lib/types";
import { formatPercent } from "@/lib/utils";

interface FinalAnswerProps {
  session: ResearchSession | null;
  isLoading: boolean;
}

function LoadingAnswer() {
  return (
    <section className="grid gap-5 rounded-lg border border-white/10 bg-white/[0.04] p-5 shadow-insetLine md:p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-signal/10">
          <FileText className="h-5 w-5 text-signal" aria-hidden="true" />
        </div>
        <div className="grid gap-2">
          <div className="h-4 w-48 rounded-full bg-white/10" />
          <div className="h-3 w-32 rounded-full bg-white/[0.08]" />
        </div>
      </div>
      <div className="grid gap-3">
        <div className="h-3 w-full rounded-full bg-white/10" />
        <div className="h-3 w-11/12 rounded-full bg-white/10" />
        <div className="h-3 w-5/6 rounded-full bg-white/[0.08]" />
      </div>
      <div className="grid gap-3">
        <div className="h-3 w-full rounded-full bg-white/[0.08]" />
        <div className="h-3 w-10/12 rounded-full bg-white/[0.08]" />
        <div className="h-3 w-9/12 rounded-full bg-white/[0.08]" />
      </div>
    </section>
  );
}

function EmptyAnswer() {
  return (
    <section className="grid min-h-[420px] place-items-center rounded-lg border border-white/10 bg-white/[0.035] p-6 text-center shadow-insetLine">
      <div className="grid max-w-xl gap-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg border border-white/10 bg-black/30">
          <Gauge className="h-6 w-6 text-signal" aria-hidden="true" />
        </div>
        <div className="grid gap-2">
          <h2 className="text-2xl font-semibold text-white">Ready for a research run</h2>
          <p className="text-sm leading-6 text-white/60">
            Submit a question and the workspace will coordinate retrieval, critique,
            analysis, and synthesis into a cited brief.
          </p>
        </div>
      </div>
    </section>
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

  return (
    <article className="grid gap-5 rounded-lg border border-white/10 bg-white/[0.04] p-5 shadow-insetLine md:p-6">
      <header className="flex flex-col gap-4 border-b border-white/10 pb-5 md:flex-row md:items-start md:justify-between">
        <div className="grid gap-2">
          <p className="text-xs font-medium uppercase text-signal">Final answer</p>
          <h1 className="text-2xl font-semibold leading-tight text-white md:text-3xl">
            {session.query}
          </h1>
          <p className="text-sm text-white/50">
            Completed in {(session.elapsedMs / 1000).toFixed(1)}s · {session.mode} mode
          </p>
        </div>
        <div className="grid min-w-[132px] gap-2 rounded-lg border border-white/10 bg-black/25 p-3">
          <div className="flex items-center gap-2 text-xs text-white/60">
            <Gauge className="h-4 w-4 text-ember" aria-hidden="true" />
            Confidence
          </div>
          <p className="font-mono text-3xl text-white">
            {formatPercent(finalAnswer.confidenceScore)}
          </p>
        </div>
      </header>

      <section className="grid gap-3">
        <h2 className="text-lg font-semibold text-white">Executive Summary</h2>
        <div className="grid gap-3">
          {finalAnswer.executiveSummary.map((item) => (
            <div key={item} className="flex gap-3 rounded-lg bg-black/20 p-3">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
              <p className="text-sm leading-6 text-white/70">{item}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-3">
        <h2 className="text-lg font-semibold text-white">Detailed Answer</h2>
        <div className="grid gap-4 text-sm leading-7 text-white/75">
          {paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>

      <section className="grid gap-3">
        <h2 className="text-lg font-semibold text-white">Source Citations</h2>
        <div className="grid gap-2">
          {finalAnswer.citations.map((citation, index) => (
            <a
              key={citation.id}
              href={citation.url}
              target="_blank"
              rel="noreferrer"
              className="flex items-start gap-3 rounded-lg border border-white/10 bg-black/20 p-3 text-sm text-white/70 transition hover:border-signal/40 hover:text-white"
            >
              <span className="font-mono text-signal">[{index + 1}]</span>
              <span className="grid gap-1">
                <span>{citation.title}</span>
                <span className="text-xs text-white/40">{citation.url}</span>
              </span>
              <Link2 className="ml-auto mt-0.5 h-4 w-4 shrink-0 text-white/40" aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        <div className="grid gap-3 rounded-lg border border-white/10 bg-black/20 p-4">
          <h2 className="text-base font-semibold text-white">What Could Change This?</h2>
          <ul className="grid gap-2 text-sm leading-6 text-white/70">
            {finalAnswer.changeDrivers.map((driver) => (
              <li key={driver}>{driver}</li>
            ))}
          </ul>
        </div>
        <div className="grid gap-3 rounded-lg border border-white/10 bg-black/20 p-4">
          <h2 className="text-base font-semibold text-white">Disagreements</h2>
          <ul className="grid gap-2 text-sm leading-6 text-white/70">
            {finalAnswer.disagreements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>
    </article>
  );
}
