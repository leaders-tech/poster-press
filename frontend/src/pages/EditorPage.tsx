/*
This file is the poster editor: templates, themes, color swap, surprise, texts, fonts, saving, and downloading.
Edit this file when editor controls or the save flow change.
Do not copy this file whole. Copy one panel section when you add another editor control.
*/

import { useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { PosterCanvas } from "../features/poster/PosterCanvas";
import { downloadPoster } from "../features/poster/download";
import {
  FONTS,
  PATTERNS,
  TEMPLATES,
  THEMES,
  applyTheme,
  clonePoster,
  fontWeight,
  newTextId,
  surprise,
  swapColors,
  templatePoster,
  type Poster,
  type PosterText,
} from "../features/poster/poster";
import { postJson } from "../shared/api";

function startPoster(search: URLSearchParams, state: unknown): Poster {
  const fromState = (state as { poster?: Poster } | null)?.poster;
  if (fromState) return clonePoster(fromState);
  if (search.get("surprise")) return surprise(templatePoster(TEMPLATES[Math.floor(Math.random() * TEMPLATES.length)].id));
  return templatePoster(search.get("template") ?? TEMPLATES[0].id);
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-white/10 py-4 last:border-0">
      <h3 className="mb-3 text-xs font-bold tracking-[0.2em] text-white/50 uppercase">{title}</h3>
      {children}
    </section>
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

  const selected = poster.texts.find((item) => item.id === selectedId) ?? null;

  const updateText = (id: string, changes: Partial<PosterText>) => {
    setError("");
    setPoster((current) => ({ ...current, texts: current.texts.map((item) => (item.id === id ? { ...item, ...changes } : item)) }));
  };

  const addText = () => {
    const item: PosterText = { id: newTextId(), role: "extra", text: "New text", x: 50, y: 50, size: 7, font: "Permanent Marker", color: "accent" };
    setPoster((current) => ({ ...current, texts: [...current.texts, item] }));
    setSelectedId(item.id);
  };

  const removeText = (id: string) => {
    setPoster((current) => ({ ...current, texts: current.texts.filter((item) => item.id !== id) }));
    setSelectedId(null);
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
      const { id } = await postJson<{ id: string }>("/posters/save", { poster });
      navigate(`/p/${id}`, { state: { justSaved: true } });
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save. Try again.");
      setSaving(false);
    }
  };

  const label = (item: PosterText) => (item.role === "headline" ? "Headline" : item.role === "subtitle" ? "Subtitle" : "Extra text");

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="lg:sticky lg:top-6 lg:self-start">
        <div className="mx-auto max-w-[560px]">
          <PosterCanvas
            poster={poster}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onMove={(id, x, y) => updateText(id, { x, y })}
            className="rounded-2xl shadow-2xl shadow-black/70"
            testId="poster"
          />
          <p className="mt-3 text-center text-sm text-white/50">Tip: drag any text on the poster to move it.</p>
        </div>
      </div>

      <aside className="rounded-3xl border border-white/10 bg-white/[0.04] px-5 pb-2">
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
                  setPoster(templatePoster(template.id));
                  setSelectedId(null);
                }}
              >
                <PosterCanvas poster={template.poster} className="rounded-md" />
              </button>
            ))}
          </div>
        </Section>

        <Section title="Colors">
          <div className="grid grid-cols-3 gap-2">
            {THEMES.map((theme, index) => (
              <button key={theme.name} type="button" className="chip" onClick={() => setPoster((current) => applyTheme(current, index))}>
                <span className="flex gap-0.5">
                  {[theme.bg, theme.fg, theme.accent].map((color) => (
                    <span key={color} className="h-4 w-4 rounded-full border border-white/20" style={{ background: color }} />
                  ))}
                </span>
                {theme.name}
              </button>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button type="button" className="chip justify-center" onClick={() => setPoster(swapColors)}>
              ⇄ Swap colors
            </button>
            <button type="button" className="chip justify-center" onClick={() => setPoster((current) => surprise(current))}>
              ✨ Surprise me
            </button>
          </div>
          <div className="mt-3 flex items-center gap-4 text-sm text-white/70">
            {(["bg", "fg", "accent"] as const).map((key) => (
              <label key={key} className="flex items-center gap-2">
                <input
                  type="color"
                  value={poster[key]}
                  aria-label={`${key === "bg" ? "Background" : key === "fg" ? "Text" : "Accent"} color`}
                  onChange={(event) => setPoster((current) => ({ ...current, [key]: event.target.value }))}
                  className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                {key === "bg" ? "Background" : key === "fg" ? "Text" : "Accent"}
              </label>
            ))}
          </div>
        </Section>

        <Section title="Pattern">
          <div className="flex flex-wrap gap-2">
            {PATTERNS.map((pattern) => (
              <button
                key={pattern}
                type="button"
                className={`chip capitalize ${poster.pattern === pattern ? "chip-on" : ""}`}
                onClick={() => setPoster((current) => ({ ...current, pattern }))}
              >
                {pattern}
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
                    <button type="button" className="text-xs text-white/50 hover:text-rose-300" onClick={() => removeText(item.id)}>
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
            <button type="button" className="chip w-full justify-center" onClick={addText} disabled={poster.texts.length >= 20}>
              + Add text
            </button>
          </div>
        </Section>

        {selected ? (
          <Section title={`Style: ${label(selected)}`}>
            <div className="grid grid-cols-2 gap-2">
              {FONTS.map((font) => (
                <button
                  key={font.family}
                  type="button"
                  className={`chip truncate ${selected.font === font.family ? "chip-on" : ""}`}
                  style={{ fontFamily: `"${font.family}"`, fontWeight: fontWeight(font.family) }}
                  onClick={() => updateText(selected.id, { font: font.family })}
                >
                  {font.family}
                </button>
              ))}
            </div>
            <label className="mt-3 flex items-center gap-3 text-sm text-white/70">
              Size
              <input
                type="range"
                min={2}
                max={40}
                step={0.5}
                value={selected.size}
                onChange={(event) => updateText(selected.id, { size: Number(event.target.value) })}
                className="flex-1 accent-fuchsia-400"
              />
            </label>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                className={`chip justify-center ${selected.color === "fg" ? "chip-on" : ""}`}
                onClick={() => updateText(selected.id, { color: "fg" })}
              >
                Text color
              </button>
              <button
                type="button"
                className={`chip justify-center ${selected.color === "accent" ? "chip-on" : ""}`}
                onClick={() => updateText(selected.id, { color: "accent" })}
              >
                Accent color
              </button>
            </div>
          </Section>
        ) : null}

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
            <button type="button" className="btn-ghost" onClick={() => void downloadPoster(poster)}>
              Download PNG
            </button>
          </div>
        </Section>
      </aside>
    </div>
  );
}
