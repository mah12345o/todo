"use server";

import { ObjectId } from "mongodb";
import { database } from "./mongodb";
import type { Flow, NotebookData, Technology, Topic } from "./types";

const topics = () => database().collection<Omit<Topic, "id">>("topics");
const technologies = () => database().collection<Omit<Technology, "id">>("technologies");
const flows = () => database().collection<Omit<Flow, "id">>("flows");

export async function loadNotebook(): Promise<NotebookData> {
  // _id grows with time, so this is the order they were added in
  const [topicList, technologyList] = await Promise.all([
    topics().find().sort({ _id: 1 }).toArray(),
    technologies().find().sort({ _id: 1 }).toArray(),
  ]);
  return {
    topics: topicList.map(({ _id, ...topic }) => ({ ...topic, id: _id.toString() })),
    technologies: technologyList.map(({ _id, ...technology }) => ({ ...technology, id: _id.toString() })),
  };
}

/** Returns the id of the new topic */
export async function createTopic(topic: Omit<Topic, "id">) {
  const { insertedId } = await topics().insertOne({ ...topic });
  return insertedId.toString();
}

/** Also brings back a deleted topic, for Undo */
export async function saveTopic({ id, ...topic }: Topic) {
  await topics().replaceOne({ _id: new ObjectId(id) }, topic, { upsert: true });
}

export async function removeTopic(id: string) {
  await topics().deleteOne({ _id: new ObjectId(id) });
}

/** Returns the id of the new technology */
export async function createTechnology(technology: Omit<Technology, "id">) {
  const { insertedId } = await technologies().insertOne({ ...technology });
  return insertedId.toString();
}

/** All the flows, the last changed first */
export async function listFlows(): Promise<Flow[]> {
  const list = await flows().find().sort({ changedAt: -1 }).toArray();
  return list.map(({ _id, ...flow }) => ({ ...flow, id: _id.toString() }));
}

/** Returns null if there is no such flow */
export async function loadFlow(id: string): Promise<Flow | null> {
  const found = await flows().findOne({ _id: new ObjectId(id) });
  if (!found) return null;
  const { _id, ...flow } = found;
  return { ...flow, id: _id.toString() };
}

/** Returns the id of the new, empty flow */
export async function createFlow() {
  const { insertedId } = await flows().insertOne({ name: "New flow", steps: [], lines: [], changedAt: Date.now() });
  return insertedId.toString();
}

export async function saveFlow({ id, ...flow }: Omit<Flow, "changedAt">) {
  const { matchedCount } = await flows().updateOne({ _id: new ObjectId(id) }, { $set: { ...flow, changedAt: Date.now() } });
  if (matchedCount === 0) throw new Error("This flow was deleted");
}

export async function removeFlow(id: string) {
  await flows().deleteOne({ _id: new ObjectId(id) });
}
