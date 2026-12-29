"use client";

import { useNotebook } from "@/lib/notebook";

export function Toast() {
  const { toast, undo } = useNotebook();
  return (
    <div role="status" className="fixed bottom-6 left-1/2 z-10 -translate-x-1/2">
      {toast && (
        <div className="flex items-center gap-3 border border-[#3a3a3a] bg-[#2e2e2e] py-1.5 pr-2.5 pl-5 whitespace-nowrap">
          {toast.message}
          {toast.before && <button type="button" onClick={undo} className="min-h-11 px-2.5 font-bold text-accent">Undo</button>}
        </div>
      )}
    </div>
  );
}
