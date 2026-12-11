/*
This file keeps the poster data shape, fonts, color themes, patterns, ready templates, and small poster helpers.
Edit this file when you add a font, theme, pattern, or template, or change how swap and surprise work.
Copy a TEMPLATES entry here when you add another ready-made poster.
*/

export type PosterText = {
  id: string;
  role: "headline" | "subtitle" | "extra";
  text: string;
  x: number; // 0..100, percent of poster width
  y: number; // 0..100, percent of poster height
  size: number; // percent of poster width
  font: string;
  color: "fg" | "accent";
  align?: "left" | "center" | "right"; // how lines line up inside the text block
};

export type PosterShape = {
  id: string;
  kind: string;
  x: number; // 0..100, percent of poster width
  y: number; // 0..100, percent of poster height
  size: number; // width, percent of poster width
  h?: number; // height, percent of poster width (missing = same as width)
  color: "fg" | "accent";
  front?: boolean; // true = drawn over the texts, false = behind them
};

export type Poster = {
  bg: string;
  fg: string;
  accent: string;
  pattern: string;
  texts: PosterText[];
  shapes?: PosterShape[];
  format?: string;
};

export type Template = { id: string; name: string; poster: Poster };

export const FONTS: { family: string; weight: number }[] = [
  { family: "Anton", weight: 400 },
  { family: "Bebas Neue", weight: 400 },
  { family: "Bungee", weight: 400 },
  { family: "Monoton", weight: 400 },
  { family: "Rye", weight: 400 },
  { family: "Playfair Display", weight: 900 },
  { family: "Pacifico", weight: 400 },
  { family: "Permanent Marker", weight: 400 },
  { family: "Space Mono", weight: 700 },
  { family: "Inter", weight: 800 },
  { family: "Bangers", weight: 400 },
  { family: "Lobster", weight: 400 },
  { family: "Abril Fatface", weight: 400 },
  { family: "Press Start 2P", weight: 400 },
  { family: "Shrikhand", weight: 400 },
  { family: "Righteous", weight: 400 },
  { family: "Orbitron", weight: 900 },
  { family: "Caveat", weight: 700 },
];

export function fontWeight(family: string): number {
  return FONTS.find((font) => font.family === family)?.weight ?? 400;
}

export const THEMES: { name: string; bg: string; fg: string; accent: string }[] = [
  { name: "Sunset", bg: "#ff5a36", fg: "#1a0b2e", accent: "#ffd23f" },
  { name: "Ocean", bg: "#0b2545", fg: "#f2f7ff", accent: "#3ee0cf" },
  { name: "Neon", bg: "#0d0d0d", fg: "#39ff14", accent: "#ff2bd6" },
];

/* Extra color sets. The three THEMES above are the main ones from the task card. */
export const PALETTES: { bg: string; fg: string; accent: string }[] = [
  { bg: "#fefae0", fg: "#283618", accent: "#bc6c25" },
  { bg: "#14213d", fg: "#fca311", accent: "#e5e5e5" },
  { bg: "#ffbe0b", fg: "#3a0ca3", accent: "#ff006e" },
  { bg: "#e63946", fg: "#f1faee", accent: "#1d3557" },
  { bg: "#2d00f7", fg: "#f2f2f2", accent: "#ff9e00" },
  { bg: "#cdb4db", fg: "#22223b", accent: "#ff006e" },
  { bg: "#006d77", fg: "#edf6f9", accent: "#ffddd2" },
  { bg: "#000000", fg: "#ffffff", accent: "#ff3c00" },
  { bg: "#f72585", fg: "#fff3b0", accent: "#4cc9f0" },
  { bg: "#606c38", fg: "#fefae0", accent: "#dda15e" },
  { bg: "#ffffff", fg: "#111111", accent: "#0057ff" },
  { bg: "#3c096c", fg: "#ff9e00", accent: "#9d4edd" },
];

export const PATTERNS = ["none", "dots", "stripes", "grid", "sun", "burst", "waves", "frame", "checker", "zigzag", "confetti", "halftone", "rings", "glow"];

export const SHAPES = ["circle", "ring", "square", "triangle", "star", "heart", "bolt", "arrow", "badge"];

let nextId = 0;
export function newTextId(): string {
  nextId += 1;
  return `t${Date.now().toString(36)}${nextId}`;
}

function t(role: PosterText["role"], text: string, y: number, size: number, font: string, color: PosterText["color"] = "fg"): PosterText {
  return { id: `${role}-${y}`, role, text, x: 50, y, size, font, color };
}

