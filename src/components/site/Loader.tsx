"use client";

/**
 * Opening loader — DESKTOP / LOADING_01, _02, _03 (293:397, 293:442, 293:444).
 * WILLIAM → WALLACE → DYACK, ~333ms each with hard cuts (no fades), 1 s in total, then a hard cut to the landing.
 * Pure CSS (`site-loader` in globals.css) so it plays from the first paint, before hydration.
 * Once per visit: LOADER_SCRIPT (in <head>) hides it before paint when it has already played in this tab
 * or when the visitor prefers reduced motion. `played` stops it replaying when the root layout re-renders
 * client-side (e.g. switching language).
 */
let played = false;

export const LOADER_KEY = "wwd-loader-played";
/**
 * Runs before first paint, after the Adobe Fonts stylesheet (so the @font-face rules exist):
 * - already played in this tab, or reduced motion → `no-loader` (hidden);
 * - otherwise `loader-wait` holds the loader on plain white until Unica Bold is ready (max 1.5 s), so the words
 *   never show in a fallback font or as invisible text, then the 1 s sequence plays. Without JS it just plays.
 */
export const LOADER_SCRIPT = `try{var h=document.documentElement;if(sessionStorage.getItem("${LOADER_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches){h.classList.add("no-loader")}else{h.classList.add("loader-wait");var go=function(){h.classList.remove("loader-wait")};(document.fonts&&document.fonts.load?document.fonts.load('700 100px "neue-haas-unica"'):Promise.resolve()).then(go,go);setTimeout(go,1500)}sessionStorage.setItem("${LOADER_KEY}","1")}catch(e){}`;

// Word size and left edge from the frames (at 1440 wide), scaled with the window; all three 325px from the top (of 1117).
const WORDS = [
  { word: "WILLIAM", size: 357, left: 32 },
  { word: "WALLACE", size: 320, left: 32 },
  { word: "DYACK", size: 357, left: 187 },
] as const;

export function Loader() {
  if (played) return null;
  return (
    <div
      className="site-loader fixed inset-0 z-[100] bg-paper"
      aria-hidden
      translate="no"
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) {
          played = true;
          document.documentElement.classList.add("no-loader");
        }
      }}
    >
      {WORDS.map((w) => (
        <p
          key={w.word}
          className="loader-word absolute whitespace-nowrap font-sans font-bold text-ink"
          style={{
            left: `${(w.left / 1440) * 100}vw`,
            top: `${(325 / 1117) * 100}dvh`,
            fontSize: `${(w.size / 1440) * 100}vw`,
            lineHeight: 321 / w.size,
            letterSpacing: "-0.07em",
          }}
        >
          {w.word}
        </p>
      ))}
    </div>
  );
}
