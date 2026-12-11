/*
This file draws a poster into a big PNG picture and downloads it.
Edit this file when the PNG size or the way texts and patterns are drawn changes.
Do not copy this file. Change it when the download feature changes.
*/

import { fontWeight, formatOf, patternUrl, shapeUrl, type Poster } from "./poster";

const WIDTH = 1200;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

async function drawShapes(ctx: CanvasRenderingContext2D, poster: Poster, HEIGHT: number, front: boolean): Promise<void> {
  for (const shape of (poster.shapes ?? []).filter((item) => Boolean(item.front) === front)) {
    const width = (shape.size / 100) * WIDTH;
    const height = ((shape.h ?? shape.size) / 100) * WIDTH;
    const image = await loadImage(shapeUrl(shape.kind, shape.color === "accent" ? poster.accent : poster.fg));
    ctx.drawImage(image, (shape.x / 100) * WIDTH - width / 2, (shape.y / 100) * HEIGHT - height / 2, width, height);
  }
}

export async function drawPoster(poster: Poster): Promise<HTMLCanvasElement> {
  await document.fonts.ready;
  const HEIGHT = Math.round((WIDTH * formatOf(poster).h) / formatOf(poster).w);
  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = poster.bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  if (poster.pattern !== "none") {
    ctx.drawImage(await loadImage(patternUrl(poster.pattern, poster.accent)), 0, 0, WIDTH, HEIGHT);
  }
  await drawShapes(ctx, poster, HEIGHT, false);
  ctx.textBaseline = "middle";
  for (const item of poster.texts) {
    const fontPx = (item.size / 100) * WIDTH;
    ctx.font = `${fontWeight(item.font)} ${fontPx}px "${item.font}"`;
    ctx.fillStyle = item.color === "accent" ? poster.accent : poster.fg;
    const lines = item.text.split("\n");
    // The text block is as wide as its longest line. Left or right lines start at the block's edge.
    const blockWidth = Math.max(...lines.map((line) => ctx.measureText(line).width));
    const align = item.align ?? "center";
    const centerX = (item.x / 100) * WIDTH;
    const x = align === "left" ? centerX - blockWidth / 2 : align === "right" ? centerX + blockWidth / 2 : centerX;
    ctx.textAlign = align;
    lines.forEach((line, index) => {
      const y = (item.y / 100) * HEIGHT + (index - (lines.length - 1) / 2) * fontPx * 1.05;
      ctx.fillText(line, x, y);
    });
  }
  await drawShapes(ctx, poster, HEIGHT, true);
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
