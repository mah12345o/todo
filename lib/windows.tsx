"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { NewTechnologyWindow } from "@/components/new-technology-window";
import { NewTopicWindow } from "@/components/new-topic-window";
import type { Topic } from "./types";

/** With `editing`, the window changes that topic instead of adding a new one. */
export type TopicDefaults = { text?: string; technologyId?: string; day?: string; editing?: Topic };
type Windows = { openTopic: (defaults?: TopicDefaults) => void; openTechnology: () => void };

const WindowsContext = createContext<Windows | null>(null);

/** Lets any component open one of the two pop-up windows. */
export function WindowsProvider({ children }: { children: React.ReactNode }) {
  const [topic, setTopic] = useState<TopicDefaults | null>(null);
  const [technology, setTechnology] = useState(false);

  const value = useMemo<Windows>(
    () => ({ openTopic: (defaults = {}) => setTopic(defaults), openTechnology: () => setTechnology(true) }),
    [],
  );

  return (
    <WindowsContext.Provider value={value}>
      {children}
      {topic && <NewTopicWindow defaults={topic} onClose={() => setTopic(null)} />}
      {technology && <NewTechnologyWindow onClose={() => setTechnology(false)} />}
    </WindowsContext.Provider>
  );
}

export function useWindows() {
  const windows = useContext(WindowsContext);
  if (!windows) throw new Error("useWindows must be used inside WindowsProvider");
  return windows;
}
