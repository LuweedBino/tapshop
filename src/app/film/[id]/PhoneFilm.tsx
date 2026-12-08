"use client";

import { useRef, useState } from "react";
import type { ShootScene } from "@/lib/phoneShoot";
import { uploadFile } from "@/lib/upload";

type Sent = { scene: number; name: string };
type State = { kind: "idle" } | { kind: "sending"; percent: number } | { kind: "sent" } | { kind: "error"; message: string };

// The phone's side of "Film on my phone": shows the scene's line and shot, opens the phone's own
// camera app (file input with `capture`), and sends the clip to the computer through the Vault.
export function PhoneFilm({ id, scenes, start }: { id: string; scenes: ShootScene[]; start: number }) {
  const [i, setI] = useState(start);
  const [state, setState] = useState<State>({ kind: "idle" });
  const [sent, setSent] = useState<Sent[]>([]);
  const camera = useRef<HTMLInputElement>(null);
  const library = useRef<HTMLInputElement>(null);
  const s = scenes[i];
  const sending = state.kind === "sending";

  async function send(file: File | undefined) {
    if (!file) return;
    setState({ kind: "sending", percent: 0 });
    try {
      const ext = (file.name.match(/\.[a-z0-9]{2,5}$/i)?.[0] ?? (file.type.includes("quicktime") ? ".mov" : ".mp4")).toLowerCase();
      const name = `Scene ${i + 1} take ${sent.filter((x) => x.scene === i).length + 1}${ext}`;
      const named = new File([file], name, { type: file.type || "video/mp4" });
      const key = await uploadFile(named, "private", (percent) => setState({ kind: "sending", percent }), {
        start: `/api/phone-film/${id}/upload`,
        blob: `/api/phone-film/${id}/blob`,
      });
      const res = await fetch(`/api/phone-film/${id}/done`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ scene: i, key, name, contentType: named.type, size: named.size }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Couldn't send it. Please try again.");
      setSent((l) => [...l, { scene: i, name }]);
      setState({ kind: "sent" });
    } catch (e) {
      setState({ kind: "error", message: e instanceof Error ? e.message : "Couldn't send it. Please try again." });
    }
  }

  const pick = (to: number) => {
    if (sending) return;
    setI(to);
    setState({ kind: "idle" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const doneHere = sent.filter((x) => x.scene === i).length;

  return (
    <main className="min-h-dvh bg-[#0e0e11] pb-10 text-white">
      <header className="sticky top-0 z-10 border-b border-white/10 bg-[#0e0e11]/95 px-4 pb-3 pt-4 backdrop-blur">
        <p className="text-xs font-bold uppercase tracking-wide text-pink-400">📱 Film on my phone</p>
        <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
          {scenes.map((x, j) => {
            const has = sent.some((t) => t.scene === j);
            return (
              <button
                key={j}
                type="button"
                onClick={() => pick(j)}
                disabled={sending}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-semibold ${j === i ? "border-pink-500 bg-pink-500 text-white" : "border-white/20 text-white/80"}`}
              >
                {has ? "✓ " : ""}Scene {j + 1}
              </button>
            );
          })}
        </div>
      </header>

      <section className="px-4 pt-5">
        <p className="text-sm font-bold text-pink-400">
          Scene {i + 1} of {scenes.length}
          {s.label ? ` · ${s.label}` : ""}
        </p>
        {s.talk ? (
          <>
            <p className="mt-3 text-xs font-bold uppercase tracking-wide text-white/60">🗣️ Say this to the camera</p>
            <p className="mt-1 text-2xl font-bold leading-snug">{s.line || s.say}</p>
          </>
        ) : (
          <>
            <p className="mt-3 text-xs font-bold uppercase tracking-wide text-white/60">🎥 Film this</p>
            <p className="mt-1 text-xl font-bold leading-snug">{s.shot || s.line}</p>
            {s.say ? (
              <div className="mt-3 rounded-2xl border-2 border-pink-500/70 bg-pink-500/10 p-3">
                <p className="text-xs font-bold uppercase tracking-wide text-pink-300">What you&apos;ll say over it</p>
                <p className="mt-1 text-base">{s.say}</p>
              </div>
            ) : null}
          </>
        )}
        {s.secs > 0 ? (
          <p className="mt-3 text-base font-semibold text-pink-400">
            ⏱️ About {Math.ceil(s.secs)} seconds <span className="font-normal text-white/60">· a little extra is fine</span>
          </p>
        ) : null}

        <input ref={camera} type="file" accept="video/*" capture={s.talk ? "user" : "environment"} hidden onChange={(e) => { send(e.target.files?.[0]); e.target.value = ""; }} />
        <input ref={library} type="file" accept="video/*" hidden onChange={(e) => { send(e.target.files?.[0]); e.target.value = ""; }} />

        {state.kind === "sending" ? (
          <div className="mt-6 rounded-2xl border border-white/15 p-4">
            <p className="font-bold">📤 Sending to your computer… {state.percent}%</p>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-r from-pink-500 to-rose-500 transition-all" style={{ width: `${state.percent}%` }} />
            </div>
            <p className="mt-2 text-sm text-white/60">Keep this page open until it&apos;s done.</p>
          </div>
        ) : state.kind === "sent" ? (
          <div className="mt-6 rounded-2xl border-2 border-green-500 bg-green-500/10 p-4">
            <p className="text-lg font-bold">✅ Sent! It&apos;s in scene {i + 1} on your computer.</p>
            <p className="mt-1 text-sm text-white/70">It&apos;s also saved in your Media Vault, in “📱 Phone takes”.</p>
            <div className="mt-4 grid gap-2">
              {i < scenes.length - 1 ? (
                <button type="button" onClick={() => pick(i + 1)} className="rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 py-4 text-lg font-bold">
                  Next: scene {i + 2} →
                </button>
              ) : (
                <p className="rounded-2xl border border-white/15 p-3 text-center font-semibold">🎉 That was the last scene. Go back to your computer and tap Next.</p>
              )}
              <button type="button" onClick={() => camera.current?.click()} className="rounded-2xl border-2 border-pink-500 py-3 font-bold text-pink-400">
                🎬 Film another take
              </button>
            </div>
          </div>
        ) : (
          <>
            {state.kind === "error" ? <p className="mt-6 rounded-2xl border border-red-500 bg-red-500/10 p-3 font-semibold">⚠️ {state.message}</p> : null}
            <button type="button" onClick={() => camera.current?.click()} className="mt-6 w-full rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 py-5 text-xl font-bold shadow-lg">
              🎬 {doneHere ? "Film another take" : "Lights, camera, action!"}
            </button>
            <p className="mt-2 text-center text-sm text-white/60">Opens your camera. Film, tap ✓ or Use video, and it goes to your computer.</p>
            <button type="button" onClick={() => library.current?.click()} className="mt-4 w-full rounded-2xl border border-white/20 py-3 font-semibold text-white/85">
              📁 Pick a video I already filmed
            </button>
          </>
        )}

        {sent.length ? (
          <div className="mt-8">
            <p className="text-sm font-bold text-white/60">Sent from this phone</p>
            <ul className="mt-2 space-y-1 text-sm">
              {sent.map((t, j) => (
                <li key={j}>✓ {t.name}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>
    </main>
  );
}
