"use server";

import { ObjectId } from "mongodb";
import { database } from "./mongodb";
import type { NotebookData, Technology, Topic } from "./types";

const topics = () => database().collection<Omit<Topic, "id">>("topics");
const technologies = () => database().collection<Omit<Technology, "id">>("technologies");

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
