"use client";

import { SOCIAL_PLATFORMS, SocialPlatformId } from "@/lib/social/platforms";
import { clsx } from "clsx";

export type DestinationState = {
  id: SocialPlatformId;
  enabled: boolean;
};

type DestinationSelectorProps = {
  value: DestinationState[];
  onChange: (destinations: DestinationState[]) => void;
};

export function DestinationSelector({ value, onChange }: DestinationSelectorProps) {
  const toggle = (id: SocialPlatformId) => {
    const next = value.map((item) =>
      item.id === id
        ? {
            ...item,
            enabled: !item.enabled,
          }
        : item
    );
    onChange(next);
  };

  return (
    <section className="grid-card">
      <header className="flex items-center justify-between pb-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-300">
            Destinations
          </p>
          <h2 className="mt-1 text-2xl font-bold text-white">Syndicate everywhere</h2>
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white/70">
          {value.filter((item) => item.enabled).length} selected
        </span>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SOCIAL_PLATFORMS.map((platform) => {
          const state = value.find((item) => item.id === platform.id);
          const isEnabled = state?.enabled ?? false;
          return (
            <button
              key={platform.id}
              type="button"
              onClick={() => toggle(platform.id)}
              className={clsx(
                "group relative flex h-full flex-col rounded-2xl border px-4 py-5 text-left transition",
                "border-white/10 bg-white/5 hover:border-brand-500/70 hover:bg-brand-500/10",
                isEnabled && "border-brand-500/80 bg-brand-500/10 shadow-lg shadow-brand-500/30"
              )}
            >
              <span className="mb-3 inline-flex items-center gap-2 text-lg font-semibold text-white">
                <span className="text-2xl">{platform.icon}</span>
                {platform.label}
              </span>
              <p className="text-sm text-white/70">{platform.description}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-white/60">
                <span className="rounded-full border border-white/10 px-2 py-1">
                  {platform.recommendedAspect} aspect
                </span>
                <span className="rounded-full border border-white/10 px-2 py-1">
                  {platform.recommendedDuration}
                </span>
              </div>
              {platform.notes && (
                <p className="mt-4 text-xs text-brand-200/80">Tip: {platform.notes}</p>
              )}
              <div
                className={clsx(
                  "pointer-events-none absolute inset-0 rounded-2xl border-2 border-brand-500/0 transition",
                  isEnabled && "border-brand-500/70"
                )}
              />
            </button>
          );
        })}
      </div>
    </section>
  );
}
