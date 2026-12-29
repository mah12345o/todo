"use client";

import { useNotebook } from "@/lib/notebook";
import type { Topic } from "@/lib/types";
import { TickIcon, TrashIcon } from "./icons";

const iconButton = "grid size-11 place-items-center text-soft hover:bg-field hover:text-ink";

export function TopicRow({ topic }: { topic: Topic }) {
  const { technologies, setStatus, deleteTopic } = useNotebook();
  const technology = technologies.find((t) => t.id === topic.technologyId);
  const learned = topic.status === "learned";

  return (
    <li className={`flex min-h-[68px] items-center border-b border-card py-0 pr-2 pl-2.5 last:border-b-0 ${learned ? "bg-[#191919]" : ""}`}>
      <button
        type="button"
        aria-pressed={learned}
        aria-label={`${learned ? "Mark as not learned" : "Mark as learned"}: ${topic.text}`}
        onClick={() => setStatus(topic.id, learned ? "to-learn" : "learned")}
        className="group grid size-11 shrink-0 place-items-center"
      >
        <span
          className={`grid size-[22px] place-items-center rounded-full border-[1.5px] ${
            learned ? "border-accent bg-accent text-black" : "border-[#8a8a8a] group-hover:border-accent"
          }`}
        >
          {learned && <TickIcon className="size-3.5 animate-tick" />}
        </span>
      </button>

      <div className="min-w-0 flex-1 px-2 py-2.5">
        <p className={`text-[17px] leading-snug font-medium break-words ${learned ? "text-[#d0d0d0]" : ""}`}>{topic.text}</p>
        <p className="flex flex-wrap items-center gap-x-3.5 text-sm text-soft">
          {technology && (
            <span className="inline-flex items-center gap-2">
              <span className="size-2 rounded-full" style={{ backgroundColor: technology.color }} />
              {technology.name}
            </span>
          )}
          {topic.status === "learning" && <span>Learning now</span>}
        </p>
        {topic.note && <p className="text-[15px] break-words whitespace-pre-line text-soft">{topic.note}</p>}
        {topic.link && (
          <a href={topic.link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-8 items-center text-[15px] font-semibold underline hover:text-accent">
            Open learning link
          </a>
        )}
      </div>

      {learned && <span className="mr-1.5 bg-[#2b2b2b] px-2.5 py-0.5 text-sm font-semibold">Learned</span>}
      <button type="button" title="Delete" aria-label={`Delete: ${topic.text}`} onClick={() => deleteTopic(topic.id)} className={iconButton}>
        <TrashIcon />
      </button>
    </li>
  );
}
