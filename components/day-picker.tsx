"use client";

import { useLayoutEffect, useRef } from "react";
import { addDays, longDate, shortDay, toDate, today } from "@/lib/dates";
import { useNotebook } from "@/lib/notebook";
import { Calendar, DayDot, dayColor, dayLabel } from "./calendar";

/** How far apart the days are: each is 60px wide, with a 4px gap */
const STEP = 64;

/** The days around today and every day with topics, 7 in view at a time. The calendar next to it goes to any other day. */
export function DayPicker({ day, onChange }: { day: string; onChange: (day: string) => void }) {
  const { topics } = useNotebook();
  const strip = useRef<HTMLDivElement>(null);
  const now = today();

  const daysWithTopics = new Set(topics.map((t) => t.day));
  const range = [...daysWithTopics, addDays(now, -2), addDays(now, 4), day].sort();
  const first = range[0];
  const last = range[range.length - 1];
  const days: string[] = [];
  for (let key = first; key <= last; key = addDays(key, 1)) days.push(key);

  // Today, and a day that is out of view, move to the third place
  const left = days.indexOf(day) * STEP;
  useLayoutEffect(() => {
    const view = strip.current!;
    const inView = left >= view.scrollLeft && left + STEP <= view.scrollLeft + view.clientWidth;
    if (day === today() || !inView) view.scrollLeft = left - 2 * STEP;
  }, [day, left]);

  return (
    <div className="flex max-w-full gap-2">
      <div
        ref={strip}
        role="group"
        aria-label="Choose a day"
        className="flex w-[454px] min-w-0 gap-1 overflow-x-auto border border-line bg-panel p-1 scrollbar-thin"
      >
        {days.map((key) => {
          const selected = key === day;
          const hasTopics = daysWithTopics.has(key);
          return (
            <button
              key={key}
              type="button"
              title={longDate(key)}
              aria-pressed={selected}
              aria-label={dayLabel(key, hasTopics)}
              onClick={() => onChange(key)}
              className={`flex h-[52px] w-[60px] shrink-0 flex-col items-center justify-center ${dayColor(selected, key === now, hasTopics)}`}
            >
              <span className="text-[13px] leading-tight font-medium">{key === now ? "Today" : shortDay(key)}</span>
              <span className="text-[17px] leading-tight font-semibold">{toDate(key).getDate()}</span>
              <DayDot selected={selected} hasTopics={hasTopics} />
            </button>
          );
        })}
      </div>
      <Calendar day={day} daysWithTopics={daysWithTopics} onChange={onChange} />
    </div>
  );
}
