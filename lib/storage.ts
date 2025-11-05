import { mkdir, writeFile } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import crypto from "crypto";

export type PersistAssetOptions = {
  id: string;
  buffer: Buffer;
  mimeType: string;
  originalFilename: string;
};

export type StoredAsset = {
  id: string;
  storedFilename: string;
  mimeType: string;
  originalFilename: string;
  publicUrl: string;
  absolutePath: string;
};

const uploadRoot = path.join(process.cwd(), "public", "uploads");

async function ensureUploadRoot() {
  if (!existsSync(uploadRoot)) {
    await mkdir(uploadRoot, { recursive: true });
  }
}

export async function persistAsset({
  id,
  buffer,
  mimeType,
  originalFilename,
}: PersistAssetOptions): Promise<StoredAsset> {
  await ensureUploadRoot();

  const sanitizedBase = originalFilename.replace(/[^a-z0-9\-_\.]+/gi, "-").toLowerCase();
  const ext = getExtensionFromMime(mimeType) ?? (path.extname(sanitizedBase) || ".dat");
  const uniqueSuffix = crypto.randomBytes(4).toString("hex");
  const storedFilename = `${id}-${uniqueSuffix}${ext}`;

  const absolutePath = path.join(uploadRoot, storedFilename);
  await writeFile(absolutePath, buffer);

  return {
    id,
    storedFilename,
    mimeType,
    originalFilename,
    publicUrl: `/uploads/${storedFilename}`,
    absolutePath,
  };
}

export function getExtensionFromMime(mimeType: string): string | null {
  if (mimeType === "image/png") return ".png";
  if (mimeType === "image/jpeg") return ".jpg";
  if (mimeType === "image/webp") return ".webp";
  if (mimeType === "video/webm") return ".webm";
  if (mimeType === "video/mp4") return ".mp4";
  return null;
}