export const TEMPLATES: Template[] = [
  {
    id: "party",
    name: "Party",
    poster: {
      bg: "#0d0d0d",
      fg: "#39ff14",
      accent: "#ff2bd6",
      pattern: "burst",
      texts: [
        t("headline", "BLOCK\nPARTY", 40, 17, "Bungee"),
        t("subtitle", "Friday · 9 pm · Main hall", 66, 4.5, "Inter", "accent"),
        t("extra", "free snacks!", 84, 7, "Permanent Marker"),
      ],
    },
  },
  {
    id: "concert",
    name: "Concert",
    poster: {
      bg: "#ffd23f",
      fg: "#111111",
      accent: "#e63946",
      pattern: "stripes",
      texts: [t("headline", "THE LOUD\nONES", 38, 21, "Anton"), t("subtitle", "LIVE IN THE SCHOOL GYM", 70, 7, "Bebas Neue", "accent")],
    },
  },
  {
    id: "wanted",
    name: "Wanted",
    poster: {
      bg: "#f3e3c3",
      fg: "#3b2414",
      accent: "#a4161a",
      pattern: "frame",
      texts: [
        t("headline", "WANTED", 20, 18, "Rye"),
        t("subtitle", "The cat who stole my lunch", 50, 5.5, "Playfair Display"),
        t("extra", "REWARD: 1 COOKIE", 80, 7, "Rye", "accent"),
      ],
    },
  },
  {
    id: "match",
    name: "Match",
    poster: {
      bg: "#1d3557",
      fg: "#f1faee",
      accent: "#e63946",
      pattern: "grid",
      texts: [t("headline", "FINAL\nMATCH", 40, 27, "Bebas Neue"), t("subtitle", "Red vs Blue · Saturday 3 pm", 75, 4.6, "Inter", "accent")],
    },
  },
  {
    id: "birthday",
    name: "Birthday",
    poster: {
      bg: "#ffafcc",
      fg: "#5a189a",
      accent: "#ff006e",
      pattern: "dots",
      texts: [t("headline", "Happy\nBirthday!", 40, 14, "Pacifico"), t("subtitle", "Sam turns 16", 72, 8, "Permanent Marker", "accent")],
    },
  },
  {
    id: "movie",
    name: "Movie night",
    poster: {
      bg: "#10002b",
      fg: "#ffd166",
      accent: "#ef476f",
      pattern: "sun",
      texts: [t("headline", "Movie\nNight", 36, 18, "Playfair Display"), t("subtitle", "POPCORN INCLUDED", 72, 4.8, "Space Mono", "accent")],
    },
  },
  {
    id: "science",
    name: "Science fair",
    poster: {
      bg: "#e9f5db",
      fg: "#1b4332",
      accent: "#ff7b00",
      pattern: "waves",
      texts: [t("headline", "SCIENCE\nFAIR", 38, 14, "Space Mono"), t("subtitle", "Room 204 · Thursday", 66, 5, "Inter", "accent")],
    },
  },
  {
    id: "disco",
    name: "Disco",
    poster: {
      bg: "#2b2d42",
      fg: "#ffcf56",
      accent: "#ef8354",
      pattern: "sun",
      texts: [t("headline", "DISCO", 42, 21, "Monoton"), t("subtitle", "Roller skates welcome", 70, 6.5, "Pacifico", "accent")],
    },
  },
];

export function clonePoster(poster: Poster): Poster {
  return { ...poster, texts: poster.texts.map((text) => ({ ...text })) };
}

export function templatePoster(id: string): Poster {
  const template = TEMPLATES.find((item) => item.id === id) ?? TEMPLATES[0];
  return clonePoster(template.poster);
}

/* The card rule: after a swap the text takes the old background color, and the background takes the old text color. */
export function swapColors(poster: Poster): Poster {
  return { ...poster, bg: poster.fg, fg: poster.bg };
}

export function applyTheme(poster: Poster, themeIndex: number): Poster {
  const theme = THEMES[themeIndex];
  return { ...poster, bg: theme.bg, fg: theme.fg, accent: theme.accent };
}

