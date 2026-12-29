"use client";

import { Panel } from "@/components/panel";
import { TopicRow } from "@/components/topic-row";
import { addDays, longDate, today } from "@/lib/dates";
import { useNotebook } from "@/lib/notebook";

export default function WhatIDidPage() {
  const { topics } = useNotebook();
  const now = today();
  const yesterday = addDays(now, -1);

  // Today is always shown, then every earlier day on which something was learned
  const learned = topics.filter((t) => t.learnedOn);
  const days = [...new Set([now, ...learned.map((t) => t.learnedOn!)])].sort().reverse();

  return (
    <>
      <h1 className="mb-6 text-[32px] leading-tight font-semibold">What I did</h1>
      <div className="flex flex-col gap-5">
        {days.map((day) => {
          const done = learned.filter((t) => t.learnedOn === day);
          const prefix = day === now ? "Today, " : day === yesterday ? "Yesterday, " : "";
          return (
            <Panel key={day} title={prefix + longDate(day)} aside={done.length > 0 && `${done.length} done`}>
              {done.length > 0 ? (
                <ul>{done.map((topic) => <TopicRow key={topic.id} topic={topic} />)}</ul>
              ) : (
                <p className="px-6 py-10 text-center text-soft">Nothing yet. Tick a topic when you finish it and it shows up here.</p>
              )}
            </Panel>
          );
        })}
      </div>
    </>
  );
}
