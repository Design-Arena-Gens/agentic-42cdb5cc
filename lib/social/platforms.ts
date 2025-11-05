export type SocialPlatformId =
  | "instagram"
  | "tiktok"
  | "youtube"
  | "x"
  | "facebook"
  | "linkedin"
  | "pinterest";

export type SocialPlatform = {
  id: SocialPlatformId;
  label: string;
  icon: string;
  description: string;
  recommendedAspect: string;
  recommendedDuration: string;
  notes?: string;
};

export const SOCIAL_PLATFORMS: SocialPlatform[] = [
  {
    id: "instagram",
    label: "Instagram Reels",
    icon: "📸",
    description: "Vertical storytelling tailored for short-form discovery and carousel drops.",
    recommendedAspect: "9:16",
    recommendedDuration: "5-30s",
    notes: "Captions under 2,200 characters. Use 3-5 focused hashtags.",
  },
  {
    id: "tiktok",
    label: "TikTok",
    icon: "🎵",
    description: "High-energy edits crafted for algorithmic velocity and trend-first audiences.",
    recommendedAspect: "9:16",
    recommendedDuration: "6-15s",
    notes: "Hook viewers in the first 1.5s, lean into motion design and bold typography.",
  },
  {
    id: "youtube",
    label: "YouTube Shorts",
    icon: "▶️",
    description: "Keep momentum with punchy jump cuts, kinetic typography, and CTA end cards.",
    recommendedAspect: "9:16",
    recommendedDuration: "15-60s",
    notes: "Script for retention spikes at 3s and 9s marks.",
  },
  {
    id: "x",
    label: "X (Twitter)",
    icon: "✕",
    description: "Dynamic visuals tuned to ignite conversations on the timeline.",
    recommendedAspect: "16:9",
    recommendedDuration: "6-30s",
  },
  {
    id: "facebook",
    label: "Facebook Feed",
    icon: "📘",
    description: "Polished narrative tailored to legacy feeds and boosted distribution.",
    recommendedAspect: "4:5",
    recommendedDuration: "15-60s",
  },
  {
    id: "linkedin",
    label: "LinkedIn",
    icon: "💼",
    description: "Executive-ready motion with crisp overlays and B2B resonance.",
    recommendedAspect: "1:1",
    recommendedDuration: "10-45s",
  },
  {
    id: "pinterest",
    label: "Pinterest Idea Pin",
    icon: "📌",
    description: "Visual inspiration with copy overlays and evergreen hooks.",
    recommendedAspect: "2:3",
    recommendedDuration: "3-60s",
  },
];
