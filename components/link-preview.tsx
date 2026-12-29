"use client";

import { useEffect, useState } from "react";
import type { Preview } from "@/lib/types";

/** Shows the page behind a link: picture, title and website. Until that is loaded, or if there is none, a plain link. */
export function LinkPreview({ link }: { link: string }) {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    fetch(`/api/preview?url=${encodeURIComponent(link)}`)
      .then((response) => response.json())
      .then(setPreview, () => {}); // no preview: the plain link stays
  }, [link]);

  if (!preview) {
    return (
      <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-8 items-center self-start text-sm font-semibold underline hover:text-accent">
        Open learning link
      </a>
    );
  }

  return (
    <a href={link} target="_blank" rel="noopener noreferrer" className="block border border-[#333] bg-panel hover:border-[#6e6e6e]">
      {preview.image && !imageFailed && (
        <img src={preview.image} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setImageFailed(true)} className="aspect-[1.91] w-full border-b border-[#333] object-cover" />
      )}
      <span className="flex flex-col gap-0.5 px-2 py-1.5">
        <span className="line-clamp-2 text-[13px] leading-snug font-semibold break-words">{preview.title}</span>
        <span className="truncate text-xs text-accent">{new URL(link).hostname.replace(/^www\./, "")}</span>
      </span>
    </a>
  );
}
