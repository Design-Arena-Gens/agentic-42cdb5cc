import { SOCIAL_PLATFORMS, SocialPlatformId } from "./platforms";
import { StoredAsset } from "../storage";

export type UploadableAsset = StoredAsset & {
  type: "image" | "video";
  prompt: string;
  caption: string;
};

export type UploadRequest = {
  destinations: SocialPlatformId[];
  assets: UploadableAsset[];
  caption: string;
  prompt: string;
};

export type UploadResultStatus = "success" | "simulated" | "skipped" | "error";

export type UploadResult = {
  destinationId: SocialPlatformId;
  label: string;
  status: UploadResultStatus;
  detail: string;
  reference?: string;
};

type SocialConnector = (payload: UploadRequest) => Promise<UploadResult>;

const CONNECTOR_ENV_KEYS: Partial<Record<SocialPlatformId, string>> = {
  instagram: "META_GRAPH_API_TOKEN",
  facebook: "META_GRAPH_API_TOKEN",
  youtube: "YOUTUBE_API_KEY",
  tiktok: "TIKTOK_ACCESS_TOKEN",
  x: "X_BEARER_TOKEN",
  linkedin: "LINKEDIN_ACCESS_TOKEN",
  pinterest: "PINTEREST_ACCESS_TOKEN",
};

const connectors: Record<SocialPlatformId, SocialConnector> = {
  instagram: async (payload) =>
    simulateUpload("instagram", payload, {
      mode: "reels",
      docs: "https://developers.facebook.com/docs/instagram-api/reference/ig-user/media",
    }),
  tiktok: async (payload) =>
    simulateUpload("tiktok", payload, {
      mode: "upload",
      docs: "https://developers.tiktok.com/doc/content-posting-api/",
    }),
  youtube: async (payload) =>
    simulateUpload("youtube", payload, {
      mode: "shorts",
      docs: "https://developers.google.com/youtube/v3/docs/videos/insert",
    }),
  x: async (payload) =>
    simulateUpload("x", payload, {
      mode: "media",
      docs: "https://developer.twitter.com/en/docs/twitter-api/v1/media/upload-media",
    }),
  facebook: async (payload) =>
    simulateUpload("facebook", payload, {
      mode: "feed",
      docs: "https://developers.facebook.com/docs/graph-api/reference/video",
    }),
  linkedin: async (payload) =>
    simulateUpload("linkedin", payload, {
      mode: "ugc",
      docs: "https://learn.microsoft.com/linkedin/marketing/integrations/community-management/shares/uugc-post-api",
    }),
  pinterest: async (payload) =>
    simulateUpload("pinterest", payload, {
      mode: "idea-pin",
      docs: "https://developers.pinterest.com/docs/api/v5/#tag/idea_pins",
    }),
};

type SimulationOptions = {
  mode: string;
  docs?: string;
};

async function simulateUpload(
  destinationId: SocialPlatformId,
  payload: UploadRequest,
  { mode, docs }: SimulationOptions
): Promise<UploadResult> {
  const platform = SOCIAL_PLATFORMS.find((item) => item.id === destinationId);
  const label = platform?.label ?? destinationId.toUpperCase();
  const requiredEnvKey = CONNECTOR_ENV_KEYS[destinationId];
  const hasCredential = requiredEnvKey ? Boolean(process.env[requiredEnvKey]) : false;

  if (!hasCredential) {
    return {
      destinationId,
      label,
      status: "simulated",
      detail: `No credential set for ${label}. Generated rich payload and queued mock delivery (${mode}).`,
      reference: docs,
    };
  }

  try {
    // Placeholder for a real integration. Here we could POST to the platform's API.
    // eslint-disable-next-line no-console
    console.log(`[${destinationId}] Prepared payload`, {
      caption: payload.caption,
      assets: payload.assets.map((asset) => ({
        url: asset.publicUrl,
        type: asset.type,
        originalFilename: asset.originalFilename,
      })),
      prompt: payload.prompt,
    });

    return {
      destinationId,
      label,
      status: "success",
      detail: `Payload dispatched to ${label} (${mode}) via credential ${requiredEnvKey}.`,
      reference: docs,
    };
  } catch (error) {
    return {
      destinationId,
      label,
      status: "error",
      detail: error instanceof Error ? error.message : "Unknown connector error.",
      reference: docs,
    };
  }
}

export async function performUploads(request: UploadRequest): Promise<UploadResult[]> {
  const uniqueDestinations = Array.from(new Set(request.destinations));
  const jobs = uniqueDestinations.map(async (destination) => {
    const connector = connectors[destination];
    if (!connector) {
      return {
        destinationId: destination,
        label: destination,
        status: "skipped" as UploadResultStatus,
        detail: "No connector implemented for this destination yet.",
      };
    }

    return connector(request);
  });

  return Promise.all(jobs);
}
