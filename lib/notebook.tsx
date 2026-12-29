"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { createTechnology, createTopic, loadNotebook, removeTopic, saveTopic } from "./actions";
import { today } from "./dates";
import type { Level, NotebookData, Status, Topic } from "./types";

const COLORS = ["#F0A868", "#5CCFDB", "#FF94B8", "#7DB4FF", "#6FD49B", "#C79BFF"];

export const SAVE_ERROR = "Could not save to MongoDB. Check the connection and try again.";

type NewTopic = Pick<Topic, "text" | "technologyId" | "day"> & Partial<Pick<Topic, "label" | "link" | "note">>;
type NewTechnology = { name: string; goal: string; level: Level };
/** `before` is the topic as it was, so Undo restores only that one. Without it there is no Undo. */
type Toast = { message: string; before?: Topic };

type Notebook = NotebookData & {
  toast: Toast | null;
  /** Rejects if it could not be saved */
  addTopic: (topic: NewTopic) => Promise<void>;
  /** Rejects if it could not be saved */
  editTopic: (topic: Topic) => Promise<void>;
  setStatus: (id: string, status: Status) => void;
  resizeTopic: (id: string, size: Topic["size"]) => void;
  deleteTopic: (id: string) => void;
  /** Returns the id of the new technology. Rejects if it could not be saved */
  addTechnology: (technology: NewTechnology) => Promise<string>;
  undo: () => void;
};

const NotebookContext = createContext<Notebook | null>(null);

/** Holds all the data. It is loaded from MongoDB once, and every change is saved there. */
export function NotebookProvider({ children }: { children: React.ReactNode }) {
  // null until the data has been loaded
  const [data, setData] = useState<NotebookData | null>(null);
  const [failed, setFailed] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);

  const load = useCallback(() => {
    setFailed(false);
    loadNotebook().then(setData, () => setFailed(true));
  }, []);

  useEffect(load, [load]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(timer);
  }, [toast]);

  const value = useMemo<Notebook | null>(() => {
    if (!data) return null;

    const find = (id: string) => data.topics.find((t) => t.id === id);

    const show = (id: string, topic?: Topic) =>
      setData((d) => {
        if (!d) return d;
        if (!topic) return { ...d, topics: d.topics.filter((t) => t.id !== id) };
        const exists = d.topics.some((t) => t.id === id);
        return { ...d, topics: exists ? d.topics.map((t) => (t.id === id ? topic : t)) : [...d.topics, topic] };
      });

    /** Shows the change at once and saves it. If saving fails, the topic goes back to how it was. No `after` means delete. */
    const change = (id: string, after?: Topic) => {
      const before = find(id);
      show(id, after);
      (after ? saveTopic(after) : removeTopic(id)).catch(() => {
        show(id, before);
        setToast({ message: SAVE_ERROR });
      });
    };

    return {
      ...data,
      toast,
      addTopic: async (topic) => {
        const added = { ...topic, status: "to-learn" as const };
        const id = await createTopic(added);
        show(id, { ...added, id });
      },
      editTopic: async (topic) => {
        await saveTopic(topic);
        show(topic.id, topic);
      },
      setStatus: (id, status) => {
        const topic = find(id);
        if (topic) change(id, { ...topic, status, learnedOn: status === "learned" ? today() : undefined });
      },
      resizeTopic: (id, size) => {
        const topic = find(id);
        if (topic) change(id, { ...topic, size });
      },
      deleteTopic: (id) => {
        setToast({ message: "Topic deleted", before: find(id) });
        change(id);
      },
      addTechnology: async (technology) => {
        const used = new Set(data.technologies.map((t) => t.color));
        const color = COLORS.find((c) => !used.has(c)) ?? COLORS[data.technologies.length % COLORS.length];
        const added = { ...technology, color };
        const id = await createTechnology(added);
        setData((d) => d && { ...d, technologies: [...d.technologies, { ...added, id }] });
        return id;
      },
      undo: () => {
        if (!toast?.before) return;
        setToast(null);
        change(toast.before.id, toast.before);
      },
    };
  }, [data, toast]);

  if (!value) {
    return (
      <main className="grid min-h-dvh place-items-center px-6 text-center">
        {failed ? (
          <div role="alert" className="flex max-w-[520px] flex-col items-center gap-4">
            <h1 className="text-[28px] leading-tight font-semibold">Could not connect to MongoDB</h1>
            <p className="text-soft">
              Check that MONGO_URI in the .env.local file has your MongoDB URL. If you use MongoDB Atlas, also allow your IP address under Network Access.
            </p>
            <button type="button" onClick={load} className="min-h-12 bg-accent px-7 font-bold text-black hover:brightness-110">Try again</button>
          </div>
        ) : (
          <p role="status" className="text-soft">Loading your notebook…</p>
        )}
      </main>
    );
  }
  return <NotebookContext.Provider value={value}>{children}</NotebookContext.Provider>;
}

export function useNotebook() {
  const notebook = useContext(NotebookContext);
  if (!notebook) throw new Error("useNotebook must be used inside NotebookProvider");
  return notebook;
}
