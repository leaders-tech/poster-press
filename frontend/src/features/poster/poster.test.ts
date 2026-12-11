/*
This file tests the poster helpers: color swap, themes, templates, surprise, and patterns.
Edit this file when poster helpers in poster.ts change.
Copy a test here when you add another poster helper.
*/

import { describe, expect, it } from "vitest";
import { PATTERNS, SHAPES, changeFormat, shapeSvg, TEMPLATES, THEMES, applyTheme, patternSvg, surprise, swapColors, templatePoster } from "./poster";

describe("poster helpers", () => {
  it("swap gives the text the old background color", () => {
    const poster = templatePoster("concert");
    const swapped = swapColors(poster);
    expect(swapped.fg).toBe(poster.bg);
    expect(swapped.bg).toBe(poster.fg);
    expect(swapColors(swapped)).toEqual(poster);
  });

  it("has exactly three themes and applies their colors", () => {
    expect(THEMES).toHaveLength(3);
    const themed = applyTheme(templatePoster("party"), 1);
    expect([themed.bg, themed.fg, themed.accent]).toEqual([THEMES[1].bg, THEMES[1].fg, THEMES[1].accent]);
  });

  it("gives a fresh copy of a template so edits do not change the original", () => {
    const copy = templatePoster("wanted");
    copy.texts[0].text = "changed";
    expect(TEMPLATES.find((item) => item.id === "wanted")!.poster.texts[0].text).toBe("WANTED");
  });

  it("every template has a headline and a subtitle", () => {
    for (const template of TEMPLATES) {
      expect(template.poster.texts.map((item) => item.role)).toEqual(expect.arrayContaining(["headline", "subtitle"]));
    }
  });

  it("surprise keeps the words and makes valid colors", () => {
    const poster = templatePoster("party");
    for (let i = 0; i < 30; i += 1) {
      const result = surprise(poster);
      expect(result.texts.map((item) => item.text)).toEqual(poster.texts.map((item) => item.text));
      for (const color of [result.bg, result.fg, result.accent]) expect(color).toMatch(/^#[0-9a-f]{6}$/);
      expect(PATTERNS).toContain(result.pattern);
    }
  });

  it("every pattern makes an svg picture", () => {
    for (const pattern of PATTERNS) expect(patternSvg(pattern, "#ff0000")).toContain("<svg");
  });

  it("every shape makes an svg picture", () => {
    for (const kind of SHAPES) expect(shapeSvg(kind, "#ff0000")).toContain("<svg");
  });

  it("shrinks text when the poster becomes wide and grows it back", () => {
    const poster = templatePoster("party");
    const wide = changeFormat(poster, "banner");
    expect(wide.format).toBe("banner");
    expect(wide.texts[0].size).toBeLessThan(poster.texts[0].size);
    expect(changeFormat(wide, "portrait").texts[0].size).toBeCloseTo(poster.texts[0].size, 0);
  });
});
