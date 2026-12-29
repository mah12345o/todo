import { lookup } from "node:dns/promises";
import { BlockList } from "node:net";
import { parse } from "node-html-parser";
import type { Preview } from "@/lib/types";

// Addresses inside this computer or its network. A saved link must not make the server open those.
const inside = new BlockList();
for (const [address, bits] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.168.0.0", 16]] as const) {
  inside.addSubnet(address, bits, "ipv4");
}
for (const [address, bits] of [["::", 127], ["fc00::", 7], ["fe80::", 10]] as const) inside.addSubnet(address, bits, "ipv6");

async function isPublic(url: URL) {
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  const addresses = await lookup(url.hostname, { all: true });
  return addresses.every(({ address, family }) => !inside.check(address, family === 6 ? "ipv6" : "ipv4"));
}

/** Follows redirects one by one, so that each address is checked. */
async function openPage(url: URL) {
  const signal = AbortSignal.timeout(8000);
  for (let redirects = 0; redirects < 6; redirects++) {
    if (!(await isPublic(url))) return null;
    const response = await fetch(url, {
      signal,
      redirect: "manual",
      headers: { "User-Agent": "Mozilla/5.0 (compatible; LinkPreview/1.0)", Accept: "text/html" },
    });
    const next = response.status >= 300 && response.status < 400 && response.headers.get("location");
    if (!next) return { url, response };
    url = new URL(next, url);
  }
  return null;
}

async function readPreview(link: string): Promise<Preview | null> {
  const page = await openPage(new URL(link));
  if (!page?.response.ok || !page.response.headers.get("content-type")?.includes("text/html")) return null;

  const html = parse(await page.response.text());
  const meta = (...names: string[]) =>
    names
      .map((name) => html.querySelector(`meta[property="${name}"], meta[name="${name}"]`)?.getAttribute("content")?.trim())
      .find(Boolean);

  const title = meta("og:title", "twitter:title") ?? html.querySelector("title")?.text.trim();
  if (!title) return null;
  const image = meta("og:image", "twitter:image");
  return {
    title,
    image: image && URL.canParse(image, page.url) ? new URL(image, page.url).href : undefined,
  };
}

/** The title and picture of a web page. null when the page does not give them. */
export async function GET(request: Request) {
  const link = new URL(request.url).searchParams.get("url") ?? "";
  // A page that is down, too slow or not a real address has no preview
  const preview = await readPreview(link).catch(() => null);
  // The browser keeps a found preview for a day
  return Response.json(preview, { headers: { "Cache-Control": preview ? "private, max-age=86400" : "no-store" } });
}
