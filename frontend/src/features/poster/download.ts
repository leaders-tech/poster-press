/*
This file draws a poster into a big PNG picture and downloads it.
Edit this file when the PNG size or the way texts and patterns are drawn changes.
Do not copy this file. Change it when the download feature changes.
*/

import { fontWeight, patternUrl, type Poster } from "./poster";

const WIDTH = 1200;
const HEIGHT = 1600;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

export async function drawPoster(poster: Poster): Promise<HTMLCanvasElement> {
  await document.fonts.ready;
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = poster.bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  if (poster.pattern !== "none") {
    ctx.drawImage(await loadImage(patternUrl(poster.pattern, poster.accent)), 0, 0, WIDTH, HEIGHT);
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const item of poster.texts) {
    const fontPx = (item.size / 100) * WIDTH;
    ctx.font = `${fontWeight(item.font)} ${fontPx}px "${item.font}"`;
    ctx.fillStyle = item.color === "accent" ? poster.accent : poster.fg;
    const lines = item.text.split("\n");
    lines.forEach((line, index) => {
      const y = (item.y / 100) * HEIGHT + (index - (lines.length - 1) / 2) * fontPx * 1.05;
      ctx.fillText(line, (item.x / 100) * WIDTH, y);
    });
  }
  return canvas;
}

export async function downloadPoster(poster: Poster): Promise<void> {
  const canvas = await drawPoster(poster);
  const headline = poster.texts.find((item) => item.role === "headline")?.text ?? "poster";
  const link = document.createElement("a");
  link.download = `${
    headline
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/^-|-$/g, "")
      .toLowerCase() || "poster"
  }.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
