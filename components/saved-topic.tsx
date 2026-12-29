"use client";

import { useNotebook } from "@/lib/notebook";
import type { Topic } from "@/lib/types";
import { useWindows } from "@/lib/windows";
import { EditIcon, TrashIcon } from "./icons";
import { LinkPreview } from "./link-preview";

const iconButton = "grid size-8 shrink-0 place-items-center text-soft hover:bg-field hover:text-ink";

/** A card on the Today page: the topic with its description and a preview of its link. */
export function SavedTopic({ topic }: { topic: Topic }) {
  const { technologies, deleteTopic } = useNotebook();
  const { openTopic } = useWindows();
  const technology = technologies.find((t) => t.id === topic.technologyId);

  return (
    <li className="border border-[#333] bg-card">
      <div className="flex items-start pl-2.5">
        <h3 className="min-w-0 flex-1 py-1.5 text-sm leading-snug font-medium break-words">{topic.text}</h3>
        <button type="button" title="Edit" aria-label={`Edit: ${topic.text}`} onClick={() => openTopic({ editing: topic })} className={iconButton}>
          <EditIcon />
        </button>
        <button type="button" title="Delete" aria-label={`Delete: ${topic.text}`} onClick={() => deleteTopic(topic.id)} className={iconButton}>
          <TrashIcon />
        </button>
      </div>
      {(technology || topic.note || topic.link) && (
        <div className="flex flex-col gap-1.5 px-2.5 pb-2.5">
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
    </li>
  );
}
