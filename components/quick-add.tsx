"use client";

import { useState } from "react";
import { useWindows } from "@/lib/windows";

/** The one-line form at the top of the day's list. It opens the New topic window with the text filled in. */
export function QuickAdd({ day, placeholder }: { day: string; placeholder: string }) {
  const { openTopic } = useWindows();
  const [text, setText] = useState("");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        openTopic({ text: text.trim(), day });
        setText("");
      }}
      className="flex flex-wrap gap-2 border-b border-line px-5 py-4"
    >
      <input
        aria-label={placeholder}
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={placeholder}
        className="h-11 min-w-0 flex-[1_1_260px] bg-field px-4 placeholder:text-soft"
      />
      <button type="submit" className="ml-auto h-11 bg-accent px-[22px] text-[15px] font-semibold text-black hover:brightness-110">Add</button>
    </form>
  );
}
