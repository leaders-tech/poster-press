/*
This file is the poster editor: templates, sizes, themes, palettes, color swap, surprise, patterns, texts, shapes,
the panel for the selected item, saving, and downloading.
Edit this file when editor controls or the save flow change.
Do not copy this file whole. Copy one panel section when you add another editor control.
*/

import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { PosterCanvas, type ItemChange } from "../features/poster/PosterCanvas";
import { downloadPoster } from "../features/poster/download";
import {
  FONTS,
  FORMATS,
  PALETTES,
  PATTERNS,
  SHAPES,
  TEMPLATES,
  THEMES,
  applyTheme,
  changeFormat,
  clonePoster,
  fontWeight,
  formatOf,
  newTextId,
  patternUrl,
  shapeUrl,
  surprise,
  swapColors,
  templatePoster,
  type Poster,
  type PosterShape,
  type PosterText,
} from "../features/poster/poster";
import { postJson } from "../shared/api";

function startPoster(search: URLSearchParams, state: unknown): Poster {
  const fromState = (state as { poster?: Poster } | null)?.poster;
  if (fromState) return { ...clonePoster(fromState), shapes: (fromState.shapes ?? []).map((shape) => ({ ...shape })) };
  if (search.get("surprise")) return surprise(templatePoster(TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)].id));
  return templatePoster(search.get("template") ?? TEMPLATES[0].id);
}

/* Half of an item's width and height, in % of the poster. Used to put an item right against an edge. */
function measureItem(id: string): { halfW: number; halfH: number } {
  const posterBox = document.querySelector('[data-testid="poster"]');
  const itemBox = posterBox?.querySelector(`[data-item="${id}"]`);
  if (!posterBox || !itemBox) return { halfW: 0, halfH: 0 };
  const outer = posterBox.getBoundingClientRect();
  const inner = itemBox.getBoundingClientRect();
  if (!outer.width || !outer.height) return { halfW: 0, halfH: 0 };
  return { halfW: (inner.width / 2 / outer.width) * 100, halfH: (inner.height / 2 / outer.height) * 100 };
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-white/10 py-4 last:border-0">
      <h3 className="mb-3 text-xs font-bold tracking-[0.2em] text-white/50 uppercase">{title}</h3>
      {children}
    </section>
  );
}

const COLOR_NAMES = { bg: "Background", fg: "Main color", accent: "Second color" } as const;

const PLACES: { key: string; label: string }[] = [
  { key: "left", label: "⇤ Left edge" },
  { key: "centerX", label: "↔ Center" },
  { key: "right", label: "Right edge ⇥" },
  { key: "top", label: "⤒ Top edge" },
  { key: "middle", label: "↕ Middle" },
  { key: "bottom", label: "Bottom edge ⤓" },
];

function AlignIcon({ align }: { align: "left" | "center" | "right" }) {
  const lines = [20, 12, 16];
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
      {lines.map((length, index) => {
        const start = align === "left" ? 2 : align === "right" ? 22 - length : 12 - length / 2;
        return <path key={index} d={`M${start} ${6 + index * 6} h${length}`} />;
      })}
    </svg>
  );
}

