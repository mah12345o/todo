"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FlowPreview } from "@/components/flow-preview";
import { TrashIcon } from "@/components/icons";
import { createFlow, listFlows, removeFlow } from "@/lib/actions";
import { nearDate, toKey } from "@/lib/dates";
import { SAVE_ERROR } from "@/lib/notebook";
import type { Flow } from "@/lib/types";

export default function FlowsPage() {
  const router = useRouter();
  const [flows, setFlows] = useState<Flow[]>();
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    listFlows().then(setFlows, () => setError("Could not load your flows from MongoDB. Check the connection and open this page again."));
  }, []);

  async function create() {
    setCreating(true);
    try {
      router.push(`/flows/${await createFlow()}`);
    } catch {
      setCreating(false);
      setError(SAVE_ERROR);
    }
  }

  async function remove({ id, name }: Flow) {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await removeFlow(id);
      setFlows((all) => all?.filter((f) => f.id !== id));
    } catch {
      setError(SAVE_ERROR);
    }
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[34px] leading-tight font-semibold">My flows</h1>
        <button type="button" disabled={creating} onClick={create} className="min-h-12 border-2 border-ink px-5 font-bold hover:bg-field disabled:opacity-60">New flow</button>
      </div>
      {error && <p role="alert" className="mb-6 font-bold text-danger">{error}</p>}
      {!flows && !error && <p role="status" className="py-10 text-center text-soft">Loading your flows…</p>}
      {flows?.length === 0 && <p className="border border-line bg-panel px-6 py-10 text-center text-soft">No flows yet. Press New flow to draw your first one.</p>}
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-6">
        {flows?.map((flow) => (
          <li key={flow.id} className="relative border border-line bg-panel hover:border-edge">
            <Link href={`/flows/${flow.id}`} className="block">
              <span className="block border-b border-line bg-bar">
                <FlowPreview steps={flow.steps} lines={flow.lines} />
              </span>
              <span className="block py-3 pr-16 pl-5">
                <span className="block truncate text-[19px] font-bold">{flow.name}</span>
                <span className="text-[15px] text-soft">{nearDate(toKey(new Date(flow.changedAt)))}</span>
              </span>
            </Link>
            <button type="button" title="Delete" aria-label={`Delete: ${flow.name}`} onClick={() => remove(flow)} className="absolute right-3 bottom-4 grid size-11 place-items-center text-soft hover:bg-field hover:text-ink">
              <TrashIcon />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
