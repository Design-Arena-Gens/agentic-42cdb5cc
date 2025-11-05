"use client";

import { useCallback, useMemo, useState } from "react";
import { generateImageFromPrompt, type GeneratedImage } from "@/lib/generation/image";
import { generateVideoFromPrompt, type GeneratedVideo } from "@/lib/generation/video";
import { uploadCampaign, UploadCampaignResult } from "@/lib/workflows/upload";
import { SocialPlatformId } from "@/lib/social/platforms";

export type CampaignBlueprint = {
  prompt: string;
  caption: string;
  aspectRatio: string;
  videoAspectRatio: string;
  videoDurationSeconds: number;
  imageVariants: number;
  destinations: SocialPlatformId[];
};

export type AgentStage = "idle" | "generating" | "uploading" | "complete" | "error";

export type AgentAsset =
  | (GeneratedImage & { type: "image"; status: "generating" | "ready" | "failed" })
  | (GeneratedVideo & { type: "video"; status: "generating" | "ready" | "failed" });

export type UploadStatus = UploadCampaignResult & { timestamp: number };

export type AgentState = {
  stage: AgentStage;
  assets: AgentAsset[];
  uploads: UploadStatus[];
  error: string | null;
  progress: number;
};

const initialState: AgentState = {
  stage: "idle",
  assets: [],
  uploads: [],
  error: null,
  progress: 0,
};

export function useAgentOrchestrator() {
  const [state, setState] = useState<AgentState>(initialState);

  const releaseAssetResources = useCallback((asset: AgentAsset) => {
    if (asset.type === "video" && asset.previewUrl) {
      URL.revokeObjectURL(asset.previewUrl);
    }
  }, []);

  const reset = useCallback(
    () =>
      setState((current) => {
        current.assets.forEach(releaseAssetResources);
        return initialState;
      }),
    [releaseAssetResources]
  );

  const runAgent = useCallback(async (blueprint: CampaignBlueprint) => {
    const imageVariantCount = Math.min(Math.max(1, blueprint.imageVariants ?? 1), 4);

    setState((current) => {
      current.assets.forEach(releaseAssetResources);
      return {
        stage: "generating",
        assets: [],
        uploads: [],
        error: null,
        progress: 0.05,
      };
    });

    const generatedAssets: AgentAsset[] = [];

    try {
      for (let index = 0; index < imageVariantCount; index += 1) {
        const imageId = crypto.randomUUID();

        setState((current) => ({
          ...current,
          assets: [
            ...current.assets,
            {
              id: imageId,
              type: "image",
              prompt: blueprint.prompt,
              dataUrl: "",
              file: new File([], "placeholder.png"),
              width: 0,
              height: 0,
              createdAt: Date.now(),
              metadata: {
                aspectRatio: blueprint.aspectRatio,
                paletteSeed: Math.random(),
              },
              status: "generating",
            } as AgentAsset,
          ],
        }));

        const image = await generateImageFromPrompt({
          prompt: blueprint.prompt,
          aspectRatio: blueprint.aspectRatio,
          overlayText: blueprint.caption,
          paletteSeed: Math.random(),
        });

        const asset: AgentAsset = { ...image, id: imageId, type: "image", status: "ready" };
        generatedAssets.push(asset);
        setState((current) => ({
          ...current,
          assets: current.assets.map((item) => (item.id === imageId ? asset : item)),
          progress: 0.2 + (0.3 * (index + 1)) / imageVariantCount,
        }));
      }

      const videoSeed = Math.random();
      const videoId = crypto.randomUUID();
      setState((current) => ({
        ...current,
        assets: [
          ...current.assets,
          {
            id: videoId,
            prompt: blueprint.prompt,
            type: "video",
            status: "generating",
            file: new File([], "placeholder.webm"),
            previewUrl: "",
            width: 0,
            height: 0,
            durationSeconds: blueprint.videoDurationSeconds,
            createdAt: Date.now(),
            metadata: {
              aspectRatio: blueprint.videoAspectRatio,
              paletteSeed: videoSeed,
            },
          } as AgentAsset,
        ],
        progress: 0.5,
      }));

      const video = await generateVideoFromPrompt({
        prompt: blueprint.prompt,
        aspectRatio: blueprint.videoAspectRatio,
        durationSeconds: blueprint.videoDurationSeconds,
        paletteSeed: videoSeed,
      });

      const videoAsset: AgentAsset = { ...video, id: videoId, type: "video", status: "ready" };
      generatedAssets.push(videoAsset);

      setState((current) => ({
        ...current,
        assets: current.assets.map((item) =>
          item.id === videoId ? videoAsset : item
        ),
        stage: "uploading",
        progress: 0.7,
      }));

      const uploadResults = await uploadCampaign({
        prompt: blueprint.prompt,
        caption: blueprint.caption,
        destinations: blueprint.destinations,
        assets: generatedAssets.map((asset) => ({
          id: asset.id,
          type: asset.type,
          file: asset.file,
          prompt: asset.prompt,
          caption: blueprint.caption,
        })),
      });

      const uploads: UploadStatus[] = uploadResults.map((result) => ({
        ...result,
        timestamp: Date.now(),
      }));

      setState((current) => ({
        ...current,
        uploads,
        stage: "complete",
        progress: 1,
      }));
    } catch (error) {
      setState((current) => ({
        ...current,
        stage: "error",
        error: error instanceof Error ? error.message : "Unknown agent failure.",
      }));
    }
  }, [releaseAssetResources]);

  const value = useMemo(
    () => ({
      ...state,
      runAgent,
      reset,
    }),
    [state, runAgent, reset]
  );

  return value;
}
