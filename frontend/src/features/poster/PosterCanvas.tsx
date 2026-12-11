/*
This file draws one poster on screen. In the editor it also lets you click and drag texts and shapes.
Edit this file when the look of the poster on screen or dragging behavior changes.
Do not copy this file. Change it when the whole poster view changes.
*/

import { useRef } from "react";
import { fontWeight, formatOf, patternUrl, shapeUrl, type Poster } from "./poster";

type Props = {
  poster: Poster;
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  onMove?: (id: string, x: number, y: number) => void;
  className?: string;
  testId?: string;
};

export function PosterCanvas({ poster, selectedId = null, onSelect, onMove, className = "", testId }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const editable = Boolean(onMove);

  const percentFromEvent = (event: React.PointerEvent) => {
    const rect = boxRef.current!.getBoundingClientRect();
    return { x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100 };
  };

  // The same mouse and touch handlers work for texts and shapes.
  const dragProps = (id: string, x: number, y: number) => ({
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      if (!editable) return;
      event.stopPropagation();
      event.preventDefault();
      onSelect?.(id);
      const point = percentFromEvent(event);
      drag.current = { id, dx: point.x - x, dy: point.y - y };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
      if (!drag.current || drag.current.id !== id) return;
      const point = percentFromEvent(event);
      const clamp = (value: number) => Math.round(Math.min(100, Math.max(0, value)) * 10) / 10;
      onMove?.(id, clamp(point.x - drag.current.dx), clamp(point.y - drag.current.dy));
    },
    onPointerUp: () => {
      drag.current = null;
    },
  });

  const selectedStyle = (id: string) => (selectedId === id ? "outline-2 outline-offset-4 outline-dashed outline-white/80" : "");

  return (
    <div
      ref={boxRef}
      data-testid={testId}
      className={`poster relative w-full overflow-hidden select-none ${className}`}
      style={{ background: poster.bg, color: poster.fg, containerType: "inline-size", aspectRatio: `${formatOf(poster).w} / ${formatOf(poster).h}` }}
      onPointerDown={() => onSelect?.(null)}
    >
      {poster.pattern !== "none" ? (
        <img alt="" src={patternUrl(poster.pattern, poster.accent)} className="pointer-events-none absolute inset-0 h-full w-full" draggable={false} />
      ) : null}
      {(poster.shapes ?? []).map((shape) => (
        <img
          key={shape.id}
          alt=""
          data-role="shape"
          draggable={false}
          src={shapeUrl(shape.kind, shape.color === "accent" ? poster.accent : poster.fg)}
          className={`absolute ${editable ? "cursor-move" : ""} ${selectedStyle(shape.id)}`}
          style={{ left: `${shape.x}%`, top: `${shape.y}%`, width: `${shape.size}cqw`, transform: "translate(-50%, -50%)", touchAction: "none" }}
          {...dragProps(shape.id, shape.x, shape.y)}
        />
      ))}
      {poster.texts.map((item) => (
        <div
          key={item.id}
          data-role={item.role}
          className={`absolute whitespace-pre text-center leading-[1.05] ${editable ? "cursor-move" : ""} ${selectedStyle(item.id)}`}
          style={{
            left: `${item.x}%`,
            top: `${item.y}%`,
            transform: "translate(-50%, -50%)",
            fontSize: `${item.size}cqw`,
            fontFamily: `"${item.font}"`,
            fontWeight: fontWeight(item.font),
            color: item.color === "accent" ? poster.accent : poster.fg,
            touchAction: "none",
          }}
          {...dragProps(item.id, item.x, item.y)}
        >
          {item.text || " "}
        </div>
      ))}
    </div>
  );
}
