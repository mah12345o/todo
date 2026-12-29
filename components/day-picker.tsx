import { addDays, longDate, shortDay, toDate, today } from "@/lib/dates";

export function DayPicker({ day, onChange }: { day: string; onChange: (day: string) => void }) {
  const now = today();
  const days = [-2, -1, 0, 1, 2, 3, 4].map((offset) => addDays(now, offset));

  return (
    <div role="group" aria-label="Choose a day" className="flex max-w-full gap-1 overflow-x-auto border border-line bg-panel p-1">
      {days.map((key) => {
        const selected = key === day;
        return (
          <button
            key={key}
            type="button"
            aria-pressed={selected}
            aria-label={longDate(key)}
            onClick={() => onChange(key)}
            className={`flex h-[52px] w-[60px] shrink-0 flex-col items-center justify-center ${
              selected ? "bg-accent text-black" : key === now ? "text-accent hover:bg-field" : "text-soft hover:bg-field"
            }`}
          >
            <span className="text-[13px] leading-tight font-medium">{key === now ? "Today" : shortDay(key)}</span>
            <span className="text-[17px] leading-tight font-semibold">{toDate(key).getDate()}</span>
          </button>
        );
      })}
    </div>
  );
}
