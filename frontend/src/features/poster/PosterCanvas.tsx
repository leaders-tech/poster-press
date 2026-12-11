/*
This file draws one poster on screen. In the editor it also lets you drag, resize, and snap texts and shapes.
Edit this file when the look of the poster on screen, dragging, resizing, or snapping changes.
Do not copy this file. Change it when the whole poster view changes.
*/

import { useRef, useState } from "react";
import { fontWeight, formatOf, patternUrl, shapeUrl, type Poster } from "./poster";

export type ItemChange = { x?: number; y?: number; size?: number; h?: number };

type Props = {
  poster: Poster;
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  onChange?: (id: string, change: ItemChange) => void;
  onDelete?: (id: string) => void;
  canDelete?: (id: string) => boolean;
  className?: string;
  testId?: string;
};

type ResizeMode = "x" | "y" | "xy" | "scale";
type DragState =
  | { kind: "move"; id: string; dx: number; dy: number; halfW: number; halfH: number }
  | { kind: "resize"; id: string; mode: ResizeMode; cx: number; cy: number; startSize: number; startDist: number };

const SNAP = 1.5; // how close (in % of the poster) an item must be to stick to an edge or the center
const round = (value: number) => Math.round(value * 100) / 100;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/* Find the closest snap point. Returns the new position and where to draw a guide line. */
function snap(value: number, half: number): { value: number; guide: number | null } {
  const targets: [number, number][] = [
    [50, 50], // center of the item on the center of the poster
    [half, 0], // item touches the left or top wall
    [100 - half, 100], // item touches the right or bottom wall
  ];
  for (const [target, guide] of targets) {
    if (Math.abs(value - target) < SNAP) return { value: target, guide };
  }
  return { value, guide: null };
}

const SHAPE_HANDLES: { left: string; top: string; mode: ResizeMode; cursor: string }[] = [
  { left: "0%", top: "0%", mode: "xy", cursor: "nwse-resize" },
  { left: "50%", top: "0%", mode: "y", cursor: "ns-resize" },
  { left: "100%", top: "0%", mode: "xy", cursor: "nesw-resize" },
  { left: "0%", top: "50%", mode: "x", cursor: "ew-resize" },
  { left: "100%", top: "50%", mode: "x", cursor: "ew-resize" },
  { left: "0%", top: "100%", mode: "xy", cursor: "nesw-resize" },
  { left: "50%", top: "100%", mode: "y", cursor: "ns-resize" },
  { left: "100%", top: "100%", mode: "xy", cursor: "nwse-resize" },
];

const TEXT_HANDLES = SHAPE_HANDLES.filter((handle) => handle.mode === "xy").map((handle) => ({ ...handle, mode: "scale" as ResizeMode }));

