"use client";

export type ImageGenerationOptions = {
  prompt: string;
  aspectRatio: string;
  paletteSeed?: number;
  overlayText?: string;
};

export type GeneratedImage = {
  id: string;
  prompt: string;
  dataUrl: string;
  file: File;
  width: number;
  height: number;
  createdAt: number;
  metadata: {
    aspectRatio: string;
    paletteSeed: number;
    overlayText?: string;
  };
};

export async function generateImageFromPrompt(
  options: ImageGenerationOptions
): Promise<GeneratedImage> {
  if (typeof window === "undefined") {
    throw new Error("Image generation must run in the browser.");
  }

  const paletteSeed = options.paletteSeed ?? Math.random();
  const { width, height } = aspectRatioToDimensions(options.aspectRatio);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Unable to acquire drawing context.");
  }

  const palette = buildPalette(paletteSeed);

  const gradient = ctx.createLinearGradient(0, 0, width, height);
  palette.forEach((color, index) => {
    gradient.addColorStop(index / Math.max(palette.length - 1, 1), color);
  });

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  renderTexturedWaves(ctx, width, height, paletteSeed);
  renderPromptOverlay(ctx, width, height, options.prompt, paletteSeed);

  if (options.overlayText) {
    renderHeadlineOverlay(ctx, width, height, options.overlayText);
  }

  const dataUrl = canvas.toDataURL("image/png");
  const file = dataUrlToFile(dataUrl, `agentic-image-${Date.now()}.png`);

  return {
    id: crypto.randomUUID(),
    prompt: options.prompt,
    dataUrl,
    file,
    width,
    height,
    createdAt: Date.now(),
    metadata: {
      aspectRatio: options.aspectRatio,
      paletteSeed,
      overlayText: options.overlayText,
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

  return preset[aspectRatio] ?? preset["1:1"];
}

function buildPalette(seed: number): string[] {
  const random = mulberry32(seed * 1_000_000);
  const baseHue = Math.floor(random() * 360);
  const saturation = 60 + random() * 20;

  return [
    `hsl(${(baseHue + 2) % 360} ${saturation}% 62%)`,
    `hsl(${(baseHue + 38) % 360} ${saturation + 10}% 54%)`,
    `hsl(${(baseHue + 72) % 360} ${saturation - 5}% 48%)`,
    `hsl(${(baseHue + 128) % 360} ${saturation}% 40%)`,
  ];
}

function renderTexturedWaves(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  seed: number
) {
  const random = mulberry32(seed * 9_999);
  const layers = 14;
  for (let i = 0; i < layers; i += 1) {
    const amplitude = height * (0.02 + random() * 0.04);
    const frequency = 2 + random() * 6;
    const offset = random() * Math.PI * 2;
    const phase = random() * 0.3;

    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    for (let x = 0; x <= width; x += 6) {
      const y =
        height / 2 +
        Math.sin((x / width) * Math.PI * frequency + offset) * amplitude +
        Math.sin((x / width) * Math.PI * (frequency / 2) + offset * 1.2) * amplitude * phase;
      ctx.lineTo(x, y);
    }

    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();

    ctx.fillStyle = `rgba(255, 255, 255, ${0.02 + random() * 0.04})`;
    ctx.fill();
  }
}

function renderPromptOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  prompt: string,
  seed: number
) {
  const random = mulberry32(seed * 12345);
  const phrases = prompt.split(/[,.;:]+/).map((segment) => segment.trim());
  const selected = phrases.slice(0, 3);
  const maxWidth = width * 0.72;
  const fontSize = Math.max(Math.round(width * 0.045), 32);

  ctx.save();
  ctx.font = `600 ${fontSize}px "Inter", "Helvetica Neue", sans-serif`;
  ctx.fillStyle = `rgba(15, 23, 42, ${0.15 + random() * 0.15})`;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";

  const startX = width * (0.14 + random() * 0.08);
  let cursorY = height * (0.2 + random() * 0.1);

  selected.forEach((line, idx) => {
    wrapText(ctx, line.toUpperCase(), startX, cursorY, maxWidth, fontSize * 1.4);
    cursorY += fontSize * (1.4 + random() * 0.25) + idx * 6;
  });

  ctx.restore();
}

function renderHeadlineOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  overlayText: string
) {
  const fontSize = Math.max(Math.round(width * 0.065), 44);

  ctx.save();
  ctx.font = `700 ${fontSize}px "Inter", "Helvetica Neue", sans-serif`;
  ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
  ctx.shadowColor = "rgba(15, 23, 42, 0.15)";
  ctx.shadowBlur = 24;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  wrapText(ctx, overlayText, width / 2, height * 0.78, width * 0.8, fontSize * 1.2, true);
  ctx.restore();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  centered = false
) {
  const words = text.split(" ");
  let line = "";
  let lineY = y;

  words.forEach((word, idx) => {
    const testLine = line.length === 0 ? word : `${line} ${word}`;
    const metrics = ctx.measureText(testLine);

    if (metrics.width > maxWidth && idx > 0) {
      if (centered) {
        ctx.fillText(line, x, lineY);
      } else {
        ctx.fillText(line, x, lineY);
      }
      line = word;
      lineY += lineHeight;
    } else {
      line = testLine;
    }
  });

  if (line.length > 0) {
    ctx.fillText(line, x, lineY);
  }
}

function dataUrlToFile(dataUrl: string, filename: string): File {
  const [header, data] = dataUrl.split(",");
  const mimeMatch = header.match(/data:(.*);base64/);
  const mimeType = mimeMatch?.[1] ?? "application/octet-stream";
  const binary = atob(data);
  const array = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    array[i] = binary.charCodeAt(i);
  }
  return new File([array], filename, { type: mimeType });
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