function hslToHex(h: number, s: number, l: number): string {
  s /= 100;
  l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return `#${[f(0), f(8), f(4)]
    .map((v) =>
      Math.round(v * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

function pick<T>(items: T[], random: () => number): T {
  return items[Math.floor(random() * items.length)];
}

/* Make a random but readable poster style. Keeps the words, changes colors, fonts, pattern, and layout. */
export function surprise(poster: Poster, random: () => number = Math.random): Poster {
  const hue = Math.floor(random() * 360);
  const darkBg = random() < 0.5;
  const bg = hslToHex(hue, 60 + random() * 35, darkBg ? 8 + random() * 12 : 70 + random() * 20);
  const fg = hslToHex((hue + 150 + random() * 60) % 360, 85, darkBg ? 70 : 18);
  const accent = hslToHex((hue + 90 + random() * 180) % 360, 95, darkBg ? 60 : 40);
  const headlineFont = pick(FONTS.slice(0, 7), random);
  const bodyFont = pick(["Inter", "Space Mono", "Bebas Neue", "Permanent Marker"], random);
  const layout = pick(
    [
      { headline: 38, subtitle: 68, extra: 85, align: 50 },
      { headline: 22, subtitle: 48, extra: 85, align: 50 },
      { headline: 62, subtitle: 85, extra: 15, align: 50 },
    ],
    random,
  );
  return {
    ...poster,
    bg,
    fg,
    accent,
    pattern: pick(PATTERNS, random),
    texts: poster.texts.map((text, index) => {
      if (text.role === "headline") {
        return { ...text, font: headlineFont.family, x: layout.align, y: layout.headline, color: "fg" };
      }
      if (text.role === "subtitle") {
        return { ...text, font: bodyFont, x: layout.align, y: layout.subtitle, color: "accent" };
      }
      return {
        ...text,
        font: pick([bodyFont, headlineFont.family], random),
        y: Math.min(95, layout.extra + (index - 2) * 6),
        color: random() < 0.5 ? "fg" : "accent",
      };
    }),
  };
}

/* The background pattern as an SVG picture. Used both on screen and when drawing the PNG download. */
export function patternSvg(pattern: string, color: string): string {
  const parts: string[] = [];
  if (pattern === "dots") {
    for (let x = 10; x < 300; x += 20) for (let y = 10; y < 400; y += 20) parts.push(`<circle cx="${x}" cy="${y}" r="2.5"/>`);
  } else if (pattern === "stripes") {
    for (let i = -400; i < 300; i += 28) parts.push(`<path d="M${i} 400 L${i + 400} 0" stroke="${color}" stroke-width="9"/>`);
  } else if (pattern === "grid") {
    for (let x = 0; x <= 300; x += 25) parts.push(`<path d="M${x} 0 V400" stroke="${color}" stroke-width="1.5"/>`);
    for (let y = 0; y <= 400; y += 25) parts.push(`<path d="M0 ${y} H300" stroke="${color}" stroke-width="1.5"/>`);
  } else if (pattern === "sun") {
    parts.push(`<circle cx="150" cy="150" r="118"/>`);
  } else if (pattern === "burst") {
    for (let i = 0; i < 24; i += 1) {
      const a1 = (i / 24) * Math.PI * 2;
      const a2 = ((i + 0.5) / 24) * Math.PI * 2;
      parts.push(`<path d="M150 170 L${150 + Math.cos(a1) * 400} ${170 + Math.sin(a1) * 400} L${150 + Math.cos(a2) * 400} ${170 + Math.sin(a2) * 400} Z"/>`);
    }
  } else if (pattern === "waves") {
    for (let y = 20; y < 420; y += 30)
      parts.push(`<path d="M-10 ${y} Q 27 ${y - 14} 65 ${y} T 140 ${y} T 215 ${y} T 290 ${y} T 365 ${y}" fill="none" stroke="${color}" stroke-width="4"/>`);
  } else if (pattern === "frame") {
    parts.push(`<rect x="10" y="10" width="280" height="380" fill="none" stroke="${color}" stroke-width="5"/>`);
    parts.push(`<rect x="20" y="20" width="260" height="360" fill="none" stroke="${color}" stroke-width="1.5"/>`);
  } else if (pattern === "checker") {
    for (let x = 0; x < 300; x += 25) for (let y = 0; y < 400; y += 25) if ((x + y) % 50 === 0) parts.push(`<rect x="${x}" y="${y}" width="25" height="25"/>`);
  } else if (pattern === "zigzag") {
    for (let y = 15; y < 420; y += 32) {
      let d = `M-15 ${y}`;
      for (let x = 0; x <= 330; x += 30) d += ` L${x} ${y - 12} L${x + 15} ${y}`;
      parts.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="5"/>`);
    }
  } else if (pattern === "confetti") {
    let seed = 7;
    const rand = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    for (let i = 0; i < 90; i += 1) {
      const x = Math.round(rand() * 300);
      const y = Math.round(rand() * 400);
      parts.push(`<rect x="${x}" y="${y}" width="10" height="4" rx="2" transform="rotate(${Math.round(rand() * 180)} ${x} ${y})"/>`);
    }
  } else if (pattern === "halftone") {
    for (let x = 8; x < 300; x += 16) for (let y = 8; y < 400; y += 16) parts.push(`<circle cx="${x}" cy="${y}" r="${(0.5 + (y / 400) * 7).toFixed(1)}"/>`);
  } else if (pattern === "rings") {
    for (let r = 20; r < 330; r += 24) parts.push(`<circle cx="150" cy="200" r="${r}" fill="none" stroke="${color}" stroke-width="6"/>`);
  } else if (pattern === "glow") {
    parts.push(
      `<defs><radialGradient id="g"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs><ellipse cx="150" cy="190" rx="230" ry="260" fill="url(#g)"/>`,
    );
  }
  const opacity = pattern === "frame" ? 1 : pattern === "glow" ? 0.7 : 0.28;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" preserveAspectRatio="none"><g fill="${color}" opacity="${opacity}">${parts.join("")}</g></svg>`;
}

