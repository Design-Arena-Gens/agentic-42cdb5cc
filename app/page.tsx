"use client";

import { FormEvent, ReactNode, useMemo, useState } from "react";
import { DestinationSelector, DestinationState } from "@/components/destination-selector";
import { GenerationPreview } from "@/components/generation-preview";
import { UploadSummary } from "@/components/upload-summary";
import { AutomationTimeline } from "@/components/automation-timeline";
import { SOCIAL_PLATFORMS } from "@/lib/social/platforms";
import { useAgentOrchestrator } from "@/hooks/useAgentOrchestrator";
import { clsx } from "clsx";

type CampaignFormState = {
  prompt: string;
  brandVoice: string;
  callToAction: string;
  hashtags: string;
  aspectRatio: string;
  videoAspectRatio: string;
  videoDurationSeconds: number;
  imageVariants: number;
};

const DEFAULT_FORM: CampaignFormState = {
  prompt:
    "Hyper-real AI visuals of a kinetic sneaker drop bursting through neon fog, light trails, and holographic cityscapes. Showcase motion, energy, and the feeling of breaking into a new dimension.",
  brandVoice: "Playful futurism with confident microcopy",
  callToAction: "Tap to unlock your pair before they vanish",
  hashtags: "#aiart #dropszn #sneakerhead #futurewear",
  aspectRatio: "4:5",
  videoAspectRatio: "9:16",
  videoDurationSeconds: 9,
  imageVariants: 2,
};

const DEFAULT_DESTINATIONS: DestinationState[] = SOCIAL_PLATFORMS.map((platform) => ({
  id: platform.id,
  enabled: ["instagram", "tiktok", "youtube"].includes(platform.id),
}));

