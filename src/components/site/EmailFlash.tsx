"use client";

import { useSiteUI } from "./SiteUI";

/**
 * EMAIL_COPIED_FLASH (DESKTOP / EMAIL_COPIED 280:2): giant "EMAIL / COPIED" over the page, no background,
 * ignores clicks. ONE hard blink — on instantly, ~280ms, off instantly (photosensitivity: one flash, ≤ 0.5 s).
 * Desktop: one block (27.8vw). Mobile (IPHONE / MENU_EMAIL_COPIED): three stacked blocks (29.3vw).
 * Reduced motion: a soft fade in/out instead. Remounts per blink (key) so each press plays exactly once.
 */
export function EmailFlash() {
  const { flashId, endFlash } = useSiteUI();
  if (flashId === 0) return null;
  return (
    <div
      key={flashId}
      aria-hidden
      className="email-flash pointer-events-none fixed inset-0 z-[70]"
      onAnimationEnd={endFlash}
    >
      {/* Desktop: one block centred on the screen. */}
      <div className="desktop-only flex h-full items-center justify-center">
        <p className="text-email-flash text-center text-ink" translate="no">
          EMAIL
          <br />
          COPIED
        </p>
      </div>
      {/* Mobile: three identical blocks — top (bleeding off), middle, bottom (bleeding off) of the visible viewport. */}
      <div className="mobile-only m-flash flex flex-col items-center justify-between overflow-hidden">
        {[0, 1, 2].map((i) => (
          <p key={i} className="text-email-flash-mobile text-center text-ink" translate="no">
            EMAIL
            <br />
            COPIED
          </p>
        ))}
      </div>
    </div>
  );
}
