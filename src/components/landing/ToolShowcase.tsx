"use client";

import { useRef, useState, type KeyboardEvent } from "react";

type Tool = { id: string; title: string; body: string; tags: string[]; alt: string };

// Each picture is a real screen at public/landing/tools/<id>.webp (640×1280, phone size).
const TOOLS: Tool[] = [
  {
    id: "video", title: "Video Editor",
    body: "A full editor that fits in your pocket. Ready-made UGC templates, animated graphics, stickers, smooth zooms and a timeline that feels right on a phone.",
    tags: ["49 templates", "Graphics packs", "MP4 export", "Auto-save"],
    alt: "Video Editor with a product clip, captions on the video, and a timeline of clips, music and text",
  },
  {
    id: "agent", title: "Build My Video with AI",
    body: "Tell it what you're selling. It writes the script, gives you hooks to pick from, films you with a teleprompter and builds the video.",
    tags: ["AI script", "Hooks", "Teleprompter"],
    alt: "Build My Video with AI on the Script step, with a line to say for the hook, the problem and the solution",
  },
  {
    id: "broll", title: "B-roll Builder",
    body: "Drop in your clips. AI sorts them into a story — hook, problem, solution, call to action — and cuts them to the beat.",
    tags: ["10 story templates", "Cuts to the beat"],
    alt: "B-roll Video Maker with clips sorted into hook, problem and solution",
  },
  {
    id: "captions", title: "Auto captions",
    body: "Captions that pop, made right in your browser. Styles, highlights, emoji, and they follow your voiceover.",
    tags: ["Word by word", "Made on your device"],
    alt: "Auto captions with caption styles to choose from, language and speed",
  },
  {
    id: "music", title: "Free music & sound FX",
    body: "Music styles made for creators, plus sound effects. No licences, no copyright strikes. Music dips when you talk.",
    tags: ["78+ music styles", "50 sound effects"],
    alt: "Free music list with a search box and styles such as Scroll-stopper hook and Cozy unboxing",
  },
  {
    id: "design", title: "Design Studio",
    body: "Posts, stories, thumbnails and PDFs at every platform's size. Animated templates, your brand kit, shapes, stickers and multi-page designs.",
    tags: ["Instagram", "TikTok", "YouTube", "Pinterest", "PDF"],
    alt: "Design Studio templates for Instagram stories and TikTok covers",
  },
  {
    id: "photo", title: "Photo Lab",
    body: "Layers, selections, retouching and filters. A real photo editor, no app to install.",
    tags: ["Layers", "Retouching", "Filters"],
    alt: "Photo Lab editing a product photo, with move, crop and selection tools below it",
  },
  {
    id: "reviews", title: "Review showcase",
    body: "Turn screenshots of real reviews into a scroll-stopping video in seconds. Made for affiliates.",
    tags: ["Paste screenshots", "Animated"],
    alt: "Video Editor showing a sample review card with five stars over a product video",
  },
  {
    id: "vault", title: "Media Vault",
    body: "Every clip, design and project, saved in one private place and ready to use anywhere.",
    tags: ["Private", "Folders", "Search"],
    alt: "Media Vault with a search box, folders and a list of videos and pictures",
  },
];

export function ToolShowcase() {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLDivElement>(null);

  function pick(i: number, focus = false) {
    setActive(i);
    const box = list.current;
    const tab = box?.children[i] as HTMLElement | undefined;
    if (!box || !tab) return;
    if (focus) tab.focus({ preventScroll: true });
    // On phones the names are one sideways row. Moving only that row keeps the page itself still.
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ left: tab.offsetLeft - (box.clientWidth - tab.offsetWidth) / 2, behavior: calm ? "auto" : "smooth" });
  }

  function onKeyDown(e: KeyboardEvent) {
    const last = TOOLS.length - 1;
    const to =
      e.key === "ArrowRight" || e.key === "ArrowDown" ? (active === last ? 0 : active + 1)
      : e.key === "ArrowLeft" || e.key === "ArrowUp" ? (active === 0 ? last : active - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : null;
    if (to === null) return;
    e.preventDefault();
    pick(to, true);
  }

  return (
    <div className="lp-show" data-reveal>
      <div ref={list} className="lp-show-tabs" role="tablist" aria-label="Tools in the Studio" onKeyDown={onKeyDown}>
        {TOOLS.map((t, i) => (
          <button
            key={t.id} type="button" role="tab" id={`tool-tab-${t.id}`} aria-controls={`tool-${t.id}`}
            aria-selected={i === active} tabIndex={i === active ? 0 : -1} onClick={() => pick(i)}
          >
            {t.title}
          </button>
        ))}
      </div>
      <div className="lp-show-stage">
        {TOOLS.map((t, i) => (
          <div key={t.id} role="tabpanel" id={`tool-${t.id}`} aria-labelledby={`tool-tab-${t.id}`} className={`lp-show-panel${i === active ? " is-on" : ""}`}>
            <div className="lp-show-copy">
              <h3>{t.title}</h3>
              <p>{t.body}</p>
              <ul className="lp-tags">
                {t.tags.map((g) => <li key={g}>{g}</li>)}
              </ul>
            </div>
            <div className="lp-show-phone">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/landing/tools/${t.id}.webp`} alt={t.alt} width={640} height={1280} loading="lazy" decoding="async" />
            </div>
          </div>
        ))}
      </div>
      <p className="lp-show-note">Real TapShopUGC screens, shown with a sample product.</p>
    </div>
  );
}
