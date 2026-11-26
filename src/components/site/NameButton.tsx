"use client";

import { useSiteUI } from "./SiteUI";

/** WILLIAM_WALLACE_DYACK — pressing it replays the opening loader and returns to the landing. */
export function NameButton({ className = "" }: { className?: string }) {
  const { goHome } = useSiteUI();
  return (
    <button type="button" onClick={goHome} className={`text-serifs cursor-pointer whitespace-nowrap ${className}`} translate="no">
      WILLIAM_WALLACE_DYACK
    </button>
  );
}
