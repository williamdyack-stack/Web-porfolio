"use client";

import { useEffect, useState } from "react";
import { LOADER_WORDS } from "./loaderWords";

/**
 * Opening loader — DESKTOP / LOADING_01, _02, _03 (293:397, 293:442, 293:444).
 * WILLIAM → WALLACE → DYACK, ~333ms each with hard cuts (no fades), 1 s in total, then a hard cut to the page.
 * - The words are vector outlines exported from Figma (no web font → no wait, exact Figma shapes).
 * - Pure CSS timeline (`site-loader` in globals.css), so it plays from the first paint, before hydration.
 * - Once per visit: LOADER_SCRIPT (in <head>) hides it before paint if it already played in this tab, or with
 *   reduced motion. `played` is set as soon as the first loader mounts (playing or skipped), so a root layout
 *   rendered later in the same visit — e.g. after switching language — never shows it again.
 * - Pressing WILLIAM_WALLACE_DYACK replays it (`replayLoader()`), while the site resets to the landing underneath.
 */
let played = false;

export const LOADER_KEY = "wwd-loader-played";
export const LOADER_SCRIPT = `try{var h=document.documentElement;if(sessionStorage.getItem("${LOADER_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches){h.classList.add("no-loader")}sessionStorage.setItem("${LOADER_KEY}","1")}catch(e){}`;

const REPLAY_EVENT = "wwd:replay-loader";

/** Replays the loader (no-op with reduced motion). Returns true if it will play. */
export function replayLoader() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  window.dispatchEvent(new Event(REPLAY_EVENT));
  return true;
}

export function Loader() {
  const [initial, setInitial] = useState(!played);
  const [replay, setReplay] = useState(0); // >0 while a replay is showing (also its remount key)

  useEffect(() => {
    played = true;
    // Skipped before paint (already played in this tab / reduced motion): it never animates, so drop it now.
    // (Can't be decided during render: the class is set by the pre-paint script, after the server HTML.)
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync with the pre-paint script's result
    if (document.documentElement.classList.contains("no-loader")) setInitial(false);
  }, []);

  useEffect(() => {
    const onReplay = () => setReplay((n) => n + 1);
    window.addEventListener(REPLAY_EVENT, onReplay);
    return () => window.removeEventListener(REPLAY_EVENT, onReplay);
  }, []);

  const end = (isReplay: boolean) => {
    if (isReplay) setReplay(0);
    else setInitial(false);
  };

  return (
    <>
      {initial && <Words className="site-loader" onEnd={() => end(false)} />}
      {replay > 0 && <Words key={replay} className="site-loader site-loader-replay" onEnd={() => end(true)} />}
    </>
  );
}

function Words({ className, onEnd }: { className: string; onEnd: () => void }) {
  return (
    <div
      className={`${className} fixed inset-0 z-[100] overflow-hidden bg-paper`}
      aria-hidden
      onAnimationEnd={(e) => e.target === e.currentTarget && onEnd()}
    >
      {LOADER_WORDS.map((w) => (
        <svg
          key={w.word}
          className="loader-word absolute"
          viewBox={`0 0 ${w.viewBox[0]} ${w.viewBox[1]}`}
          style={{
            left: `${(w.x / 1440) * 100}vw`,
            top: `${(w.y / 1117) * 100}dvh`,
            width: `${(w.width / 1440) * 100}vw`,
            height: "auto",
          }}
        >
          <path d={w.d} fill="currentColor" className="text-ink" />
        </svg>
      ))}
    </div>
  );
}
