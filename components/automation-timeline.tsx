"use client";

import { AgentStage } from "@/hooks/useAgentOrchestrator";
import { clsx } from "clsx";

type AutomationTimelineProps = {
  stage: AgentStage;
  progress: number;
  error: string | null;
};

const STEPS: { key: AgentStage | "planning"; label: string; description: string }[] = [
  {
    key: "planning",
    label: "Blueprint",
    description: "Align prompt, brand voice, aspect ratios, and launch channels.",
  },
  {
    key: "generating",
    label: "Synthesis",
    description: "Render image variants and kinetic motion tuned for each feed.",
  },
  {
    key: "uploading",
    label: "Distribution",
    description: "Negotiate with platform APIs, map compliance, push live or sandbox.",
  },
  {
    key: "complete",
    label: "Report",
    description: "Surface targeting receipts with next-step recommendations.",
  },
];

export function AutomationTimeline({ stage, progress, error }: AutomationTimelineProps) {
  return (
    <section className="grid-card">
      <header className="pb-4">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-300">
          Timeline
        </p>
        <h2 className="mt-1 text-2xl font-bold text-white">Agent telemetry</h2>
      </header>

      <div className="mb-5 h-3 rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand-500 via-indigo-400 to-emerald-400 transition-all"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>

      <ol className="space-y-4">
        {STEPS.map((step) => {
          const isActive =
            stage === step.key ||
            (step.key === "planning" && stage === "idle") ||
            (step.key === "complete" && stage === "complete");
          const isComplete =
            (stage === "uploading" && (step.key === "planning" || step.key === "generating")) ||
            (stage === "complete" && step.key !== "error") ||
            (stage === "error" && (step.key === "planning" || step.key === "generating"));

          return (
            <li
              key={step.key}
              className={clsx(
                "relative flex items-start gap-4 rounded-2xl border px-4 py-3",
                "border-white/10 bg-white/5",
                isActive && "border-brand-400/80 bg-brand-500/15 shadow-md shadow-brand-500/30"
              )}
            >
              <span
                className={clsx(
                  "mt-1 flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold uppercase tracking-widest",
                  isComplete
                    ? "border-emerald-300/50 bg-emerald-400/20 text-emerald-200"
                    : "border-white/20 bg-white/10 text-white/40"
                )}
              >
                {isComplete ? "✓" : ""}
              </span>
              <div>
                <p className="font-semibold text-white">{step.label}</p>
                <p className="mt-1 text-xs text-white/70">{step.description}</p>
              </div>
            </li>
          );
        })}
      </ol>

      {error && (
        <div className="mt-5 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
          <p className="font-semibold uppercase tracking-[0.2em] text-rose-200">Agent halted</p>
          <p className="mt-1 text-rose-100">{error}</p>
        </div>
      )}
    </section>
  );
}