export function EditorPage() {
  const [search] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [poster, setPoster] = useState<Poster>(() => startPoster(search, location.state));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const shapes = poster.shapes ?? [];
  const selectedText = poster.texts.find((item) => item.id === selectedId) ?? null;
  const selectedShape = shapes.find((item) => item.id === selectedId) ?? null;
  const selected = selectedText ?? selectedShape;

  const updateText = (id: string, changes: Partial<PosterText>) => {
    setError("");
    setPoster((current) => ({ ...current, texts: current.texts.map((item) => (item.id === id ? { ...item, ...changes } : item)) }));
  };

  const updateShape = (id: string, changes: Partial<PosterShape>) => {
    setPoster((current) => ({ ...current, shapes: (current.shapes ?? []).map((item) => (item.id === id ? { ...item, ...changes } : item)) }));
  };

  /* Move or resize a text or a shape. Texts have no height, so h only changes shapes. */
  const updateItem = (id: string, change: ItemChange) => {
    // Keep only the values that are really set, so a missing x does not wipe the old x.
    const set = Object.fromEntries(Object.entries(change).filter(([, value]) => value !== undefined)) as ItemChange;
    setPoster((current) => ({
      ...current,
      texts: current.texts.map((item) => (item.id === id ? { ...item, x: change.x ?? item.x, y: change.y ?? item.y, size: change.size ?? item.size } : item)),
      shapes: (current.shapes ?? []).map((item) => (item.id === id ? { ...item, ...set } : item)),
    }));
  };

  // Headline and subtitle are required by the task, so only extra texts and shapes can be deleted.
  const canDelete = (id: string) => shapes.some((item) => item.id === id) || poster.texts.some((item) => item.id === id && item.role === "extra");

  const deleteItem = (id: string) => {
    if (!canDelete(id)) return;
    setPoster((current) => ({
      ...current,
      texts: current.texts.filter((item) => item.id !== id),
      shapes: (current.shapes ?? []).filter((item) => item.id !== id),
    }));
    setSelectedId(null);
  };

  const duplicateItem = (id: string) => {
    const newId = newTextId();
    setPoster((current) => {
      const text = current.texts.find((item) => item.id === id);
      const shape = (current.shapes ?? []).find((item) => item.id === id);
      if (text && current.texts.length < 20) {
        return { ...current, texts: [...current.texts, { ...text, id: newId, role: "extra", x: Math.min(100, text.x + 4), y: Math.min(100, text.y + 4) }] };
      }
      if (shape && (current.shapes ?? []).length < 20) {
        return { ...current, shapes: [...(current.shapes ?? []), { ...shape, id: newId, x: Math.min(100, shape.x + 4), y: Math.min(100, shape.y + 4) }] };
      }
      return current;
    });
    setSelectedId(newId);
  };

  const placeItem = (where: string) => {
    if (!selected) return;
    const { halfW, halfH } = measureItem(selected.id);
    const spots: Record<string, ItemChange> = {
      left: { x: halfW },
      centerX: { x: 50 },
      right: { x: 100 - halfW },
      top: { y: halfH },
      middle: { y: 50 },
      bottom: { y: 100 - halfH },
      center: { x: 50, y: 50 },
    };
    const spot = spots[where];
    updateItem(selected.id, {
      x: spot.x === undefined ? undefined : Math.round(spot.x * 100) / 100,
      y: spot.y === undefined ? undefined : Math.round(spot.y * 100) / 100,
    });
  };

  // Keyboard: Delete removes, arrows nudge (Shift = bigger steps), Escape unselects. Ignored while typing.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!selectedId || (event.target as HTMLElement).closest("input, textarea, select")) return;
      const steps: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (event.key === "Delete" || event.key === "Backspace") {
        event.preventDefault();
        deleteItem(selectedId);
      } else if (event.key === "Escape") {
        setSelectedId(null);
      } else if (steps[event.key]) {
        event.preventDefault();
        const item = poster.texts.find((text) => text.id === selectedId) ?? shapes.find((shape) => shape.id === selectedId);
        if (!item) return;
        const step = event.shiftKey ? 5 : 0.5;
        const [dx, dy] = steps[event.key];
        const fit = (value: number) => Math.round(Math.min(100, Math.max(0, value)) * 100) / 100;
        updateItem(selectedId, { x: fit(item.x + dx * step), y: fit(item.y + dy * step) });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const addText = () => {
    const item: PosterText = { id: newTextId(), role: "extra", text: "New text", x: 50, y: 50, size: 7, font: "Permanent Marker", color: "accent" };
    setPoster((current) => ({ ...current, texts: [...current.texts, item] }));
    setSelectedId(item.id);
  };

  const addShape = (kind: string) => {
    const item: PosterShape = { id: newTextId(), kind, x: 50, y: 50, size: 25, h: 25, color: "accent" };
    setPoster((current) => ({ ...current, shapes: [...(current.shapes ?? []), item] }));
    setSelectedId(item.id);
  };

  const save = async () => {
    const headline = poster.texts.find((item) => item.role === "headline");
    if (!headline?.text.trim()) {
      setError("Write a headline first.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const { id } = await postJson<{ id: string }>("/posters/save", { poster: { ...poster, shapes } });
      navigate(`/p/${id}`, { state: { justSaved: true } });
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save. Try again.");
      setSaving(false);
    }
  };

  const label = (item: PosterText) => (item.role === "headline" ? "Headline" : item.role === "subtitle" ? "Subtitle" : "Extra text");

  const colorButtons = (current: "fg" | "accent", onPick: (color: "fg" | "accent") => void) => (
    <div className="grid grid-cols-2 gap-2">
      {(["fg", "accent"] as const).map((key) => (
        <button key={key} type="button" className={`chip justify-center ${current === key ? "chip-on" : ""}`} onClick={() => onPick(key)}>
          <span className="h-4 w-4 rounded-full border border-white/30" style={{ background: poster[key] }} />
          {COLOR_NAMES[key]}
        </button>
      ))}
    </div>
  );

  const slider = (name: string, value: number, min: number, max: number, onPick: (value: number) => void) => (
    <label className="flex items-center gap-3 text-sm text-white/70">
      <span className="w-14 shrink-0">{name}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={0.5}
        value={value}
        aria-label={name}
        onChange={(event) => onPick(Number(event.target.value))}
        className="flex-1 accent-fuchsia-400"
      />
      <span className="w-10 text-right font-mono text-xs text-white/50">{Math.round(value)}</span>
    </label>
  );

  const inspector = selected ? (
    <div className="sticky top-3 z-30 -mx-2 mb-2 rounded-2xl border border-fuchsia-400/40 bg-[#1a1724]/95 p-4 shadow-2xl shadow-black/60 backdrop-blur">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-white">
          Selected: <span className="text-fuchsia-300 capitalize">{selectedText ? label(selectedText) : `${selectedShape!.kind} shape`}</span>
        </h3>
        <div className="flex gap-1.5">
          <button type="button" className="chip !px-2.5 !py-1 text-xs" onClick={() => duplicateItem(selected.id)}>
            Duplicate
          </button>
          {canDelete(selected.id) ? (
            <button type="button" className="chip !px-2.5 !py-1 text-xs text-rose-200" onClick={() => deleteItem(selected.id)}>
              Delete
            </button>
          ) : null}
          <button type="button" aria-label="Close panel" className="chip !px-2.5 !py-1 text-xs" onClick={() => setSelectedId(null)}>
            ✕
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {selectedText ? (
          <>
            <div className="flex gap-2">
              {(["left", "center", "right"] as const).map((align) => (
                <button
                  key={align}
                  type="button"
                  aria-label={`Align ${align}`}
                  title={`Line up the lines on the ${align}`}
                  className={`chip flex-1 justify-center ${(selectedText.align ?? "center") === align ? "chip-on" : ""}`}
                  onClick={() => updateText(selectedText.id, { align })}
                >
                  <AlignIcon align={align} />
                  <span className="text-xs capitalize">{align}</span>
                </button>
              ))}
            </div>
            <select
              aria-label="Font"
              value={selectedText.font}
              onChange={(event) => updateText(selectedText.id, { font: event.target.value })}
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-white"
              style={{ fontFamily: `"${selectedText.font}"`, fontWeight: fontWeight(selectedText.font) }}
            >
              {FONTS.map((font) => (
                <option key={font.family} value={font.family} style={{ fontFamily: `"${font.family}"` }}>
                  {font.family}
                </option>
              ))}
            </select>
            {slider("Size", selectedText.size, 2, 40, (size) => updateText(selectedText.id, { size }))}
            {colorButtons(selectedText.color, (color) => updateText(selectedText.id, { color }))}
          </>
        ) : null}

        {selectedShape ? (
          <>
            <div className="grid grid-cols-5 gap-1.5">
              {SHAPES.map((kind) => (
                <button
                  key={kind}
                  type="button"
                  aria-label={`Change to ${kind}`}
                  className={`chip aspect-square justify-center !p-1.5 ${selectedShape.kind === kind ? "chip-on" : ""}`}
                  onClick={() => updateShape(selectedShape.id, { kind })}
                >
                  <img alt="" src={shapeUrl(kind, "#ffffff")} className="h-full w-full" />
                </button>
              ))}
            </div>
            {slider("Width", selectedShape.size, 2, 100, (size) => updateShape(selectedShape.id, { size }))}
            {slider("Height", selectedShape.h ?? selectedShape.size, 2, 200, (h) => updateShape(selectedShape.id, { h }))}
            {colorButtons(selectedShape.color, (color) => updateShape(selectedShape.id, { color }))}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className={`chip justify-center text-xs ${selectedShape.front ? "chip-on" : ""}`}
                onClick={() => updateShape(selectedShape.id, { front: true })}
              >
                ⬆ In front of text
              </button>
              <button
                type="button"
                className={`chip justify-center text-xs ${!selectedShape.front ? "chip-on" : ""}`}
                onClick={() => updateShape(selectedShape.id, { front: false })}
              >
                ⬇ Behind text
              </button>
            </div>
          </>
        ) : null}

        <div>
          <p className="mb-1.5 text-xs font-semibold text-white/50">Position</p>
          <div className="grid grid-cols-3 gap-1.5">
            {PLACES.map((place) => (
              <button key={place.key} type="button" className="chip justify-center !px-1 !py-1.5 text-xs" onClick={() => placeItem(place.key)}>
                {place.label}
              </button>
            ))}
          </div>
          <button type="button" className="chip mt-1.5 w-full justify-center !py-1.5 text-xs" onClick={() => placeItem("center")}>
            ✛ Exact center of the poster
          </button>
        </div>
        <p className="text-xs text-white/40">Drag the round handles to resize. Arrows move it, Delete removes it.</p>
      </div>
    </div>
  ) : null;

  const sameColors = (colors: { bg: string; fg: string; accent: string }) =>
    colors.bg === poster.bg && colors.fg === poster.fg && colors.accent === poster.accent;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="lg:sticky lg:top-6 lg:self-start">
        <div className={`mx-auto ${formatOf(poster).w > formatOf(poster).h ? "max-w-[760px]" : "max-w-[560px]"} pt-10`}>
          <PosterCanvas
            poster={poster}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onChange={updateItem}
            onDelete={deleteItem}
            canDelete={canDelete}
            className="rounded-2xl shadow-2xl shadow-black/70"
            testId="poster"
          />
          <p className="mt-3 text-center text-sm text-white/50">
            Click a text or shape to select it. Drag to move. It sticks to the edges and the center (hold Alt to move freely).
          </p>
        </div>
      </div>

      <aside className="rounded-3xl border border-white/10 bg-white/[0.04] px-5 pt-3 pb-2">
        {inspector}

        <Section title="Templates">
          <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
            {TEMPLATES.map((template) => (
              <button
                key={template.id}
                type="button"
                title={template.name}
                aria-label={`Template ${template.name}`}
                className="w-16 shrink-0 rounded-md ring-white/60 transition hover:ring-2"
                onClick={() => {
                  setPoster(changeFormat(templatePoster(template.id), poster.format ?? "portrait"));
                  setSelectedId(null);
                }}
              >
                <PosterCanvas poster={template.poster} className="overflow-hidden rounded-md" />
              </button>
            ))}
          </div>
        </Section>

        <Section title="Poster size">
          <div className="grid grid-cols-5 gap-2">
            {Object.entries(FORMATS).map(([key, format]) => (
              <button
                key={key}
                type="button"
                aria-label={`Size ${format.name}`}
                className={`chip flex-col justify-end !gap-1.5 !px-1 py-2 text-xs ${(poster.format ?? "portrait") === key ? "chip-on" : ""}`}
                onClick={() => setPoster((current) => changeFormat(current, key))}
              >
                <span
                  className="rounded-sm border-2 border-current"
                  style={{ width: `${(format.w / Math.max(format.w, format.h)) * 30}px`, height: `${(format.h / Math.max(format.w, format.h)) * 30}px` }}
                />
                {format.name}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Colors">
          <div className="grid grid-cols-3 gap-2">
            {THEMES.map((theme, index) => (
              <button
                key={theme.name}
                type="button"
                className={`chip flex-col justify-center !gap-1.5 py-2.5 ${sameColors(theme) ? "chip-on" : ""}`}
                onClick={() => setPoster((current) => applyTheme(current, index))}
              >
                <span className="flex gap-1">
                  {[theme.bg, theme.fg, theme.accent].map((color) => (
                    <span key={color} className="h-4 w-4 rounded-full border border-white/20" style={{ background: color }} />
                  ))}
                </span>
                <span className="font-semibold">{theme.name}</span>
              </button>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button type="button" className="chip justify-center font-semibold" onClick={() => setPoster(swapColors)}>
              ⇄ Swap colors
            </button>
            <button type="button" className="chip justify-center font-semibold" onClick={() => setPoster((current) => surprise(current))}>
              ✨ Surprise me
            </button>
          </div>
          <p className="mt-4 mb-2 text-xs font-semibold text-white/50">More palettes</p>
          <div className="grid grid-cols-4 gap-2">
            {PALETTES.map((palette, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Palette ${index + 1}`}
                className={`flex h-12 items-center justify-center gap-2 rounded-xl border-2 transition hover:-translate-y-0.5 hover:border-white/70 ${
                  sameColors(palette) ? "border-fuchsia-400" : "border-white/10"
                }`}
                style={{ background: palette.bg }}
                onClick={() => setPoster((current) => ({ ...current, ...palette }))}
              >
                <span className="font-[Anton] text-xl leading-none" style={{ color: palette.fg }}>
                  Aa
                </span>
                <span className="h-3.5 w-3.5 rounded-full" style={{ background: palette.accent }} />
              </button>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-sm text-white/70">
            {(["bg", "fg", "accent"] as const).map((key) => (
              <label key={key} className="flex items-center gap-2">
                <input
                  type="color"
                  value={poster[key]}
                  aria-label={COLOR_NAMES[key]}
                  onChange={(event) => setPoster((current) => ({ ...current, [key]: event.target.value }))}
                  className="h-7 w-7 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                {COLOR_NAMES[key]}
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-white/40">Main color is for most text. Second color is for highlights, patterns, and shapes.</p>
        </Section>

        <Section title="Background pattern">
          <div className="grid grid-cols-4 gap-2">
            {PATTERNS.map((pattern) => (
              <button
                key={pattern}
                type="button"
                className={`chip flex-col justify-center !gap-1 !p-1.5 text-xs capitalize ${poster.pattern === pattern ? "chip-on" : ""}`}
                onClick={() => setPoster((current) => ({ ...current, pattern }))}
              >
                <span className="h-8 w-full overflow-hidden rounded" style={{ background: poster.bg }}>
                  {pattern !== "none" ? <img alt="" className="h-full w-full object-cover" src={patternUrl(pattern, poster.accent)} /> : null}
                </span>
                {pattern}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Add a shape">
          <div className="grid grid-cols-5 gap-2">
            {SHAPES.map((kind) => (
              <button
                key={kind}
                type="button"
                aria-label={`Add ${kind}`}
                title={`Add ${kind}`}
                className="chip aspect-square justify-center !p-2"
                onClick={() => addShape(kind)}
                disabled={shapes.length >= 20}
              >
                <img alt="" src={shapeUrl(kind, "#ffffff")} className="h-full w-full" />
              </button>
            ))}
          </div>
        </Section>

        <Section title="Texts">
          <div className="space-y-3">
            {poster.texts.map((item) => (
              <div key={item.id} className={`rounded-xl border p-2 ${selectedId === item.id ? "border-fuchsia-400/80" : "border-white/10"}`}>
                <div className="mb-1 flex items-center justify-between">
                  <label htmlFor={`text-${item.id}`} className="text-xs font-semibold text-white/60">
                    {label(item)}
                  </label>
                  {item.role === "extra" ? (
                    <button type="button" className="text-xs text-white/50 hover:text-rose-300" onClick={() => deleteItem(item.id)}>
                      Remove
                    </button>
                  ) : null}
                </div>
                <textarea
                  id={`text-${item.id}`}
                  rows={item.text.includes("\n") ? 2 : 1}
                  value={item.text}
                  maxLength={200}
                  onFocus={() => setSelectedId(item.id)}
                  onChange={(event) => updateText(item.id, { text: event.target.value })}
                  className="w-full resize-none rounded-lg bg-black/40 px-3 py-2 text-white outline-none focus:ring-2 focus:ring-fuchsia-400"
                />
              </div>
            ))}
            <button type="button" className="chip w-full justify-center font-semibold" onClick={addText} disabled={poster.texts.length >= 20}>
              + Add text
            </button>
          </div>
        </Section>

        <Section title="Share">
          {error ? (
            <p role="alert" className="mb-3 rounded-xl bg-rose-500/15 px-3 py-2 text-sm text-rose-200">
              {error}
            </p>
          ) : null}
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className="btn-primary" onClick={() => void save()} disabled={saving}>
              {saving ? "Saving..." : "Save and get link"}
            </button>
            <button type="button" className="btn-ghost" onClick={() => void downloadPoster({ ...poster, shapes })}>
              Download PNG
            </button>
          </div>
        </Section>
      </aside>
    </div>
  );
}
