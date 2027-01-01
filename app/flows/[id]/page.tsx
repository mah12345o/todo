"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { FlowEditor } from "@/components/flow-editor";
import { loadFlow } from "@/lib/actions";
import type { Flow } from "@/lib/types";

export default function FlowPage() {
  const { id } = useParams<{ id: string }>();
  // undefined until it has been loaded, null if that did not work
  const [flow, setFlow] = useState<Flow | null>();

  useEffect(() => {
    loadFlow(id).then(setFlow, () => setFlow(null));
  }, [id]);

  if (flow) return <FlowEditor key={flow.id} flow={flow} />;
  if (flow === undefined) return <p role="status" className="py-20 text-center text-soft">Opening the flow…</p>;
  return (
    <>
      <Link href="/flows" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">All flows</Link>
      <h1 className="mt-2 text-[32px] font-semibold">Could not open this flow.</h1>
      <p className="mt-2 text-soft">It may have been deleted, or MongoDB cannot be reached.</p>
    </>
  );
}