export function PosterCanvas({ poster, selectedId = null, onSelect, onChange, onDelete, canDelete, className = "", testId }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const drag = useRef<DragState | null>(null);
  const [guides, setGuides] = useState<{ x: number | null; y: number | null }>({ x: null, y: null });
  const editable = Boolean(onChange);

  const posterRect = () => boxRef.current!.getBoundingClientRect();

  const moveProps = (id: string, x: number, y: number) => ({
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      if (!editable) return;
      event.stopPropagation();
      event.preventDefault();
      onSelect?.(id);
      const rect = posterRect();
      const item = event.currentTarget.getBoundingClientRect();
      const px = ((event.clientX - rect.left) / rect.width) * 100;
      const py = ((event.clientY - rect.top) / rect.height) * 100;
      drag.current = {
        kind: "move",
        id,
        dx: px - x,
        dy: py - y,
        halfW: (item.width / 2 / rect.width) * 100,
        halfH: (item.height / 2 / rect.height) * 100,
      };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
      const state = drag.current;
      if (!state || state.kind !== "move" || state.id !== id) return;
      const rect = posterRect();
      let nextX = ((event.clientX - rect.left) / rect.width) * 100 - state.dx;
      let nextY = ((event.clientY - rect.top) / rect.height) * 100 - state.dy;
      let guideX: number | null = null;
      let guideY: number | null = null;
      // Hold Alt (Option on Mac) to move freely without sticking.
      if (!event.altKey) {
        ({ value: nextX, guide: guideX } = snap(nextX, state.halfW));
        ({ value: nextY, guide: guideY } = snap(nextY, state.halfH));
      }
      setGuides({ x: guideX, y: guideY });
      onChange?.(id, { x: round(clamp(nextX, 0, 100)), y: round(clamp(nextY, 0, 100)) });
    },
    onPointerUp: () => {
      drag.current = null;
      setGuides({ x: null, y: null });
    },
  });

  const handleProps = (id: string, mode: ResizeMode, startSize: number) => ({
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      event.stopPropagation();
      event.preventDefault();
      const item = event.currentTarget.parentElement!.getBoundingClientRect();
      const cx = item.left + item.width / 2;
      const cy = item.top + item.height / 2;
      drag.current = { kind: "resize", id, mode, cx, cy, startSize, startDist: Math.max(1, Math.hypot(event.clientX - cx, event.clientY - cy)) };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
      const state = drag.current;
      if (!state || state.kind !== "resize" || state.id !== id) return;
      const width = posterRect().width;
      // Items grow from their center, so the new size is twice the distance from the center to the mouse.
      const sizeX = ((2 * Math.abs(event.clientX - state.cx)) / width) * 100;
      const sizeY = ((2 * Math.abs(event.clientY - state.cy)) / width) * 100;
      if (state.mode === "scale") {
        const dist = Math.hypot(event.clientX - state.cx, event.clientY - state.cy);
        onChange?.(id, { size: round(clamp((state.startSize * dist) / state.startDist, 2, 40)) });
      } else if (state.mode === "x") {
        onChange?.(id, { size: round(clamp(sizeX, 2, 100)) });
      } else if (state.mode === "y") {
        onChange?.(id, { h: round(clamp(sizeY, 2, 200)) });
      } else {
        onChange?.(id, { size: round(clamp(sizeX, 2, 100)), h: round(clamp(sizeY, 2, 200)) });
      }
    },
    onPointerUp: () => {
      drag.current = null;
    },
  });

  const controls = (id: string, handles: typeof SHAPE_HANDLES, startSize: number) =>
    editable && selectedId === id ? (
      <>
        {handles.map((handle) => (
          <span
            key={`${handle.left}-${handle.top}`}
            data-handle={handle.mode}
            aria-hidden="true"
            className="pointer-events-auto absolute z-10 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-fuchsia-500 bg-white shadow"
            style={{ left: handle.left, top: handle.top, cursor: handle.cursor, touchAction: "none" }}
            {...handleProps(id, handle.mode, startSize)}
          />
        ))}
        {onDelete && (canDelete?.(id) ?? true) ? (
          <button
            type="button"
            aria-label="Delete selected"
            title="Delete (Del key)"
            className="pointer-events-auto absolute -top-10 left-1/2 z-10 grid h-7 w-7 -translate-x-1/2 place-items-center rounded-full bg-rose-500 text-white shadow-lg hover:bg-rose-400"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              onDelete(id);
            }}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        ) : null}
      </>
    ) : null;

  const selectedShape = (poster.shapes ?? []).find((shape) => shape.id === selectedId);
  const selectedText = poster.texts.find((item) => item.id === selectedId);

  const shapeStyle = (shape: NonNullable<Poster["shapes"]>[number]): React.CSSProperties => ({
    left: `${shape.x}%`,
    top: `${shape.y}%`,
    width: `${shape.size}cqw`,
    height: `${shape.h ?? shape.size}cqw`,
    transform: "translate(-50%, -50%)",
    touchAction: "none",
  });

  const textStyle = (item: Poster["texts"][number]): React.CSSProperties => ({
    left: `${item.x}%`,
    top: `${item.y}%`,
    transform: "translate(-50%, -50%)",
    textAlign: item.align ?? "center",
    fontSize: `${item.size}cqw`,
    fontFamily: `"${item.font}"`,
    fontWeight: fontWeight(item.font),
    color: item.color === "accent" ? poster.accent : poster.fg,
    touchAction: "none",
  });

  const renderShape = (shape: NonNullable<Poster["shapes"]>[number]) => (
    <div
      key={shape.id}
      data-item={shape.id}
      data-role="shape"
      className={`absolute ${editable ? "cursor-move" : ""}`}
      style={shapeStyle(shape)}
      {...moveProps(shape.id, shape.x, shape.y)}
    >
      <img
        alt=""
        draggable={false}
        src={shapeUrl(shape.kind, shape.color === "accent" ? poster.accent : poster.fg)}
        className="pointer-events-none block h-full w-full"
      />
    </div>
  );

  return (
    <div
      ref={boxRef}
      data-testid={testId}
      className={`poster relative w-full select-none ${className}`}
      style={{ background: poster.bg, color: poster.fg, containerType: "inline-size", aspectRatio: `${formatOf(poster).w} / ${formatOf(poster).h}` }}
      onPointerDown={() => onSelect?.(null)}
    >
      {/* Layer 1: the poster itself. Anything outside the poster edge is cut off, like in the PNG. */}
      <div className="absolute inset-0 overflow-hidden" style={{ borderRadius: "inherit" }}>
        {poster.pattern !== "none" ? (
          <img alt="" src={patternUrl(poster.pattern, poster.accent)} className="pointer-events-none h-full w-full" draggable={false} />
        ) : null}
        {(poster.shapes ?? []).filter((shape) => !shape.front).map(renderShape)}
        {poster.texts.map((item) => (
          <div
            key={item.id}
            data-item={item.id}
            data-role={item.role}
            className={`absolute whitespace-pre leading-[1.05] ${editable ? "cursor-move" : ""}`}
            style={textStyle(item)}
            {...moveProps(item.id, item.x, item.y)}
          >
            {item.text || " "}
          </div>
        ))}
        {(poster.shapes ?? []).filter((shape) => shape.front).map(renderShape)}
      </div>

      {/* Layer 2: the selection box, resize handles, and delete button. Not cut off, so they work near the edges.
          The selected item can be dragged here even when another item covers it. */}
      {editable && selectedShape ? (
        <div
          data-selection="shape"
          className="absolute cursor-move outline-2 outline-offset-2 outline-dashed outline-white/80"
          style={shapeStyle(selectedShape)}
          {...moveProps(selectedShape.id, selectedShape.x, selectedShape.y)}
        >
          {controls(selectedShape.id, SHAPE_HANDLES, selectedShape.size)}
        </div>
      ) : null}
      {editable && selectedText ? (
        <div
          aria-hidden="true"
          data-selection="text"
          className="absolute cursor-move whitespace-pre leading-[1.05] outline-2 outline-offset-4 outline-dashed outline-white/80"
          style={{ ...textStyle(selectedText), color: "transparent" }}
          {...moveProps(selectedText.id, selectedText.x, selectedText.y)}
        >
          {selectedText.text || " "}
          {controls(selectedText.id, TEXT_HANDLES, selectedText.size)}
        </div>
      ) : null}

      {guides.x !== null ? (
        <div className="pointer-events-none absolute top-0 bottom-0 z-20 w-0.5 -translate-x-1/2 bg-fuchsia-400" style={{ left: `${guides.x}%` }} />
      ) : null}
      {guides.y !== null ? (
        <div className="pointer-events-none absolute right-0 left-0 z-20 h-0.5 -translate-y-1/2 bg-fuchsia-400" style={{ top: `${guides.y}%` }} />
      ) : null}
    </div>
  );
}