export function patternUrl(pattern: string, color: string): string {
  return `data:image/svg+xml,${encodeURIComponent(patternSvg(pattern, color))}`;
}

function starPoints(points: number, outer: number, inner: number): string {
  const list: string[] = [];
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    list.push(`${(50 + Math.cos(angle) * radius).toFixed(1)},${(50 + Math.sin(angle) * radius).toFixed(1)}`);
  }
  return list.join(" ");
}

/* One shape as a square SVG picture. Used on screen, on buttons, and in the PNG download. */
export function shapeSvg(kind: string, color: string): string {
  const shapes: Record<string, string> = {
    circle: `<circle cx="50" cy="50" r="48"/>`,
    ring: `<path fill-rule="evenodd" d="M2 50 A48 48 0 1 0 98 50 A48 48 0 1 0 2 50 Z M16 50 A34 34 0 1 0 84 50 A34 34 0 1 0 16 50 Z"/>`,
    square: `<rect x="4" y="4" width="92" height="92" rx="6"/>`,
    triangle: `<path d="M50 4 L96 92 L4 92 Z"/>`,
    star: `<polygon points="${starPoints(5, 49, 20)}"/>`,
    heart: `<path d="M50 92 C 10 62 0 36 18 18 C 33 5 47 13 50 26 C 53 13 67 5 82 18 C 100 36 90 62 50 92 Z"/>`,
    bolt: `<path d="M60 2 L16 56 H46 L36 98 L84 40 H54 Z"/>`,
    arrow: `<path d="M4 38 H58 V12 L96 50 L58 88 V62 H4 Z"/>`,
    badge: `<polygon points="${starPoints(16, 49, 40)}"/>`,
  };
  // preserveAspectRatio="none" lets a shape stretch: a circle becomes an oval, an arrow gets longer.
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 100 100" preserveAspectRatio="none"><g fill="${color}">${shapes[kind] ?? shapes.circle}</g></svg>`;
}

export function shapeUrl(kind: string, color: string): string {
  return `data:image/svg+xml,${encodeURIComponent(shapeSvg(kind, color))}`;
}

/* Poster sizes. w and h are the sides ratio, like 3:4. */
export const FORMATS: Record<string, { name: string; w: number; h: number }> = {
  portrait: { name: "Poster", w: 3, h: 4 },
  story: { name: "Story", w: 9, h: 16 },
  square: { name: "Square", w: 1, h: 1 },
  landscape: { name: "Wide", w: 4, h: 3 },
  banner: { name: "Banner", w: 16, h: 9 },
};

export function formatOf(poster: Poster): { name: string; w: number; h: number } {
  return FORMATS[poster.format ?? "portrait"] ?? FORMATS.portrait;
}

/* How big text should be on this size, compared to the normal 3:4 poster. Text is measured in % of width. */
function textScale(format: string): number {
  const { w, h } = FORMATS[format] ?? FORMATS.portrait;
  return Math.min(1, h / w / (4 / 3));
}

/* Change the poster size and shrink or grow texts and shapes so they still fit. */
export function changeFormat(poster: Poster, format: string): Poster {
  const ratio = textScale(format) / textScale(poster.format ?? "portrait");
  const round = (value: number) => Math.round(Math.min(100, value * ratio) * 10) / 10;
  return {
    ...poster,
    format,
    texts: poster.texts.map((item) => ({ ...item, size: round(item.size) })),
    shapes: (poster.shapes ?? []).map((item) => ({ ...item, size: round(item.size), h: round(item.h ?? item.size) })),
  };
}
