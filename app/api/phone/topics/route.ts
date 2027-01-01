import { createTopic } from "@/lib/actions";
import { answer, readTopic } from "@/lib/phone";

export async function POST(request: Request) {
  return answer(request, async () => ({ id: await createTopic(readTopic(await request.json().catch(() => null))) }));
}
