import { createTechnology } from "@/lib/actions";
import { answer, readTechnology } from "@/lib/phone";

export async function POST(request: Request) {
  return answer(request, async () => ({ id: await createTechnology(readTechnology(await request.json().catch(() => null))) }));
}
