export type Status = "to-learn" | "learning" | "learned";

export type Topic = {
  id: string;
  text: string;
  /** Set only when the topic was added from a technology's page */
  technologyId?: string;
  /** The day it is planned for, as YYYY-MM-DD */
  day: string;
  status: Status;
  /** The day it was finished, as YYYY-MM-DD */
  learnedOn?: string;
  link?: string;
  note?: string;
};

export const LEVELS = ["Beginner", "Know a little", "Comfortable"] as const;
export type Level = (typeof LEVELS)[number];

export type Technology = {
  id: string;
  name: string;
  goal: string;
  level: Level;
  color: string;
};

/** What a web page says about itself, shown on a topic's card */
export type Preview = { title: string; image?: string };

export type NotebookData = { technologies: Technology[]; topics: Topic[] };
