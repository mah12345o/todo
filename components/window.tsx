"use client";

import { useEffect, useRef, useState } from "react";
import { CloseIcon, NotebookIcon } from "./icons";

/** A pop-up window. Drag it by its title strip; Escape closes it. */
export function Window({
  title,
  submitLabel,
  error,
  onSubmit,
  onClose,
  children,
}: {
  title: string;
  submitLabel: string;
  error?: string;
  onSubmit: () => void | Promise<void>;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    // showModal() focuses the Close button, so move to the first field
    element?.querySelector("input")?.focus();
    return () => element?.close();
  }, []);

  function drag(event: React.PointerEvent) {
    if (!start.current) return;
    const limit = window.innerWidth / 2 - 40;
    setOffset({
      x: Math.max(-limit, Math.min(limit, event.clientX - start.current.x)),
      y: Math.max(-56, Math.min(window.innerHeight - 120, event.clientY - start.current.y)),
    });
  }

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
      className="mx-auto mt-14 max-h-[calc(100dvh-7rem)] w-[calc(100%-2rem)] max-w-[600px] animate-open overflow-y-auto border border-card-line bg-panel text-ink shadow-2xl"
    >
      <form
        noValidate
        onSubmit={async (event) => {
          event.preventDefault();
          if (saving) return;
          setSaving(true);
          await onSubmit();
          setSaving(false);
        }}
      >
        <div
          onPointerDown={(event) => {
            if ((event.target as HTMLElement).closest("button")) return;
            start.current = { x: event.clientX - offset.x, y: event.clientY - offset.y };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={drag}
          onPointerUp={() => (start.current = null)}
          className="flex h-11 touch-none items-center gap-2.5 border-b border-line bg-strip pl-3.5 select-none"
        >
          <NotebookIcon className="size-[18px] text-[#FFE14D]" />
          <h2 className="flex-1 text-[15px] font-medium">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="grid h-full w-12 place-items-center hover:bg-[#C42B3A]">
            <CloseIcon className="size-4" />
          </button>
        </div>

        <div className="flex flex-col gap-5 px-7 pt-6 pb-7">
          {children}
          {error && <p role="alert" className="font-bold text-danger">{error}</p>}
        </div>

        <div className="flex justify-end gap-3 border-t border-line bg-strip px-7 py-4">
          <button type="button" onClick={onClose} className="min-h-12 px-5 font-semibold hover:bg-field">Cancel</button>
          <button type="submit" disabled={saving} className="min-h-12 bg-accent px-7 font-bold text-black hover:brightness-110 disabled:opacity-60">{saving ? "Saving…" : submitLabel}</button>
        </div>
      </form>
    </dialog>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 font-semibold">
      {label}
      {children}
    </label>
  );
}

export const fieldStyle = "w-full bg-field px-4 font-medium text-ink placeholder:text-soft";
