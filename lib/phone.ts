import { createHash, timingSafeEqual } from "node:crypto";
import type { Level, Status, Technology, Topic } from "./types";

// Everything the phone app sends goes through here before it is saved.

const STATUSES: Record<Status, true> = { "to-learn": true, learning: true, learned: true };
const LEVELS: Record<Level, true> = { Beginner: true, "Know a little": true, Comfortable: true };

class BadRequest extends Error {}

const hash = (text: string) => createHash("sha256").update(text).digest();

/** Whether the request has the PHONE_CODE from .env.local. When it is not set, nobody gets in. */
function hasCode(request: Request) {
  const code = process.env.PHONE_CODE;
  const sent = request.headers.get("authorization")?.replace(/^Bearer /, "");
  return Boolean(code && sent && timingSafeEqual(hash(sent), hash(code)));
}

/** Runs `handle` only if the request has the right code, and answers with what it returns. */
export async function answer(request: Request, handle: () => Promise<unknown>) {
  if (!hasCode(request)) return Response.json({ error: "Wrong code" }, { status: 401 });
  try {
    return Response.json((await handle()) ?? {});
  } catch (error) {
    if (error instanceof BadRequest) return Response.json({ error: error.message }, { status: 400 });
    console.error(error);
    return Response.json({ error: "Could not read or save the data" }, { status: 503 });
  }
}

function check(ok: boolean, message: string): asserts ok {
  if (!ok) throw new BadRequest(message);
}

const isDay = (value: unknown) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
const isFilled = (value: unknown) => typeof value === "string" && value.trim() !== "";
const isNumber = (value: unknown) => typeof value === "number" && Number.isFinite(value);

const fieldsOf = (value: unknown) => (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;

/** The fields that are set, so that saving does not write empty ones */
const onlySet = <T extends object>(fields: T) => Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined)) as T;

export function readId(id: string) {
  check(/^[0-9a-f]{24}$/i.test(id), "Not an id");
  return id;
}

export function readTopic(value: unknown): Omit<Topic, "id"> {
  const { text, label, technologyId, day, status, learnedOn, link, note, size } = fieldsOf(value);
  check(isFilled(text), "The topic has no text");
  check(isDay(day), "The day must be YYYY-MM-DD");
  check(typeof status === "string" && Object.hasOwn(STATUSES, status), "Unknown status");
  check(learnedOn === undefined || isDay(learnedOn), "learnedOn must be YYYY-MM-DD");
  check([label, technologyId, note].every((field) => field === undefined || typeof field === "string"), "Not a text");
  check(link === undefined || (typeof link === "string" && /^https?:\/\//i.test(link)), "The link must start with https://");
  if (size !== undefined) {
    const { columns, height } = fieldsOf(size);
    check(isNumber(height) && (columns === undefined || isNumber(columns)), "Wrong size");
  }
  return onlySet({ text, label, technologyId, day, status, learnedOn, link, note, size } as Omit<Topic, "id">);
}

export function readTechnology(value: unknown): Omit<Technology, "id"> {
  const { name, goal, level, color } = fieldsOf(value);
  check(isFilled(name), "The technology has no name");
  check(typeof goal === "string", "The technology has no goal");
  check(typeof level === "string" && Object.hasOwn(LEVELS, level), "Unknown level");
  check(typeof color === "string" && /^#[0-9a-f]{6}$/i.test(color), "Wrong color");
  return { name, goal, level, color } as Omit<Technology, "id">;
}
