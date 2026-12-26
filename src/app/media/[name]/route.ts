import { readFile } from "node:fs/promises";
import path from "node:path";
import { dataDir } from "@/lib/store/local";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif" };

/** Serves images uploaded in local mode. Names are generated, so anything else is refused. */
export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const match = /^[0-9a-f-]{36}\.(jpg|png|webp|avif)$/.exec(name);
  if (!match) return new Response("Not found", { status: 404 });
  try {
    const bytes = await readFile(path.join(dataDir(), "uploads", name));
    return new Response(new Uint8Array(bytes), {
      headers: { "Content-Type": TYPES[match[1]], "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
