import type { Topic } from "./types";

export function progressOf(topics: Topic[], technologyId: string) {
  const mine = topics.filter((t) => t.technologyId === technologyId);
  const learned = mine.filter((t) => t.status === "learned").length;
  return {
    label: mine.length ? `${learned} of ${mine.length} learned` : "No topics yet",
    percent: mine.length ? Math.round((learned / mine.length) * 100) : 0,
  };
}
