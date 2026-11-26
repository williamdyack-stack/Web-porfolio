import { useLayoutEffect, useRef } from "react";

/**
 * Keyboard focus goes back to whatever opened an overlay (project, About, language picker) once it closes,
 * instead of dropping to the top of the page. Call it before the overlay moves focus inside itself.
 * Only restores when focus was lost (it's on <body>), and only to an element that is still on the page.
 */
export function useRestoreFocus(open: boolean) {
  const opener = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    if (open) {
      const el = document.activeElement;
      opener.current = el instanceof HTMLElement && el !== document.body ? el : null;
      return;
    }
    const el = opener.current;
    opener.current = null;
    if (!el) return;
    // Next frame: the landing underneath is no longer inert by then.
    const id = requestAnimationFrame(() => {
      const lost = !document.activeElement || document.activeElement === document.body;
      if (lost && el.isConnected && !el.closest("[inert]")) el.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, [open]);
}
