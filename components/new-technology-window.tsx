"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SAVE_ERROR, useNotebook } from "@/lib/notebook";
import { LEVELS, type Level } from "@/lib/types";
import { ChoiceButtons } from "./choice-buttons";
import { Field, Window, fieldStyle } from "./window";

const IDEAS = ["Next.js", "Docker", "AWS", "MySQL"];

export function NewTechnologyWindow({ onClose }: { onClose: () => void }) {
  const { technologies, addTechnology } = useNotebook();
  const router = useRouter();
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const [level, setLevel] = useState<Level>("Beginner");
  const [error, setError] = useState("");

  const isTaken = (value: string) => technologies.some((t) => t.name.toLowerCase() === value.toLowerCase());

  async function save() {
    const cleanName = name.trim();
    if (!cleanName) return setError("Type the technology name first.");
    if (isTaken(cleanName)) return setError("This technology is already added.");
    try {
      const id = await addTechnology({ name: cleanName, goal: goal.trim() || "No goal set yet", level });
      onClose();
      router.push(`/technologies/${id}`);
    } catch {
      setError(SAVE_ERROR);
    }
  }

  return (
    <Window title="New technology" submitLabel="Add" error={error} onSubmit={save} onClose={onClose}>
      <div className="flex flex-col gap-2.5">
        <Field label="What do you want to learn?">
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Type a name" className={`h-[52px] ${fieldStyle}`} />
        </Field>
        <ChoiceButtons
          label="Ideas"
          options={IDEAS.filter((idea) => !isTaken(idea)).map((idea) => ({ value: idea, label: idea }))}
          value={name}
          onChange={setName}
        />
      </div>
      <Field label="What is your goal?">
        <input value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="e.g. Finish one small project" className={`h-[52px] ${fieldStyle}`} />
      </Field>
      <div className="flex flex-col gap-1.5">
        <span className="font-semibold">How well do you know it?</span>
        <ChoiceButtons stretch label="How well do you know it" options={LEVELS.map((l) => ({ value: l, label: l }))} value={level} onChange={setLevel} />
      </div>
    </Window>
  );
}
