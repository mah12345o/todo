const pad = (n: number) => String(n).padStart(2, "0");

/** YYYY-MM-DD in the user's own time zone */
export function toKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function toDate(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export const today = () => toKey(new Date());

export function addDays(key: string, days: number) {
  const date = toDate(key);
  date.setDate(date.getDate() + days);
  return toKey(date);
}

/** "Saturday, 26 December" */
export const longDate = (key: string) =>
  toDate(key).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

/** "Sat" */
export const shortDay = (key: string) => toDate(key).toLocaleDateString("en-IN", { weekday: "short" });

/** "December 2026" */
export const monthYear = (key: string) => toDate(key).toLocaleDateString("en-IN", { month: "long", year: "numeric" });

/** "Today", "Yesterday", "Tomorrow" or "24 December" */
export function nearDate(key: string) {
  const now = today();
  if (key === now) return "Today";
  if (key === addDays(now, -1)) return "Yesterday";
  if (key === addDays(now, 1)) return "Tomorrow";
  return toDate(key).toLocaleDateString("en-IN", { day: "numeric", month: "long" });
}
