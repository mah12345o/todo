"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useNotebook } from "@/lib/notebook";
import { GAP, pack } from "@/lib/pack";
import type { Topic } from "@/lib/types";
import { SavedTopic } from "./saved-topic";

const MIN_COLUMN = 180;

/** The day's cards, packed into as many equal columns as fit. */
export function TopicGrid({ topics }: { topics: Topic[] }) {
  const { resizeTopic } = useNotebook();
  const list = useRef<HTMLUListElement>(null);
  const [columnCount, setColumnCount] = useState(1);
  // How high each card is by itself, by topic id
  const [heights, setHeights] = useState<Record<string, number>>({});
  // Only while a card's corner is being dragged. It is saved when the corner is let go
  const [dragged, setDragged] = useState<{ id: string; size: Topic["size"] }>();

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setColumnCount(Math.max(1, Math.floor((entry.contentRect.width + GAP) / (MIN_COLUMN + GAP)))),
    );
    observer.observe(list.current!);
    return () => observer.disconnect();
  }, []);

  const measure = useCallback((id: string, height: number) => setHeights((h) => (h[id] === height ? h : { ...h, [id]: height })), []);

  const sizes = topics.map((topic) => (dragged?.id === topic.id ? dragged.size : undefined) ?? topic.size);
  const packed = pack(
    topics.map((topic, i) => ({ columns: sizes[i]?.columns ?? 1, height: sizes[i]?.height ?? heights[topic.id] ?? 0 })),
    columnCount,
  );

  return (
    <ul ref={list} style={{ gridTemplateColumns: `repeat(${packed.columnCount}, minmax(0, 1fr))`, columnGap: GAP }} className="grid auto-rows-[1px] p-4">
      {topics.map((topic, i) => (
        <SavedTopic
          key={topic.id}
          topic={topic}
          place={packed.places[i]}
          columnCount={columnCount}
          sized={Boolean(sizes[i])}
          onMeasure={measure}
          onDrag={(size) => setDragged({ id: topic.id, size })}
          onResize={(size) => {
            setDragged(undefined);
            if (size) resizeTopic(topic.id, size);
          }}
        />
      ))}
    </ul>
  );
}
