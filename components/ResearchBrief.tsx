"use client";

import { Check, Clipboard, FileDown } from "lucide-react";
import { useState } from "react";
import type { ResearchSession } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ResearchBriefProps {
  session: ResearchSession | null;
}

export function ResearchBrief({ session }: ResearchBriefProps) {
  const [copied, setCopied] = useState(false);
  const brief = session?.finalAnswer.researchBrief ?? "";

  async function copyBrief() {
    if (!brief) {
      return;
    }

    await navigator.clipboard.writeText(brief);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <section className="grid gap-4 rounded-lg border border-white/10 bg-white/[0.035] p-5 shadow-insetLine md:p-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-black/25">
            <FileDown className="h-5 w-5 text-ember" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-ember">Export</p>
            <h2 className="text-lg font-semibold text-white">Research Brief</h2>
          </div>
        </div>
        <button
          type="button"
          onClick={copyBrief}
          disabled={!brief}
          className={cn(
            "inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.06] px-4 py-2 text-sm text-white transition hover:border-signal/40 hover:bg-signal hover:text-ink disabled:cursor-not-allowed disabled:opacity-40",
            copied && "border-signal/40 bg-signal text-ink",
          )}
        >
          {copied ? (
            <Check className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Clipboard className="h-4 w-4" aria-hidden="true" />
          )}
          {copied ? "Copied" : "Copy brief"}
        </button>
      </div>

      <pre className="max-h-[340px] overflow-auto whitespace-pre-wrap rounded-lg border border-white/10 bg-black/25 p-4 font-mono text-xs leading-6 text-white/60 workspace-scrollbar">
        {brief ||
          "The exportable markdown brief will appear here after a research session completes."}
      </pre>
    </section>
  );
}
