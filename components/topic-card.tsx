"use client";

import { nearDate } from "@/lib/dates";
import { useNotebook } from "@/lib/notebook";
import type { Status, Topic } from "@/lib/types";

const STEPS: Record<Status, { back?: [string, Status]; next?: [string, Status] }> = {
  "to-learn": { next: ["Start learning", "learning"] },
  learning: { back: ["Move back", "to-learn"], next: ["Mark as learned", "learned"] },
  learned: { back: ["Learn again", "learning"] },
};

/** A card on a technology's page. Drag it to another column or use its buttons. */
export function TopicCard({ topic }: { topic: Topic }) {
  const { setStatus } = useNotebook();
  const { back, next } = STEPS[topic.status];

  return (
    <article
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", topic.id);
        event.dataTransfer.effectAllowed = "move";
      }}
      className="flex cursor-grab flex-col gap-1.5 border border-card-line bg-card px-4 pt-3.5 pb-2"
    >
      <h3 className="text-[17px] leading-snug font-medium break-words">{topic.text}</h3>
      <p className="text-[15px] text-soft">{nearDate(topic.learnedOn ?? topic.day)}</p>
      {topic.note && <p className="text-[15px] break-words">{topic.note}</p>}
      {topic.link && (
        <a href={topic.link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-8 items-center self-start text-[15px] font-semibold underline hover:text-accent">
          Open learning link
        </a>
      )}
      <div className="flex justify-between border-t border-line text-[15px]">
        {back && <button type="button" onClick={() => setStatus(topic.id, back[1])} className="min-h-11 font-semibold text-soft hover:text-ink">{back[0]}</button>}
        {next && <button type="button" onClick={() => setStatus(topic.id, next[1])} className="ml-auto min-h-11 font-bold hover:text-accent">{next[0]}</button>}
      </div>
    </article>
  );
}
