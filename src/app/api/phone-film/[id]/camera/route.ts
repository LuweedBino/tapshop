import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { liveShoot } from "@/lib/phoneShoot";

// The phone page uses the Video Editor's own in-page camera (prompt, 1-2-3-GO, countdown ring), so it
// looks the same as filming inside Build My Video. Only this one editor file is shared, and only while
// the shoot's link is alive; the rest of the editor stays behind the sign-in.
const FILE = resolve(process.cwd(), "vendor/tapshop-studio/video-camera.js");

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await liveShoot((await params).id))) return new Response("Not found", { status: 404 });
  const js = await readFile(FILE, "utf8").catch(() => null);
  if (js === null) return new Response("Not found", { status: 404 });
  return new Response(js, { headers: { "content-type": "text/javascript; charset=utf-8", "cache-control": "private, max-age=600" } });
}
