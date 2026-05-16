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

export function ResearchInput({ isLoading, onSubmit }: ResearchInputProps) {
  const [query, setQuery] = useState("");
  const [sampleOffset, setSampleOffset] = useState(0);
  const visibleSamples = Array.from({ length: visibleSampleCount }, (_, index) => {
    return sampleQueries[(sampleOffset + index) % sampleQueries.length];
  });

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
          <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
            {visibleSamples.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => handleSampleClick(sample)}
                disabled={isLoading}
                className="flex min-h-[58px] w-full items-start gap-2 rounded-md border border-white/10 bg-white/[0.035] px-3 py-2.5 text-left text-xs leading-5 text-white/70 transition hover:border-signal/40 hover:bg-white/[0.055] hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ember" aria-hidden="true" />
                <span className="min-w-0 break-words">{sample}</span>
              </button>
            ))}
          </div>
        </div>
      </form>
    </section>
  );
}
