"use client";

import { useRef, useState } from "react";
import { addDays, longDate, monthYear, toDate, today } from "@/lib/dates";
import { CalendarIcon, DownIcon } from "./icons";

/** Days with topics are bright and have a dot, the others are dim */
export const dayColor = (selected: boolean, isToday: boolean, hasTopics: boolean) =>
  selected ? "bg-accent text-black" : `hover:bg-field ${isToday ? "text-accent" : hasTopics ? "text-ink" : "text-soft/60"}`;

export const DayDot = ({ selected, hasTopics }: { selected: boolean; hasTopics: boolean }) => (
  <span className={`mt-0.5 size-1.5 rounded-full ${!hasTopics ? "" : selected ? "bg-black" : "bg-label"}`} />
);

export const dayLabel = (key: string, hasTopics: boolean) => longDate(key) + (hasTopics ? ", has topics" : "");

const firstOfMonth = (key: string) => `${key.slice(0, 7)}-01`;
const arrowButton = "grid size-11 place-items-center text-soft hover:bg-field hover:text-ink";

/** A button that opens a month, to go to any day. */
export function Calendar({ day, daysWithTopics, onChange }: { day: string; daysWithTopics: Set<string>; onChange: (day: string) => void }) {
  const popup = useRef<HTMLDivElement>(null);
  const [month, setMonth] = useState(firstOfMonth(day));
  const now = today();

  const days: string[] = [];
  for (let key = month; firstOfMonth(key) === month; key = addDays(key, 1)) days.push(key);

  function choose(key: string) {
    onChange(key);
    popup.current!.hidePopover();
  }

  return (
    <>
      <button
        type="button"
        popoverTarget="calendar"
        title="Choose any date"
        aria-label="Choose any date"
        className="grid w-[52px] shrink-0 place-items-center border border-line bg-panel text-soft hover:bg-field hover:text-ink"
      >
        <CalendarIcon className="size-[22px]" />
      </button>

      <div
        ref={popup}
        id="calendar"
        popover="auto"
        role="dialog"
        aria-label="Choose any date"
        onBeforeToggle={(event) => event.newState === "open" && setMonth(firstOfMonth(day))}
        className="mt-2 w-[326px] border border-card-line bg-panel p-2 text-ink shadow-2xl [position-area:bottom_span-left]"
      >
        <div className="flex items-center justify-between">
          <button type="button" aria-label="Previous month" onClick={() => setMonth(firstOfMonth(addDays(month, -1)))} className={arrowButton}>
            <DownIcon className="size-[18px] rotate-90" />
          </button>
          <p aria-live="polite" className="font-semibold">{monthYear(month)}</p>
          <button type="button" aria-label="Next month" onClick={() => setMonth(firstOfMonth(addDays(month, 31)))} className={arrowButton}>
            <DownIcon className="size-[18px] -rotate-90" />
          </button>
        </div>

        <div className="grid grid-cols-7">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((name) => (
            <span key={name} aria-hidden="true" className="py-1.5 text-center text-xs text-soft">{name}</span>
          ))}
          {days.map((key, i) => {
            const selected = key === day;
            const hasTopics = daysWithTopics.has(key);
            return (
              <button
                key={key}
                type="button"
                aria-pressed={selected}
                aria-label={dayLabel(key, hasTopics)}
                onClick={() => choose(key)}
                style={i === 0 ? { gridColumnStart: toDate(key).getDay() + 1 } : undefined}
                className={`flex h-11 flex-col items-center justify-center ${dayColor(selected, key === now, hasTopics)}`}
              >
                <span className="text-[15px] leading-tight font-semibold">{toDate(key).getDate()}</span>
                <DayDot selected={selected} hasTopics={hasTopics} />
              </button>
            );
          })}
        </div>

        <button type="button" onClick={() => choose(now)} className="mt-2 min-h-11 w-full border-t border-line font-semibold text-accent hover:bg-field">
          Go to today
        </button>
      </div>
    </>
  );
}
