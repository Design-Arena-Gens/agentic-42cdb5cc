"use client";

import { UploadStatus } from "@/hooks/useAgentOrchestrator";
import { clsx } from "clsx";

type UploadSummaryProps = {
  uploads: UploadStatus[];
};

const STATUS_COPY: Record<UploadStatus["status"], { label: string; tone: string }> = {
  success: { label: "Live", tone: "text-emerald-300" },
  simulated: { label: "Simulated", tone: "text-brand-200" },
  skipped: { label: "Skipped", tone: "text-orange-200" },
  error: { label: "Error", tone: "text-rose-300" },
};

export function UploadSummary({ uploads }: UploadSummaryProps) {
  if (uploads.length === 0) {
    return (
      <section className="grid-card">
        <header className="pb-4">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-300">
            Distribution
          </p>
          <h2 className="mt-1 text-2xl font-bold text-white">Awaiting launch</h2>
        </header>
        <p className="text-sm text-white/65">
          After generation the agent orchestrates uploads with each platform&apos;s API. Results land
          here in real time with links and diagnostics.
        </p>
      </section>
    );
  }

  return (
    <section className="grid-card">
      <header className="pb-4">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-300">
          Distribution
        </p>
        <h2 className="mt-1 text-2xl font-bold text-white">Upload journey</h2>
      </header>

      <ul className="space-y-3">
        {uploads.map((upload) => {
          const statusCopy = STATUS_COPY[upload.status];
          return (
            <li
              key={upload.destinationId}
              className="flex items-start justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold text-white">
                  {upload.label}
                  <span className="ml-2 text-xs font-medium uppercase tracking-widest text-white/40">
                    {new Date(upload.timestamp).toLocaleTimeString()}
                  </span>
                </p>
                <p className="mt-1 text-xs text-white/70">{upload.detail}</p>
                {upload.reference && (
                  <a
                    href={upload.reference}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex text-xs text-brand-200 underline decoration-dotted"
                  >
                    Integration docs
                  </a>
                )}
              </div>
              <span
                className={clsx(
                  "rounded-full border border-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest",
                  statusCopy.tone
                )}
              >
                {statusCopy.label}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
