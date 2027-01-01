import { removeTopic, saveTopic } from "@/lib/actions";
import { answer, readId, readTopic } from "@/lib/phone";

type Context = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Context) {
  return answer(request, async () => {
    const id = readId((await params).id);
    await saveTopic({ ...readTopic(await request.json().catch(() => null)), id });
  });
}

export async function DELETE(request: Request, { params }: Context) {
  return answer(request, async () => removeTopic(readId((await params).id)));
}
