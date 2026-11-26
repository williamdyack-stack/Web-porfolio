"use client";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { useRestoreFocus } from "@/lib/useRestoreFocus";
import { useSiteUI } from "./SiteUI";

const SNAP = "cubic-bezier(0.65, 0, 0.35, 1)";
const LEAVE_MS = 400;

/** Each language as its own line and link, in its own name (never translated). */
const LANGUAGES = [
  { code: "en", name: "ENGLISH" },
  { code: "fr", name: "Français" },
  { code: "de", name: "Deutsch" },
  { code: "es", name: "Español" },
  { code: "ja", name: "日本語" },
] as const satisfies readonly { code: Locale; name: string }[];

/**
 * LANGUAGE_PICKER (DESKTOP / LANGUAGE_OPEN 274:312). Jumps on instantly (no animation) over the page with
 * no background; takes clicks while open. Current language blue; others black, grey on hover; pressing one
 * turns it blue, then the whole list slides off to the left (--ease-snap, ~0.4 s). Clicking empty space or
 * Escape closes it the same way. Names stay 202px at every width: cut off at the right, scroll if too tall.
 * Reduced motion: leaves with a fade. Choosing a language switches to the same page in that locale
 * (/fr/…, /de/…; English unprefixed) once the list has left; the choice is remembered in a cookie.
 */
export function LanguagePicker() {
  const { langOpen, setLangOpen } = useSiteUI();
  const t = useTranslations("ui");
  const CURRENT = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [chosen, setChosen] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const leaving = useRef(false);
  useRestoreFocus(langOpen);

  const leave = (code?: string) => {
    if (leaving.current || !listRef.current) return;
    leaving.current = true;
    if (code) setChosen(code);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const anim = listRef.current.animate(
      reduced ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: "translateX(0)" }, { transform: "translateX(-100%)" }],
      { duration: LEAVE_MS, easing: SNAP, fill: "forwards" },
    );
    // Prefetch the translated page while the list leaves, then switch as soon as it's gone.
    const next = code && code !== CURRENT ? (code as Locale) : null;
    if (next) router.prefetch(pathname, { locale: next });
    anim.finished.then(() => {
      leaving.current = false;
      setChosen(null);
      setLangOpen(false);
      if (next) startTransition(() => router.replace(pathname, { locale: next, scroll: false }));
    });
  };

  useEffect(() => {
    if (!langOpen) return;
    listRef.current?.querySelector<HTMLButtonElement>("[aria-current]")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      leave();
    };
    window.addEventListener("keydown", onKey, { capture: true });
    return () => window.removeEventListener("keydown", onKey, { capture: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `leave` only touches refs/setters
  }, [langOpen]);

  if (!langOpen) return null;

  return (
    <div
      data-overlay="language"
      role="dialog"
      aria-modal="true"
      aria-label={t("chooseLanguage")}
      className="fixed inset-0 z-[60] overflow-x-hidden overflow-y-auto overscroll-contain"
      onClick={(e) => {
        if (!(e.target as Element).closest("button")) leave();
      }}
    >
      <div ref={listRef} className="lang-list pb-32">
        {LANGUAGES.map((l) => {
          const current = l.code === CURRENT;
          const blue = chosen ? chosen === l.code : current;
          return (
            <div key={l.code} className="whitespace-nowrap">
              <button
                type="button"
                lang={l.code}
                aria-current={current ? "true" : undefined}
                onClick={() => leave(l.code)}
                className={`lang-size lang-option cursor-pointer text-left ${blue ? "text-active" : "text-ink"}`}
                data-current={current || undefined}
              >
                {l.name}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
