import { NextResponse } from "next/server";
import { performUploads } from "@/lib/social/connectors";
import { persistAsset } from "@/lib/storage";
import { SocialPlatformId } from "@/lib/social/platforms";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type AssetManifest = {
  id: string;
  type: "image" | "video";
  filename: string;
  prompt: string;
};

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const payloadField = formData.get("payload");

    if (typeof payloadField !== "string") {
      return NextResponse.json({ error: "Missing payload manifest." }, { status: 400 });
    }

    const payload = JSON.parse(payloadField) as {
      prompt: string;
      caption: string;
      destinations: SocialPlatformId[];
      assets: AssetManifest[];
    };

    const storedAssets = [];
    for (const manifest of payload.assets) {
      const fileEntry = formData.get(manifest.id);
      if (!(fileEntry instanceof File)) {
        // Skip invalid entries but keep going so the agent can finish partial work.
        continue;
      }

      const buffer = Buffer.from(await fileEntry.arrayBuffer());
      const stored = await persistAsset({
        id: manifest.id,
        buffer,
        mimeType: fileEntry.type,
        originalFilename: manifest.filename,
      });

      storedAssets.push({
        ...stored,
        type: manifest.type,
        prompt: manifest.prompt,
        caption: payload.caption,
      });
    }

    const uploads = await performUploads({
      prompt: payload.prompt,
      caption: payload.caption,
      destinations: payload.destinations,
      assets: storedAssets,
    });

    return NextResponse.json({ uploads });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown upload error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
