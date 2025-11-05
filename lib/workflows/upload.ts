"use client";

import { SocialPlatformId } from "../social/platforms";

export type UploadAssetInput = {
  id: string;
  type: "image" | "video";
  file: File;
  prompt: string;
  caption: string;
};

export type UploadCampaignPayload = {
  prompt: string;
  caption: string;
  destinations: SocialPlatformId[];
  assets: UploadAssetInput[];
};

export type UploadCampaignResult = {
  destinationId: SocialPlatformId;
  label: string;
  status: "success" | "simulated" | "skipped" | "error";
  detail: string;
  reference?: string;
};

export async function uploadCampaign(
  payload: UploadCampaignPayload
): Promise<UploadCampaignResult[]> {
  const formData = new FormData();
  const manifest = {
    prompt: payload.prompt,
    caption: payload.caption,
    destinations: payload.destinations,
    assets: payload.assets.map((asset) => ({
      id: asset.id,
      type: asset.type,
      filename: asset.file.name,
      prompt: asset.prompt,
    })),
  };

  formData.append("payload", JSON.stringify(manifest));
  payload.assets.forEach((asset) => {
    formData.append(asset.id, asset.file, asset.file.name);
  });

  const response = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const reason = await response.text();
    throw new Error(`Upload pipeline failed: ${response.status} ${reason}`);
  }

  const data = (await response.json()) as { uploads: UploadCampaignResult[] };
  return data.uploads;
}
