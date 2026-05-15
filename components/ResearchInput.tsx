"use client";

import { ArrowUpRight, Loader2, Sparkles } from "lucide-react";
import { FormEvent, useState } from "react";
import { cn } from "@/lib/utils";

interface ResearchInputProps {
  isLoading: boolean;
  onSubmit: (query: string) => void;
}

const sampleQueries = [
  "Will AI coding agents change software agency margins in 2026?",
  "What are the strongest arguments for and against synthetic data in healthcare AI?",
  "How should a startup evaluate the current browser-agent market?",
];

export function ResearchInput({ isLoading, onSubmit }: ResearchInputProps) {
  const [query, setQuery] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!query.trim() || isLoading) {
      return;
    }

    onSubmit(query.trim());
  }

  return (
    <section className="border-b border-white/10 bg-carbon/70 px-4 py-4 shadow-insetLine backdrop-blur md:px-6">
      <form onSubmit={handleSubmit} className="mx-auto max-w-6xl">
        <div className="grid gap-3">
          <label htmlFor="research-query" className="text-sm font-medium text-fog">
            Research question
          </label>
          <div className="relative overflow-hidden rounded-lg border border-white/10 bg-white/[0.045] shadow-command">
            <textarea
              id="research-query"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Ask for a cited research brief, market map, diligence memo, technical comparison..."
              className="min-h-[112px] w-full resize-none bg-transparent px-4 py-4 pr-16 text-base leading-7 text-white outline-none placeholder:text-white/30"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !query.trim()}
              className={cn(
                "absolute bottom-3 right-3 inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-signal text-ink transition hover:bg-white disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40",
                isLoading && "bg-white/10 text-white/50",
              )}
              aria-label="Run research"
              title="Run research"
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              ) : (
                <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {sampleQueries.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setQuery(sample)}
                disabled={isLoading}
                className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.035] px-3 py-2 text-left text-xs text-white/70 transition hover:border-signal/40 hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Sparkles className="h-3.5 w-3.5 text-ember" aria-hidden="true" />
                <span>{sample}</span>
              </button>
            ))}
          </div>
        </div>
      </form>
    </section>
  );
}
