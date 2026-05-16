"use client";

import { ArrowUpRight, Loader2, Pencil, RotateCcw, Sparkles } from "lucide-react";
import React, { FormEvent, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface ResearchInputProps {
  isLoading: boolean;
  onSubmit: (query: string) => void;
  submittedQuery?: string;
}

const sampleQueries = [
  "Will AI coding agents change software agency margins in 2026?",
  "What are the strongest arguments for and against synthetic data in healthcare AI?",
  "How should a startup evaluate the current browser-agent market?",
  "Which AI developer tools are most likely to become workflow platforms instead of point solutions?",
  "What evidence would prove that AI agents are improving code quality rather than just speed?",
  "How should agencies price fixed-bid projects when AI coding agents reduce delivery time?",
  "What are the best counterarguments to the claim that AI will commoditize software development?",
  "How is enterprise procurement changing for AI-native software services firms?",
  "What makes a browser agent defensible if frontier labs can copy the interface?",
  "Where are AI coding agents weakest today for production software teams?",
  "What new job roles could emerge inside AI-native software agencies?",
  "How should a CTO evaluate whether to build with Cursor, Devin, Replit Agent, or custom agents?",
  "What are the strongest signals that agentic search will replace traditional search workflows?",
  "How should startups measure ROI from AI engineering tools beyond lines of code generated?",
  "What security risks matter most when autonomous agents can access codebases and browsers?",
  "Which parts of product management become more valuable as engineering gets more automated?",
  "What are the biggest adoption blockers for AI agents inside regulated industries?",
  "How should a small software agency reposition itself for AI-native delivery?",
  "What would make a multi-agent research product meaningfully better than a chatbot with search?",
  "Which open-source AI agent frameworks are gaining serious developer traction?",
  "What are the most credible bearish cases for AI coding-agent startups?",
];

const visibleSampleCount = 3;

export function ResearchInput({ isLoading, onSubmit, submittedQuery }: ResearchInputProps) {
  const [query, setQuery] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [sampleOffset, setSampleOffset] = useState(0);
  const visibleSamples = Array.from({ length: visibleSampleCount }, (_, index) => {
    return sampleQueries[(sampleOffset + index) % sampleQueries.length];
  });

  useEffect(() => {
    if (isLoading) {
      setIsEditing(false);
    }
  }, [isLoading]);

  function rotateSamples() {
    setSampleOffset((currentOffset) => {
      return (currentOffset + visibleSampleCount) % sampleQueries.length;
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!query.trim() || isLoading) {
      return;
    }

    onSubmit(query.trim());
    rotateSamples();
  }

  function handleSampleClick(sample: string) {
    setQuery(sample);
    rotateSamples();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && query.trim() && !isLoading) {
      event.preventDefault();
      onSubmit(query.trim());
      rotateSamples();
    }
  }

  // Collapsed "current query" bar shown after a successful submission
  if (submittedQuery && !isLoading && !isEditing) {
    return (
      <section className="relative border-b border-white/[0.06] bg-black/10 px-6 py-3 backdrop-blur-sm md:px-8">
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <div className="flex flex-1 items-center gap-3 overflow-hidden rounded-xl border border-white/[0.08] bg-graphite px-4 py-2.5">
            <div className="h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
            <p className="flex-1 truncate text-sm text-white/70">{submittedQuery}</p>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setQuery(submittedQuery);
                  setIsEditing(true);
                }}
                className="inline-flex h-7 items-center gap-1.5 rounded-md border border-white/[0.08] bg-white/[0.04] px-2.5 font-mono text-[11px] text-white/45 transition hover:border-white/20 hover:text-white/70"
              >
                <Pencil className="h-3 w-3" aria-hidden="true" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => onSubmit(submittedQuery)}
                className="inline-flex h-7 items-center gap-1.5 rounded-md border border-signal/25 bg-signal/[0.08] px-2.5 font-mono text-[11px] text-signal transition hover:border-signal hover:bg-signal hover:text-ink"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                Rerun
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative border-b border-white/[0.06] bg-black/10 px-6 py-7 backdrop-blur-sm md:px-8">
      <form onSubmit={handleSubmit} className="mx-auto max-w-7xl">
        {/* Command surface */}
        <div className="group relative">
          {/* Focus glow */}
          <div className="pointer-events-none absolute -inset-px rounded-2xl bg-gradient-to-br from-signal/20 via-violet/10 to-ember/15 opacity-0 transition-opacity duration-500 group-focus-within:opacity-100" />

          <div className="relative overflow-hidden rounded-2xl border border-white/[0.09] bg-graphite shadow-command">
            {/* Label bar */}
            <div className="flex items-center gap-2.5 border-b border-white/[0.06] px-5 py-2.5">
              <div
                className={cn(
                  "h-1.5 w-1.5 rounded-full transition-all duration-300",
                  isLoading ? "animate-pulse bg-ember" : "bg-signal",
                )}
              />
              <span className="font-mono text-[11px] uppercase tracking-widest text-white/25">
                {isLoading ? "Researching..." : "Research query"}
              </span>
            </div>

            {/* Textarea */}
            <textarea
              id="research-query"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything — market analysis, technical comparisons, diligence memos..."
              className="min-h-[104px] w-full resize-none bg-transparent px-5 py-4 text-base leading-7 text-white outline-none placeholder:text-white/[0.2]"
              disabled={isLoading}
              autoFocus={isEditing}
            />

            {/* Action bar */}
            <div className="flex items-center justify-between border-t border-white/[0.06] px-5 py-2.5">
              <span className="font-mono text-[11px] text-white/20">
                {isLoading ? "running 4 parallel agents..." : "↵ to research · shift+↵ for newline"}
              </span>
              <button
                type="submit"
                disabled={isLoading || !query.trim()}
                className={cn(
                  "inline-flex h-8 items-center gap-2 rounded-lg border px-3.5 font-mono text-[11px] font-medium tracking-wide transition-all duration-200",
                  query.trim() && !isLoading
                    ? "border-signal/30 bg-signal/15 text-signal hover:border-signal hover:bg-signal hover:text-ink"
                    : "cursor-not-allowed border-white/[0.07] bg-white/[0.03] text-white/25",
                )}
                aria-label="Run research"
                title="Run research"
              >
                {isLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {isLoading ? "Running" : "Run"}
              </button>
            </div>

            {/* Sample query chips */}
            <div className="flex items-center gap-2 border-t border-white/[0.04] px-5 py-2.5">
              <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-white/20">
                Try:
              </span>
              {visibleSamples.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => handleSampleClick(sample)}
                  disabled={isLoading}
                  className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.025] px-3 py-1.5 text-xs text-white/45 transition-all duration-200 hover:border-signal/25 hover:bg-signal/[0.06] hover:text-white/75 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Sparkles className="h-2.5 w-2.5 shrink-0 text-ember" aria-hidden="true" />
                  <span className="truncate">{sample}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </form>
    </section>
  );
}
