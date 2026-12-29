"use client";

import { useEffect, useRef } from "react";
import { splitLabels } from "@/lib/labels";
import { useNotebook } from "@/lib/notebook";
import { GAP, type Place } from "@/lib/pack";
import type { Topic } from "@/lib/types";
import { useWindows } from "@/lib/windows";
import { EditIcon, ResizeIcon, TrashIcon } from "./icons";
import { LinkPreview } from "./link-preview";

const iconButton = "grid size-8 shrink-0 place-items-center text-soft hover:bg-white/10 hover:text-ink";

/** A card on the Today page: the topic with its description and a preview of its link. Drag its corner to resize it. */
export function SavedTopic({
  topic,
  place,
  columnCount,
  sized,
  onMeasure,
  onDrag,
  onResize,
}: {
  topic: Topic;
  place: Place;
  columnCount: number;
  /** Whether it was resized. Then its content fills the card, instead of deciding how high the card is */
  sized: boolean;
  onMeasure: (id: string, height: number) => void;
  /** While the corner is dragged. No size means as it was before */
  onDrag: (size: Topic["size"]) => void;
  /** When the corner is let go */
  onResize: (size: Topic["size"]) => void;
}) {
  const { technologies, deleteTopic } = useNotebook();
  const { openTopic } = useWindows();
  const technology = technologies.find((t) => t.id === topic.technologyId);
  const content = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number; columns: number; columnStep: number; height: number } | null>(null);

  useEffect(() => {
    const element = content.current!;
    const observer = new ResizeObserver(() => onMeasure(topic.id, element.offsetHeight + 2)); // 2 for the card's border
    observer.observe(element);
    return () => observer.disconnect();
  }, [topic.id, onMeasure]);

  /** The size the card gets with the pointer here, or undefined if it was not dragged */
  function sizeAt({ clientX, clientY }: React.PointerEvent): Topic["size"] {
    if (!start.current) return;
    const { x, y, columns, columnStep, height } = start.current;
    if (clientX === x && clientY === y) return;
    const added = Math.round((clientX - x) / columnStep);
    return {
      columns: added === 0 ? topic.size?.columns : Math.max(1, Math.min(columnCount, columns + added)),
      height: Math.max(40, Math.round(height + clientY - y)),
    };
  }

  return (
    <li
      data-sized={sized ? "" : undefined}
      style={{ gridColumn: `${place.column + 1} / span ${place.columns}`, gridRow: `${place.top + 1} / span ${Math.max(1, place.height)}` }}
      className="group relative overflow-hidden border border-card-line bg-card"
    >
      <div ref={content} className="flex flex-col group-data-sized:h-full">
        <div className="flex shrink-0 items-start pl-2.5">
          <h3 className="min-w-0 flex-1 py-1.5 text-sm leading-snug font-medium break-words capitalize">{topic.text}</h3>
          <button type="button" title="Edit" aria-label={`Edit: ${topic.text}`} onClick={() => openTopic({ editing: topic })} className={iconButton}>
            <EditIcon />
          </button>
          <button type="button" title="Delete" aria-label={`Delete: ${topic.text}`} onClick={() => deleteTopic(topic.id)} className={iconButton}>
            <TrashIcon />
          </button>
        </div>
        {(topic.label || technology || topic.note || topic.link) && (
          <div className="flex flex-col gap-1.5 px-2.5 pb-2.5 group-data-sized:min-h-0 group-data-sized:grow group-data-sized:overflow-y-auto">
            {topic.label && (
              <ul className="flex flex-wrap gap-1.5">
                {splitLabels(topic.label).map((label) => (
                  <li key={label} className="max-w-full bg-label px-2 py-0.5 text-xs font-bold break-words text-black">{label}</li>
                ))}
              </ul>
            )}
            {technology && (
              <p className="flex items-center gap-2 text-sm text-soft">
                <span className="size-2 rounded-full" style={{ backgroundColor: technology.color }} />
                {technology.name}
              </p>
            )}
            {topic.note && <p className="text-[13px] break-words whitespace-pre-line text-soft">{topic.note}</p>}
            {topic.link && <LinkPreview key={topic.link} link={topic.link} />}
          </div>
        )}
      </div>
      <span
        title="Drag to resize"
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          const { offsetWidth, offsetHeight } = event.currentTarget.parentElement!;
          start.current = {
            x: event.clientX,
            y: event.clientY,
            columns: place.columns,
            columnStep: (offsetWidth + GAP) / place.columns,
            height: offsetHeight,
          };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => start.current && onDrag(sizeAt(event))}
        onPointerUp={(event) => {
          onResize(sizeAt(event));
          start.current = null;
        }}
        onPointerCancel={() => {
          onResize(undefined);
          start.current = null;
        }}
        className="absolute right-0 bottom-0 grid size-5 cursor-nwse-resize touch-none place-items-end text-soft select-none hover:text-ink"
      >
        <ResizeIcon className="size-3" />
      </span>
    </li>
  );
}
