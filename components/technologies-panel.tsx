"use client";

import Link from "next/link";
import { useState } from "react";
import { useNotebook } from "@/lib/notebook";
import { progressOf } from "@/lib/progress";
import { useWindows } from "@/lib/windows";
import { DownIcon, MinusIcon } from "./icons";
import { Panel } from "./panel";
import { ProgressBar } from "./progress-bar";

export function TechnologiesPanel() {
  const { technologies, topics } = useNotebook();
  const { openTechnology } = useWindows();
  const [open, setOpen] = useState(true);

  return (
    <Panel
      title="My technologies"
      className="flex-[1_1_260px]"
      aside={
        <button type="button" aria-expanded={open} aria-label="Show or hide my technologies" onClick={() => setOpen(!open)} className="-mr-5 grid h-full w-11 place-items-center hover:bg-field">
          {open ? <MinusIcon className="size-4" /> : <DownIcon className="size-4" />}
        </button>
      }
    >
      {open && (
        <div className="px-[18px] pt-1 pb-[18px]">
          <ul>
            {technologies.map((technology) => {
              const progress = progressOf(topics, technology.id);
              return (
                <li key={technology.id} className="border-b border-line">
                  <Link href={`/technologies/${technology.id}`} className="flex flex-col gap-2 py-3.5">
                    <span className="flex justify-between gap-3">
                      <span className="text-lg font-bold" style={{ color: technology.color }}>{technology.name}</span>
                      <span className="text-soft">{progress.label}</span>
                    </span>
                    <ProgressBar value={progress.percent} color={technology.color} />
                  </Link>
                </li>
              );
            })}
          </ul>
          <button type="button" onClick={openTechnology} className="mt-4 min-h-12 w-full border-2 border-dashed border-[#6e6e6e] font-bold hover:border-accent">
            Add a technology
          </button>
        </div>
      )}
    </Panel>
  );
}
