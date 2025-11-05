"use client";

import Image from "next/image";
import { AgentAsset, AgentStage } from "@/hooks/useAgentOrchestrator";
import { clsx } from "clsx";

type GenerationPreviewProps = {
  assets: AgentAsset[];
  stage: AgentStage;
};

export function GenerationPreview({ assets, stage }: GenerationPreviewProps) {
  const hasAssets = assets.length > 0;

  return (
    <section className="grid-card col-span-2">
      <header className="flex items-center justify-between pb-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-300">
            Outputs
          </p>
          <h2 className="mt-1 text-2xl font-bold text-white">Creative payload</h2>
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white/70">
          {stage === "generating" ? "Synthesizing" : hasAssets ? "Ready" : "Queued"}
        </span>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {hasAssets ? (
          assets.map((asset) => (
            <article
              key={asset.id}
              className={clsx(
                "overflow-hidden rounded-3xl border border-white/10 bg-white/5 shadow-lg",
                asset.type === "video" && "md:col-span-2"
              )}
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden">
                {asset.type === "image" ? (
                  asset.dataUrl ? (
                    <Image
                      src={asset.dataUrl}
                      alt={asset.prompt}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <SkeletonLoader label="Rendering image" />
                  )
                ) : asset.previewUrl ? (
                  <video
                    className="h-full w-full object-cover"
                    src={asset.previewUrl}
                    controls
                    loop
                    playsInline
                  />
                ) : (
                  <SkeletonLoader label="Rendering motion" />
                )}
              </div>
              <footer className="flex items-center justify-between border-t border-white/5 bg-slate-950/60 px-4 py-3 text-xs text-white/70">
                <span className="font-semibold uppercase tracking-widest">
                  {asset.type === "image" ? "Image Variant" : "Motion Cut"}
                </span>
                <span className="rounded-full border border-white/10 px-2 py-1">
                  {asset.status === "ready" ? "Ready" : "Generating"}
                </span>
              </footer>
            </article>
          ))
        ) : (
          <div className="col-span-2 flex h-[320px] flex-col items-center justify-center rounded-3xl border border-dashed border-white/20 bg-white/5 text-center">
            <p className="text-lg font-semibold text-white/80">No assets yet</p>
            <p className="mt-2 max-w-md text-sm text-white/60">
              Configure your launch recipe and fire the agent. It will render visuals and motion tuned
              for every selected platform.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

function SkeletonLoader({ label }: { label: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-white/5 via-white/10 to-white/5">
      <div className="h-24 w-24 animate-pulse rounded-full bg-white/20" />
      <p className="text-sm font-medium uppercase tracking-[0.3em] text-white/60">{label}</p>
    </div>
  );
}
