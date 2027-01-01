"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useWindows } from "@/lib/windows";
import { NotebookIcon } from "./icons";

const PAGES = [
  { href: "/", label: "Today" },
  { href: "/what-i-did", label: "What I did" },
  { href: "/technologies", label: "Technologies" },
  { href: "/flows", label: "Flows" },
];

export function Header() {
  const pathname = usePathname();
  const { openTopic } = useWindows();

  // On a technology's own page, a new topic starts with that technology selected
  const technologyId = pathname.match(/^\/technologies\/(.+)$/)?.[1];

  return (
    <div className="mb-6 border-b border-line bg-bar">
      <header className="mx-auto flex max-w-[1392px] flex-wrap items-center gap-x-7 gap-y-3 px-6 py-2.5">
        <Link href="/" className="flex items-center gap-2.5 text-[22px] font-bold tracking-tight">
          <NotebookIcon className="size-[22px] text-[#FFE14D]" />
          Daily Notebook
        </Link>
        <nav aria-label="Main" className="flex grow flex-wrap gap-1">
          {PAGES.map(({ href, label }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center px-4 font-semibold whitespace-nowrap ${
                  active ? "bg-field text-white" : "text-soft hover:text-ink"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <button type="button" onClick={() => openTopic({ technologyId })} className="min-h-12 bg-accent px-5 font-bold text-black hover:brightness-110">
          Add topic
        </button>
      </header>
    </div>
  );
}
