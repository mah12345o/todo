import { loadNotebook } from "@/lib/actions";
import { answer } from "@/lib/phone";

/** All topics and technologies, for the phone app */
export async function GET(request: Request) {
  return answer(request, loadNotebook);
}
