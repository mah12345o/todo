"use client";

import Link from "next/link";
import { ProgressBar } from "@/components/progress-bar";
import { useNotebook } from "@/lib/notebook";
import { progressOf } from "@/lib/progress";
import { useWindows } from "@/lib/windows";

export default function TechnologiesPage() {
  const { technologies, topics } = useNotebook();
  const { openTechnology } = useWindows();

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[34px] leading-tight font-semibold">My technologies</h1>
        <button type="button" onClick={openTechnology} className="min-h-12 border-2 border-ink px-5 font-bold hover:bg-field">Add a technology</button>
      </div>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-6">
        {technologies.map((technology) => {
          const progress = progressOf(topics, technology.id);
          return (
            <li key={technology.id}>
              <Link href={`/technologies/${technology.id}`} className="flex h-full flex-col border border-line bg-panel hover:border-[#6e6e6e]">
                <span className="flex h-[52px] items-center gap-3 border-b border-line bg-strip px-[22px] text-[19px] font-bold" style={{ color: technology.color }}>
                  <span className="size-3 shrink-0" style={{ backgroundColor: technology.color }} />
                  <span className="truncate">{technology.name}</span>
                </span>
                <span className="flex grow flex-col gap-3 px-[22px] pt-[18px] pb-[22px]">
                  <span className="min-h-[55px] text-[17px] leading-snug font-medium">{technology.goal}</span>
                  <span className="mt-auto flex justify-between text-soft"><span>{technology.level}</span><span>{progress.label}</span></span>
                  <ProgressBar value={progress.percent} color={technology.color} />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
