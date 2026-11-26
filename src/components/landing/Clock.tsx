"use client";

import { useState, useSyncExternalStore } from "react";

// One shared ticking store, aligned to the start of each second. Client-only (visitor's own time zone).
let now: Date | null = null;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;

function tick() {
  now = new Date();
  listeners.forEach((l) => l());
  timer = setTimeout(tick, 1000 - (Date.now() % 1000));
}

// Background tabs throttle timers; resync to the real second as soon as the tab is visible again.
function onVisible() {
  if (document.visibilityState === "visible") {
    clearTimeout(timer);
    tick();
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (listeners.size === 1) {
    tick();
    document.addEventListener("visibilitychange", onVisible);
  }
  return () => {
    listeners.delete(cb);
    if (listeners.size === 0) {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    }
  };
}

const pad = (n: number) => String(n).padStart(2, "0");
const timeText = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
// "NOVEMBER 25 2026" — month in full, no comma. Month name follows the page language (step 8).
const dateText = (d: Date, locale = "en") =>
  `${new Intl.DateTimeFormat(locale, { month: "long" }).format(d).toUpperCase()} ${d.getDate()} ${d.getFullYear()}`;

/** Clock (Components: Clock): live HH:MM:SS; press toggles today's date written out, with a quick fade. */
export function Clock() {
  const date = useSyncExternalStore(
    subscribe,
    () => now,
    () => null, // server: render nothing (no server/client time mismatch)
  );
  const [showDate, setShowDate] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setShowDate((v) => !v)}
      className="text-serifs relative block cursor-pointer whitespace-nowrap text-left"
      aria-pressed={showDate}
    >
      {/* Both labels stay mounted and crossfade; the hidden one doesn't take space. */}
      <span className="clock-fade block" data-visible={!showDate} aria-hidden={showDate}>
        {date ? timeText(date) : " "}
      </span>
      <span className="clock-fade absolute left-0 top-0" data-visible={showDate} aria-hidden={!showDate}>
        {date ? dateText(date) : ""}
      </span>
    </button>
  );
}
