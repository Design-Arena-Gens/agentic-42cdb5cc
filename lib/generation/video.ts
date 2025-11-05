"use client";

export type VideoGenerationOptions = {
  prompt: string;
  durationSeconds: number;
  aspectRatio: string;
  paletteSeed?: number;
};

export type GeneratedVideo = {
  id: string;
  prompt: string;
  file: File;
  previewUrl: string;
  width: number;
  height: number;
  durationSeconds: number;
  createdAt: number;
  metadata: {
    aspectRatio: string;
    paletteSeed: number;
  };
};

export async function generateVideoFromPrompt(
  options: VideoGenerationOptions
): Promise<GeneratedVideo> {
  if (typeof window === "undefined") {
    throw new Error("Video generation must run in the browser.");
  }

  const paletteSeed = options.paletteSeed ?? Math.random();
  const { width, height } = aspectRatioToDimensions(options.aspectRatio);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Unable to get canvas context.");
  }

  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, {
    mimeType: "video/webm;codecs=vp9",
    videoBitsPerSecond: 2_500_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) {
      chunks.push(event.data);
    }
  };

  const frames = Math.max(90, Math.floor(options.durationSeconds * 30));
  let frame = 0;
  let running = true;
  const palette = buildPalette(paletteSeed);

  const animation = () => {
    if (!running) return;
    frame += 1;
    const progress = frame / frames;
    renderFrame(ctx, width, height, palette, progress, options.prompt);
    if (frame < frames && running) {
      requestAnimationFrame(animation);
    }
  };

  await new Promise<void>((resolve) => {
    recorder.onstart = () => resolve();
    recorder.start();
  });

  animation();

  const blob = await new Promise<Blob>((resolve) => {
    recorder.onstop = () => {
      running = false;
      resolve(new Blob(chunks, { type: "video/webm" }));
    };

    setTimeout(() => {
      if (recorder.state !== "inactive") {
        running = false;
        recorder.stop();
      }
    }, options.durationSeconds * 1000);
  });

  const file = new File([blob], `agentic-video-${Date.now()}.webm`, { type: "video/webm" });
  const previewUrl = URL.createObjectURL(blob);

  stream.getTracks().forEach((track) => track.stop());

  return {
    id: crypto.randomUUID(),
    prompt: options.prompt,
    file,
    previewUrl,
    width,
    height,
    durationSeconds: options.durationSeconds,
    createdAt: Date.now(),
    metadata: {
      aspectRatio: options.aspectRatio,
      paletteSeed,
    },
  };
}

function aspectRatioToDimensions(aspectRatio: string): { width: number; height: number } {
  const preset: Record<string, { width: number; height: number }> = {
    "1:1": { width: 1024, height: 1024 },
    "4:5": { width: 1024, height: 1280 },
    "16:9": { width: 1280, height: 720 },
    "9:16": { width: 1080, height: 1920 },
    "2:3": { width: 1080, height: 1620 },
  };

  return preset[aspectRatio] ?? preset["16:9"];
}

function buildPalette(seed: number): string[] {
  const random = mulberry32(seed * 3_333_333);
  const baseHue = Math.floor(random() * 360);
  const saturation = 65 + random() * 18;

  return [
    `hsl(${(baseHue + 12) % 360} ${saturation}% 62%)`,
    `hsl(${(baseHue + 48) % 360} ${saturation + 12}% 50%)`,
    `hsl(${(baseHue + 84) % 360} ${saturation - 8}% 44%)`,
    `hsl(${(baseHue + 126) % 360} ${saturation}% 38%)`,
  ];
}

function renderFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  palette: string[],
  progress: number,
  prompt: string
) {
  ctx.clearRect(0, 0, width, height);

  const gradient = ctx.createLinearGradient(0, height * progress, width, height * (1 - progress));
  palette.forEach((color, index) => {
    const shift = (index / palette.length + progress * 0.4) % 1;
    gradient.addColorStop(shift, color);
  });
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  const rings = 8;
  for (let i = 0; i < rings; i += 1) {
    const radius = (progress + i / rings) * Math.max(width, height);
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(15, 23, 42, ${0.025 + i * 0.012})`;
    ctx.lineWidth = Math.max(1, radius * 0.04);
    ctx.stroke();
  }

  ctx.save();
  ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
  ctx.font = `700 ${Math.round(width * 0.06)}px "Inter", sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(promptToHeadline(prompt), width / 2, height * 0.2);
  ctx.restore();
}

function promptToHeadline(prompt: string): string {
  const words = prompt.split(" ").slice(0, 4);
  if (words.length === 0) return "AI MOTION";
  return words.map((word) => word.toUpperCase()).join(" ");
}

function mulberry32(seed: number) {
  let t = Math.floor(seed);
  return () => {
    t += 0x6d2b79f5;
    let result = Math.imul(t ^ (t >>> 15), 1 | t);
    result ^= result + Math.imul(result ^ (result >>> 7), 61 | result);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}
