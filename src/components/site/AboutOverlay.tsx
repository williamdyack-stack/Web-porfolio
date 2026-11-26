"use client";

import { useTranslations } from "next-intl";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ProjectMedia } from "@/components/ProjectMedia";
import { portrait } from "@/content/projects";
import { NameButton } from "./NameButton";
import { useRestoreFocus } from "@/lib/useRestoreFocus";
import { useSiteUI } from "./SiteUI";

const SNAP = "cubic-bezier(0.65, 0, 0.35, 1)";
const IN_MS = 300;
const OUT_MS = 200; // exits faster than entrances

/**
 * DESKTOP / ABOUT (224:489). Fades in over whatever is showing (landing, gallery, open project);
 * everything in cols 2–5 is obscured by the frosted glass, the left column stays usable (ABOUT is blue).
 * - Portrait: col 2 on the ABOUT row (one row tall). Tagline: col 3. Text + downloads: col 4 (downloads at the row's bottom).
 * - ESC: col 2, midway between the name and the portrait. A click on any empty space (anywhere on the page,
 *   left column included), ESC, ABOUT again or Escape closes it (fade); text, image and links keep it open.
 */
export function AboutOverlay() {
  const { about, closeAbout } = useSiteUI();
  const t = useTranslations("ui");
  const [mounted, setMounted] = useState(about);
  const ref = useRef<HTMLDivElement>(null);
  const escRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(about);

  if (about && !mounted) setMounted(true);
  useRestoreFocus(mounted);

  // Fade in (skip on first paint when opened by a direct /about link).
  useLayoutEffect(() => {
    if (!about || !ref.current) return;
    if (wasOpen.current) {
      wasOpen.current = false;
      return;
    }
    ref.current.getAnimations().forEach((a) => a.cancel());
    ref.current.animate([{ opacity: 0 }, { opacity: 1 }], { duration: IN_MS, easing: SNAP });
    // Move focus into About only when it was opened from the ABOUT link (keyboard users land on ESC).
    if (document.activeElement?.closest("[data-overlay-trigger]")) escRef.current?.focus({ preventScroll: true });
  }, [about]);

  // Fade out, then unmount.
  useEffect(() => {
    if (about || !mounted || !ref.current) return;
    const anim = ref.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: OUT_MS, easing: SNAP, fill: "forwards" });
    let alive = true;
    anim.finished.then(
      () => alive && setMounted(false),
      () => {},
    );
    return () => {
      alive = false;
    };
  }, [about, mounted]);

  // Escape — or a click on any empty space (the glass or the left column's empty space) — closes About.
  // Text, the portrait, links and buttons (ABOUT, EMAIL, the clock…) keep it open; Escape closes About first,
  // before a project underneath.
  useEffect(() => {
    if (!about) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      closeAbout();
    };
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0) return;
      const t = e.target as Element;
      if (t.closest("[data-about-keep], a, button, [data-overlay='language']")) return;
      if (window.getSelection()?.toString()) return; // finishing a text selection isn't a click on empty space
      closeAbout();
    };
    window.addEventListener("keydown", onKey, { capture: true });
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKey, { capture: true });
      document.removeEventListener("click", onClick);
    };
  }, [about, closeAbout]);

  if (!mounted) return null;

  return (
    <div
      ref={ref}
      data-overlay="about"
      role="dialog"
      aria-modal="false"
      aria-label={t("aboutTitle")}
      className="pointer-events-none fixed inset-0 z-50"
    >
      {/* Frosted "tracing paper" over cols 2–5 (the left column stays clear and usable). */}
      <div className="glass pointer-events-auto absolute inset-y-0 right-0" style={{ left: "calc(var(--col1) + var(--gap))" }} />

      <div className="page-grid pointer-events-none relative h-full" style={{ minHeight: 0 }}>
        {/* Name stays crisp above the glass (decorative duplicate of the landing's h1). */}
        <div className="flex items-start" style={{ gridColumn: 2, gridRow: 2 }}>
          <NameButton className="pointer-events-auto text-ink" />
        </div>

        {/* ESC: col 2, vertically midway between the name and the portrait (≈351px at 1440 × 1117). */}
        <div className="absolute flex" style={{ left: "calc(var(--col1) + var(--gap))", top: "var(--about-esc-y)" }}>
          <button
            ref={escRef}
            type="button"
            data-about-keep
            onClick={closeAbout}
            className="text-serifs link-states pointer-events-auto cursor-pointer text-muted underline"
            translate="no"
          >
            ESC
          </button>
        </div>

        {/* IMAGE / PORTRAIT: col 2, ABOUT row, one row tall — but never wider than column 2 (narrow windows). */}
        <div style={{ gridColumn: 2, gridRow: 3 }}>
          <div
            data-about-keep
            className="pointer-events-auto"
            style={{ width: `min(100%, calc(var(--row) * ${portrait.box[0]} / ${portrait.box[1]}))` }}
          >
            <ProjectMedia media={portrait} sizes="12vw" className="w-full" priority />
          </div>
        </div>

        {/* "Industrial Designer based in Toronto": col 3, ABOUT line. */}
        <div className="flex items-start" style={{ gridColumn: 3, gridRow: 3 }}>
          <p data-about-keep className="text-content-body pointer-events-auto inline-block">
            {t("aboutTagline")}
          </p>
        </div>

        {/* ABOUT_CONTENT: col 4 — text at the top, downloads at the bottom of the ABOUT row. */}
        <div className="flex flex-col items-start justify-between" style={{ gridColumn: 4, gridRow: 3 }}>
          <p data-about-keep className="text-content-body pointer-events-auto" style={{ maxWidth: 259 }}>
            {t("aboutText")}
          </p>
          <div className="flex flex-col items-start">
            <a
              data-about-keep
              href="/files/william-dyack-portfolio.pdf"
              target="_blank"
              rel="noopener"
              className="text-content-body link-states pointer-events-auto text-muted"
            >
              {t("portfolioDownload")}
            </a>
            <a
              data-about-keep
              href="/files/william-dyack-cv.pdf"
              target="_blank"
              rel="noopener"
              className="text-content-body link-states pointer-events-auto text-muted"
            >
              {t("cvDownload")}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
