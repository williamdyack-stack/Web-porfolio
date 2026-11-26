"use client";

import { useLayoutEffect, useRef } from "react";
import { Link } from "@/i18n/navigation";

/**
 * "page / not found" (404 NOT FOUND 274:377, text 274:396): the EMAIL-flash style (Unica Bold 400/321 at 1440,
 * −7%), centred, from 32px below the top. In English it fits as designed; longer translations (and short windows)
 * would spill past the screen or into the email line, so the size steps down until it fits.
 */
export function NotFoundText({ text, homeLabel }: { text: string; homeLabel: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      el.style.fontSize = "";
      // Room: the screen width less a 16px margin each side, and down to the email line.
      const limit = document.querySelector("[data-nf-bottom]")?.getBoundingClientRect().top ?? innerHeight;
      const range = document.createRange();
      range.selectNodeContents(el);
      const spills = () => {
        const r = range.getBoundingClientRect(); // the text itself: catches long words running off the sides
        return r.left < 16 || r.right > innerWidth - 16 || el.getBoundingClientRect().bottom > limit;
      };
      let size = parseFloat(getComputedStyle(el).fontSize);
      while (size > 24 && spills()) {
        size *= 0.95;
        el.style.fontSize = `${size}px`;
      }
    };
    fit();
    // Re-fit once web fonts arrive (the Japanese kit loads after hydration) and on resize.
    document.fonts?.addEventListener("loadingdone", fit);
    addEventListener("resize", fit);
    return () => {
      document.fonts?.removeEventListener("loadingdone", fit);
      removeEventListener("resize", fit);
    };
  }, [text]);

  const [first, ...rest] = text.split("\n");
  return (
    <h1 ref={ref} className="not-found-text text-email-flash w-full text-center text-ink">
      {/* The way home (William 2026-11-26): the whole phrase links to the landing. */}
      <Link href="/" aria-label={`${text.replace("\n", " ")} — ${homeLabel}`}>
        {first}
        {rest.map((line) => (
          <span key={line}>
            <br />
            {line}
          </span>
        ))}
      </Link>
    </h1>
  );
}
