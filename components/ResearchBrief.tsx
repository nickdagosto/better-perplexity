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
    <section className="overflow-hidden rounded-lg border border-white/[0.07] bg-white/[0.025]">
      <div className="flex items-center justify-between border-b border-white/[0.06] bg-black/15 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <FileDown className="h-4 w-4 text-ember/70" aria-hidden="true" />
          <div>
            <span className="text-[11px] text-white/35">Export · </span>
            <span className="text-[11px] font-semibold text-white/70">Research Brief</span>
          </div>
        </div>
        <button
          type="button"
          onClick={copyBrief}
          disabled={!brief}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-[11px] font-medium transition-all duration-200",
            "border-white/[0.08] bg-white/[0.03] text-white/40 hover:border-signal/25 hover:bg-signal/[0.07] hover:text-signal",
            "disabled:cursor-not-allowed disabled:opacity-30",
            copied && "border-signal/25 bg-signal/[0.08] text-signal",
          )}
        >
          {copied ? (
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Clipboard className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {copied ? "Copied!" : "Copy brief"}
        </button>
      </div>

      <pre className="max-h-[280px] overflow-auto whitespace-pre-wrap p-5 font-mono text-xs leading-6 text-white/45 workspace-scrollbar">
        {brief || "The exportable markdown brief will appear here after a research session completes."}
      </pre>
    </section>
  );
}
