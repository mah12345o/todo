"use client";

import Link from "next/link";
import { useState } from "react";
import { DayPicker } from "@/components/day-picker";
import { ArrowIcon, DoneIcon } from "@/components/icons";
import { Panel } from "@/components/panel";
import { QuickAdd } from "@/components/quick-add";
import { SavedTopic } from "@/components/saved-topic";
import { TechnologiesPanel } from "@/components/technologies-panel";
import { longDate, today } from "@/lib/dates";
import { useNotebook } from "@/lib/notebook";

export default function TodayPage() {
  const { topics } = useNotebook();
  const now = today();
  const [day, setDay] = useState(now);

  const planned = topics.filter((t) => t.day === day);
  const left = planned.filter((t) => t.status !== "learned");
  const doneCount = topics.filter((t) => t.learnedOn === day).length;
  const allLearned = planned.length > 0 && left.length === 0;

  const title = day === now ? "What I'm learning today" : day < now ? "What I planned" : "What I plan to learn";
  const question = day === now ? "What will you learn today?" : day < now ? "What did you learn?" : "What will you learn?";

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <h1 className="text-[32px] leading-tight font-semibold">{longDate(day)}</h1>
        <DayPicker day={day} onChange={setDay} />
      </div>

      <div className="flex flex-wrap items-start gap-5">
        <Panel title={title} aside={left.length > 0 && `${left.length} ${left.length === 1 ? "topic" : "topics"}`} className="min-w-0 flex-[999_1_560px]">
          <QuickAdd day={day} placeholder={question} />

          {planned.length === 0 && (
            <p className="px-6 py-10 text-center text-soft">Nothing here yet. Write what you want to learn above.</p>
          )}
          {left.length > 0 && (
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,180px),1fr))] items-start gap-3 p-4">
              {left.map((topic) => <SavedTopic key={topic.id} topic={topic} />)}
            </ul>
          )}
          {allLearned && (
            <p role="status" className="flex items-center gap-3 px-5 py-[18px] font-medium text-accent">
              <DoneIcon className="size-[22px]" />
              Well done. You learned {planned.length === 1 ? "the topic" : `all ${planned.length} topics`} you planned.
            </p>
          )}

          {doneCount > 0 && (
            <Link href="/what-i-did" className="flex min-h-[52px] items-center justify-between border-t border-line px-5 text-[15px] font-medium hover:bg-field">
              {doneCount} done {day === now ? "today" : "this day"}
              <ArrowIcon />
            </Link>
          )}
        </Panel>

        <TechnologiesPanel />
      </div>
    </>
  );
}
