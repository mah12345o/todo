"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Panel } from "@/components/panel";
import { ProgressBar } from "@/components/progress-bar";
import { TopicCard } from "@/components/topic-card";
import { useNotebook } from "@/lib/notebook";
import { progressOf } from "@/lib/progress";
import type { Status } from "@/lib/types";
import { useWindows } from "@/lib/windows";

const COLUMNS: { status: Status; title: string }[] = [
  { status: "to-learn", title: "To learn" },
  { status: "learning", title: "Learning now" },
  { status: "learned", title: "Learned" },
];

const dashed = "border-2 border-dashed border-[#6e6e6e]";

export default function TechnologyPage() {
  const { id } = useParams<{ id: string }>();
  const { technologies, topics, setStatus } = useNotebook();
  const { openTopic } = useWindows();
  const [over, setOver] = useState<Status | null>(null);

  const technology = technologies.find((t) => t.id === id);
  const back = <Link href="/technologies" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">All technologies</Link>;

  if (!technology) return <>{back}<h1 className="mt-2 text-[32px] font-semibold">This technology does not exist.</h1></>;

  const progress = progressOf(topics, id);

  return (
    <>
      {back}
      <div className="mt-1.5 mb-7 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div className="min-w-0 flex-[1_1_380px]">
          <h1 className="text-[44px] leading-tight font-bold break-words" style={{ color: technology.color }}>{technology.name}</h1>
          <p className="text-lg font-medium">{technology.goal}</p>
        </div>
        <div className="w-80 max-w-full">
          <p className="mb-2 flex justify-between font-semibold text-soft"><span>{technology.level}</span><span>{progress.label}</span></p>
          <ProgressBar value={progress.percent} color={technology.color} className="h-3.5" />
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-5">
        {COLUMNS.map(({ status, title }) => {
          const cards = topics.filter((t) => t.technologyId === id && t.status === status);
          return (
            <Panel
              key={status}
              title={title}
              aside={cards.length}
              className={`min-h-[420px] ${over === status ? "outline-2 outline-accent" : ""}`}
              onDragOver={(event) => {
                event.preventDefault();
                setOver(status);
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(null);
              }}
              onDrop={(event) => {
                event.preventDefault();
                setOver(null);
                const topicId = event.dataTransfer.getData("text/plain");
                if (!cards.some((t) => t.id === topicId)) setStatus(topicId, status);
              }}
            >
              <div className="flex flex-col gap-3 p-4">
                {cards.map((topic) => <TopicCard key={topic.id} topic={topic} />)}
                {cards.length === 0 && <p className={`${dashed} px-4 py-5 text-center text-soft`}>Drag a card here</p>}
                {status === "to-learn" && (
                  <button type="button" onClick={() => openTopic({ technologyId: id })} className={`${dashed} min-h-12 font-bold hover:border-accent`}>Add a topic here</button>
                )}
              </div>
            </Panel>
          );
        })}
      </div>
    </>
  );
}