export default function HomePage() {
  const [form, setForm] = useState<CampaignFormState>(DEFAULT_FORM);
  const [destinations, setDestinations] = useState<DestinationState[]>(DEFAULT_DESTINATIONS);

  const agent = useAgentOrchestrator();

  const busy = agent.stage === "generating" || agent.stage === "uploading";
  const selectedDestinations = destinations.filter((item) => item.enabled).map((item) => item.id);

  const caption = useMemo(() => buildCaption(form), [form]);
  const singleClickDisabled = busy || selectedDestinations.length === 0;

  const handleFieldChange = <Key extends keyof CampaignFormState>(key: Key, value: CampaignFormState[Key]) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (singleClickDisabled) return;

    await agent.runAgent({
      prompt: form.prompt,
      caption,
      aspectRatio: form.aspectRatio,
      videoAspectRatio: form.videoAspectRatio,
      videoDurationSeconds: form.videoDurationSeconds,
      imageVariants: form.imageVariants,
      destinations: selectedDestinations,
    });
  };

  const handleReset = () => {
    setForm(DEFAULT_FORM);
    setDestinations(DEFAULT_DESTINATIONS);
    agent.reset();
  };

  return (
    <main className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-6 py-12 lg:px-8">
      <section className="glass relative overflow-hidden rounded-3xl border border-white/10 p-10 shadow-2xl">
        <div className="absolute inset-y-0 right-0 hidden w-1/2 bg-gradient-to-br from-brand-500/40 via-brand-400/20 to-transparent blur-[120px] md:block" />
        <div className="relative z-10 max-w-3xl space-y-6">
          <span className="inline-flex items-center rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.4em] text-white/70">
            Agentic Studio
          </span>
          <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
            Launch-ready visuals, motion, and multi-channel uploads in one tap.
          </h1>
          <p className="max-w-xl text-lg text-white/70">
            Feed the agent your campaign spark. It will architect visuals, compose kinetic video, and
            syndicate across every social surface with platform-aware payloads.
          </p>
          <div className="flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-white/40">
            <span>Auto design-to-upload</span>
            <span>Cross-network compliance</span>
            <span>AI caption intelligence</span>
          </div>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
        <div className="grid-card lg:col-span-3">
          <header className="pb-4">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-brand-300">
              Campaign DNA
            </p>
            <h2 className="mt-1 text-2xl font-bold text-white">Single-click blueprint</h2>
          </header>

          <div className="grid gap-4 lg:grid-cols-2">
            <label className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-white/60">
                Prompt narrative
              </span>
              <textarea
                value={form.prompt}
                onChange={(event) => handleFieldChange("prompt", event.target.value)}
                className="min-h-[140px] rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-brand-400/80 focus:bg-white/10"
              />
            </label>

            <div className="grid gap-4">
              <label className="flex flex-col gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-white/60">
                  Brand voice
                </span>
                <input
                  value={form.brandVoice}
                  onChange={(event) => handleFieldChange("brandVoice", event.target.value)}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-brand-400/80 focus:bg-white/10"
                />
              </label>

              <label className="flex flex-col gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-white/60">
                  Call to action
                </span>
                <input
                  value={form.callToAction}
                  onChange={(event) => handleFieldChange("callToAction", event.target.value)}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-brand-400/80 focus:bg-white/10"
                />
              </label>

              <label className="flex flex-col gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-white/60">
                  Hashtags
                </span>
                <input
                  value={form.hashtags}
                  onChange={(event) => handleFieldChange("hashtags", event.target.value)}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-brand-400/80 focus:bg-white/10"
                />
              </label>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <FieldBlock label="Image aspect">
              <select
                value={form.aspectRatio}
                onChange={(event) => handleFieldChange("aspectRatio", event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm text-white/90 outline-none focus:border-brand-300"
              >
                {ASPECT_RATIOS.map((option) => (
                  <option key={option} value={option} className="bg-slate-900">
                    {option}
                  </option>
                ))}
              </select>
            </FieldBlock>

            <FieldBlock label="Video aspect">
              <select
                value={form.videoAspectRatio}
                onChange={(event) => handleFieldChange("videoAspectRatio", event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm text-white/90 outline-none focus:border-brand-300"
              >
                {ASPECT_RATIOS.map((option) => (
                  <option key={option} value={option} className="bg-slate-900">
                    {option}
                  </option>
                ))}
              </select>
            </FieldBlock>

            <FieldBlock label="Video length">
              <input
                type="range"
                min={4}
                max={20}
                value={form.videoDurationSeconds}
                onChange={(event) => handleFieldChange("videoDurationSeconds", Number(event.target.value))}
                className="w-full"
              />
              <span className="mt-2 text-xs text-white/60">
                {form.videoDurationSeconds} seconds
              </span>
            </FieldBlock>

            <FieldBlock label="Image variations">
              <input
                type="number"
                min={1}
                max={4}
                value={form.imageVariants}
                onChange={(event) => handleFieldChange("imageVariants", Number(event.target.value))}
                className="w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm text-white/90 outline-none focus:border-brand-300"
              />
            </FieldBlock>
          </div>

          <aside className="mt-6 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-white/70">
            <p className="font-semibold uppercase tracking-[0.3em] text-white/50">Caption preview</p>
            <p className="mt-2 whitespace-pre-line text-sm text-white/80">{caption}</p>
          </aside>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="submit"
              className={clsx("button-primary", busy && "opacity-70")}
              disabled={singleClickDisabled}
            >
              {busy ? "Agent running" : "Launch once"}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="button-secondary"
              disabled={busy}
            >
              Reset plan
            </button>
            <span className="text-xs text-white/50">
              {busy
                ? "Synthesizing creatives and orchestrating uploads..."
                : "The agent will output high fidelity assets and push them to every selected channel."}
            </span>
          </div>
        </div>

        <div className="lg:col-span-2">
          <DestinationSelector value={destinations} onChange={setDestinations} />
        </div>
        <div>
          <AutomationTimeline stage={agent.stage} progress={agent.progress} error={agent.error} />
        </div>

        <GenerationPreview assets={agent.assets} stage={agent.stage} />
        <UploadSummary uploads={agent.uploads} />
      </form>
    </main>
  );
}

const ASPECT_RATIOS = ["1:1", "4:5", "9:16", "16:9", "2:3"] as const;

function buildCaption(form: CampaignFormState): string {
  const hashtags = normalizeTags(form.hashtags);
  const narrative = `${form.brandVoice}. ${form.prompt}`;
  const callToAction = `CTA: ${form.callToAction}`;
  const tagsLine = hashtags.join(" ");
  return `${narrative}\n\n${callToAction}\n${tagsLine}`;
}

function normalizeTags(raw: string): string[] {
  return raw
    .split(/[\s,]+/)
    .map((token) => token.trim())
    .filter(Boolean)
    .map((token) => (token.startsWith("#") ? token : `#${token}`));
}

type FieldBlockProps = {
  label: string;
  children: ReactNode;
};

function FieldBlock({ label, children }: FieldBlockProps) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-xs font-semibold uppercase tracking-[0.25em] text-white/60">
        {label}
      </span>
      {children}
    </label>
  );
}
