"use client";

import { useState } from "react";
import { today } from "@/lib/dates";
import { splitLabels } from "@/lib/labels";
import { SAVE_ERROR, useNotebook } from "@/lib/notebook";
import type { TopicDefaults } from "@/lib/windows";
import { Field, Window, fieldStyle } from "./window";

export function NewTopicWindow({
  defaults,
  onClose,
}: {
  defaults: TopicDefaults;
  onClose: () => void;
}) {
  const { addTopic, editTopic } = useNotebook();
  const { editing } = defaults;
  const [text, setText] = useState(editing?.text ?? defaults.text ?? "");
  const [label, setLabel] = useState(editing?.label ?? "");
  const [link, setLink] = useState(editing?.link ?? "");
  const [note, setNote] = useState(editing?.note ?? "");
  const [error, setError] = useState("");

  async function save() {
    if (!text.trim()) return setError("Write what you want to learn first.");
    const url = link.trim();
    if (url && !/^https?:\/\//i.test(url)) return setError("The link must start with https://");
    const written = { text: text.trim(), label: splitLabels(label).join(", ") || undefined, link: url || undefined, note: note.trim() || undefined };
    try {
      if (editing) await editTopic({ ...editing, ...written });
      else await addTopic({ ...written, technologyId: defaults.technologyId, day: defaults.day ?? today() });
      onClose();
    } catch {
      setError(SAVE_ERROR);
    }
  }

  return (
    <Window title={editing ? "Edit topic" : "New topic"} submitLabel={editing ? "Save" : "Add topic"} error={error} onSubmit={save} onClose={onClose}>
      <Field label="Topic">
        <input autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. useMemo" className={`h-[52px] ${fieldStyle}`} />
      </Field>
      <Field label="Labels, with commas between them (optional)">
        <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="e.g. microservices, api-gateway" className={`h-12 ${fieldStyle}`} />
      </Field>
      <Field label="Description (optional)">
        <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} className={`resize-y py-3 ${fieldStyle}`} />
      </Field>
      <Field label="Learning link (optional)">
        <input type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" className={`h-12 ${fieldStyle}`} />
      </Field>
    </Window>
  );
}
