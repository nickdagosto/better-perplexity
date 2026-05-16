"use client";

import { BadgeCheck, CalendarDays, Database, ExternalLink, LibraryBig } from "lucide-react";
import { assessSourceQuality } from "@/lib/researchSignals";
import type { SearchResult } from "@/lib/types";
import { cn, formatPercent, truncateText } from "@/lib/utils";

interface SourceListProps {
  sources: SearchResult[];
  isLoading: boolean;
}

function SourceSkeleton() {
  return (
    <div className="grid gap-3 rounded-lg border border-white/10 bg-white/[0.035] p-4">
      <div className="flex items-center justify-between">
        <div className="h-3 w-24 rounded-full bg-white/10" />
        <div className="h-6 w-12 rounded-md bg-white/[0.08]" />
      </div>
      <div className="h-3 w-2/3 rounded-full bg-white/10" />
      <div className="h-3 w-full rounded-full bg-white/[0.08]" />
      <div className="h-3 w-4/5 rounded-full bg-white/[0.08]" />
    </div>
  );
}

const gradeStyles = {
  A: "border-signal/30 bg-signal/10 text-signal",
  B: "border-ember/30 bg-ember/10 text-ember",
  C: "border-white/20 bg-white/[0.05] text-white/60",
};

export function SourceList({ sources, isLoading }: SourceListProps) {
  return (
    <section className="grid gap-3">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-medium uppercase text-violet">Retrieval</p>
          <h2 className="text-lg font-semibold text-white">Sources</h2>
        </div>
        <span className="font-mono text-xs text-white/50">{sources.length} refs</span>
      </div>

      <div className="grid gap-3">
        {isLoading && sources.length === 0
          ? Array.from({ length: 4 }, (_, index) => <SourceSkeleton key={index} />)
          : sources.map((source, index) => {
              const quality = assessSourceQuality(source);

              return (
                <a
                  key={source.id}
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group grid gap-3 rounded-lg border border-white/10 bg-white/[0.035] p-4 transition hover:border-signal/40 hover:bg-white/[0.055]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-white/40">
                      <LibraryBig className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
                      <span className="font-mono">[{index + 1}]</span>
                      <span>{quality.domain}</span>
                    </div>
                    <ExternalLink
                      className="h-4 w-4 text-white/30 transition group-hover:text-signal"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium",
                        gradeStyles[quality.grade],
                      )}
                    >
                      <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      {quality.label}
                    </span>
                    <span className="rounded-md border border-white/10 bg-black/20 px-2 py-1 font-mono text-[11px] text-white/60">
                      {formatPercent(quality.score)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-black/20 px-2 py-1 text-[11px] text-white/50">
                      <Database className="h-3.5 w-3.5" aria-hidden="true" />
                      {source.provider}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-black/20 px-2 py-1 text-[11px] text-white/50">
                      <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                      {quality.freshness}
                    </span>
                  </div>

                  <h3 className="text-sm font-semibold leading-5 text-white">
                    {truncateText(source.title, 92)}
                  </h3>
                  <p className="text-xs leading-5 text-white/60">
                    {truncateText(source.snippet, 172)}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {quality.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-white/10 bg-white/[0.035] px-2 py-1 text-[10px] uppercase text-white/40"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </a>
              );
            })}
      </div>
    </section>
  );
}
