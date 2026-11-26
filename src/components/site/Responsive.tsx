"use client";

import { useSyncExternalStore } from "react";

/** Below 834px the site switches to the mobile layout (brief: Responsive behaviour). */
export const MOBILE_QUERY = "(max-width: 833px)";

const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(MOBILE_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/** true / false in the browser; null on the server and during hydration. */
export function useIsMobile(): boolean | null {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => null,
  );
}

/**
 * Renders the desktop or mobile tree. Before hydration both are in the HTML and CSS shows the right one
 * (no flash); once the width is known only the matching tree stays mounted (no doubled effects/listeners).
 */
export function Responsive({ desktop, mobile }: { desktop: React.ReactNode; mobile: React.ReactNode }) {
  const isMobile = useIsMobile();
  return (
    <>
      {isMobile !== true && <div className="desktop-only contents">{desktop}</div>}
      {isMobile !== false && <div className="mobile-only contents">{mobile}</div>}
    </>
  );
}
