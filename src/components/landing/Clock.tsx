"use client";

import { useLocale } from "next-intl";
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
// English: "NOVEMBER 25 2026" — month in full, no comma. Other languages: their own natural order and
// month name via Intl (e.g. "25 NOVEMBRE 2026", "25. NOVEMBER 2026", "2026年11月25日"), uppercased, no commas.
const dateText = (d: Date, locale: string) =>
  locale === "en"
    ? `${new Intl.DateTimeFormat("en", { month: "long" }).format(d).toUpperCase()} ${d.getDate()} ${d.getFullYear()}`
    : new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" })
        .format(d)
        .replace(/,/g, "")
        .toLocaleUpperCase(locale);

/**
 * Clock (Components: Clock): live HH:MM:SS; press toggles today's date written out, with a quick fade.
 * Colour states like the other left-column links: muted → ink on hover → active on press (William 2026-11-25).
 */
export function Clock() {
  const date = useSyncExternalStore(
    subscribe,
    () => now,
    () => null, // server: render nothing (no server/client time mismatch)
  );
  const [showDate, setShowDate] = useState(false);
  const locale = useLocale();

  return (
    <button
      type="button"
      onClick={() => setShowDate((v) => !v)}
      className="text-serifs link-states relative block cursor-pointer whitespace-nowrap text-left text-muted"
      aria-pressed={showDate}
    >
      {/* Both labels stay mounted and crossfade; the hidden one doesn't take space. */}
      <span className="clock-fade block" data-visible={!showDate} aria-hidden={showDate}>
        {date ? timeText(date) : " "}
      </span>
      <span className="clock-fade absolute left-0 top-0" data-visible={showDate} aria-hidden={!showDate}>
        {date ? dateText(date, locale) : ""}
      </span>
    </button>
  );
}
