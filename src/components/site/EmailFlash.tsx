"use client";

import { useSiteUI } from "./SiteUI";

/**
 * EMAIL_COPIED_FLASH (DESKTOP / EMAIL_COPIED 280:2): giant "EMAIL / COPIED" over the page, no background,
 * ignores clicks. ONE hard blink — on instantly, ~280ms, off instantly (photosensitivity: one flash, ≤ 0.5 s).
 * Reduced motion: a soft fade in/out instead. Remounts per blink (key) so each press plays exactly once.
 */
export function EmailFlash() {
  const { flashId, endFlash } = useSiteUI();
  if (flashId === 0) return null;
  return (
    <div
      key={flashId}
      aria-hidden
      className="email-flash pointer-events-none fixed inset-0 z-[70] flex items-center justify-center"
      onAnimationEnd={endFlash}
    >
      <p className="text-email-flash text-center text-ink" translate="no">
        EMAIL
        <br />
        COPIED
      </p>
    </div>
  );
}
