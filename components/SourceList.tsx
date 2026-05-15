"use client";

import { ExternalLink, LibraryBig } from "lucide-react";
import type { SearchResult } from "@/lib/types";
import { truncateText } from "@/lib/utils";

interface SourceListProps {
  sources: SearchResult[];
  isLoading: boolean;
}

function SourceSkeleton() {
  return (
    <div className="grid gap-3 rounded-lg border border-white/10 bg-white/[0.035] p-4">
      <div className="h-3 w-2/3 rounded-full bg-white/10" />
      <div className="h-3 w-full rounded-full bg-white/[0.08]" />
      <div className="h-3 w-4/5 rounded-full bg-white/[0.08]" />
    </div>
  );
}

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
          : sources.map((source, index) => (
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
                    <span>{source.provider}</span>
                  </div>
                  <ExternalLink
                    className="h-4 w-4 text-white/30 transition group-hover:text-signal"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="text-sm font-semibold leading-5 text-white">
                  {truncateText(source.title, 86)}
                </h3>
                <p className="text-xs leading-5 text-white/60">
                  {truncateText(source.snippet, 168)}
                </p>
                {source.publishedDate && (
                  <p className="font-mono text-[11px] text-white/40">
                    {source.publishedDate}
                  </p>
                )}
              </a>
            ))}
      </div>
    </section>
  );
}
