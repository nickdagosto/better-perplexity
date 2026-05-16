"use client";

import { CalendarDays, Database, ExternalLink } from "lucide-react";
import { assessSourceQuality } from "@/lib/researchSignals";
import type { SearchResult } from "@/lib/types";
import { cn, formatPercent, truncateText } from "@/lib/utils";

interface SourceListProps {
  sources: SearchResult[];
  isLoading: boolean;
}

function SourceSkeleton() {
  return (
    <div className="flex overflow-hidden rounded-lg border border-white/[0.06]">
      <div className="w-0.5 shrink-0 shimmer" />
      <div className="flex-1 grid gap-2 px-3.5 py-3">
        <div className="flex items-center justify-between">
          <div className="h-2.5 w-20 rounded-full shimmer" />
          <div className="h-5 w-8 rounded shimmer" />
        </div>
        <div className="h-3 w-3/4 rounded-full shimmer" />
        <div className="h-2.5 w-full rounded-full shimmer" />
        <div className="h-2.5 w-4/5 rounded-full shimmer" />
      </div>
    </div>
  );
}

const gradeConfig = {
  A: {
    stripe: "bg-signal",
    badge: "border-signal/25 bg-signal/[0.08] text-signal",
    dot: "bg-signal",
  },
  B: {
    stripe: "bg-ember",
    badge: "border-ember/25 bg-ember/[0.08] text-ember",
    dot: "bg-ember",
  },
  C: {
    stripe: "bg-white/20",
    badge: "border-white/15 bg-white/[0.04] text-white/40",
    dot: "bg-white/30",
  },
};

export function SourceList({ sources, isLoading }: SourceListProps) {
  return (
    <section className="grid gap-3">
      <div className="flex items-end justify-between">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-violet/55">Retrieval</p>
          <h2 className="text-base font-semibold text-white">Sources</h2>
        </div>
        <span className="font-mono text-[11px] text-white/30">{sources.length} refs</span>
      </div>

      <div className="grid gap-1.5">
        {isLoading && sources.length === 0
          ? Array.from({ length: 4 }, (_, index) => <SourceSkeleton key={index} />)
          : sources.map((source, index) => {
              const quality = assessSourceQuality(source);
              const grade = quality.grade as keyof typeof gradeConfig;
              const config = gradeConfig[grade];

              return (
                <a
                  key={source.id}
                  href={source.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex overflow-hidden rounded-lg border border-white/[0.06] bg-white/[0.02] transition hover:border-signal/20 hover:bg-white/[0.035]"
                >
                  {/* Quality stripe */}
                  <div className={cn("w-0.5 shrink-0 rounded-l-lg transition-opacity", config.stripe)} />

                  <div className="flex-1 min-w-0 px-3.5 py-3">
                    {/* Top row: domain + grade + score */}
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono text-[10px] text-white/25">[{index + 1}]</span>
                        <span className="text-[11px] text-white/40 truncate">{quality.domain}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={cn(
                            "rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium",
                            config.badge,
                          )}
                        >
                          {quality.grade}
                        </span>
                        <span className="font-mono text-[10px] text-white/28">
                          {formatPercent(quality.score)}
                        </span>
                        <ExternalLink
                          className="h-3 w-3 text-white/20 transition group-hover:text-signal"
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-xs font-semibold leading-5 text-white/75 line-clamp-1 group-hover:text-white/90 transition">
                      {truncateText(source.title, 80)}
                    </h3>

                    {/* Snippet */}
                    <p className="mt-0.5 text-[11px] leading-4 text-white/38 line-clamp-2">
                      {truncateText(source.snippet, 130)}
                    </p>

                    {/* Meta pills */}
                    <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                      <span className="inline-flex items-center gap-1 rounded border border-white/[0.06] bg-black/15 px-1.5 py-0.5 text-[10px] text-white/30">
                        <Database className="h-2.5 w-2.5" aria-hidden="true" />
                        {source.provider}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded border border-white/[0.06] bg-black/15 px-1.5 py-0.5 text-[10px] text-white/30">
                        <CalendarDays className="h-2.5 w-2.5" aria-hidden="true" />
                        {quality.freshness}
                      </span>
                      {quality.tags.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="rounded border border-white/[0.06] bg-black/15 px-1.5 py-0.5 font-mono text-[9px] uppercase text-white/25"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </a>
              );
            })}
      </div>
    </section>
  );
}
