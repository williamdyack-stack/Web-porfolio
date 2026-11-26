/**
 * Hand-off between the index (where the hover thumbnail is) and the project panel (where the hero lands).
 * Set on click, consumed once by the panel when it opens. Lives outside React on purpose: it survives the
 * route change between the click and the panel's first layout.
 */
type Flight = { slug: string; from: DOMRect; at: number };

let pending: Flight | null = null;

export function setHeroFlight(slug: string, from: DOMRect) {
  pending = { slug, from, at: performance.now() };
}

/** Returns the flight for `slug` if it was set in the last 3 s (slow first loads included), and clears it. */
export function takeHeroFlight(slug: string): DOMRect | null {
  const f = pending;
  pending = null;
  if (!f || f.slug !== slug || performance.now() - f.at > 3000) return null;
  return f.from;
}

/** Path → open project slug, or null. */
export const slugFromPath = (path: string | null) => path?.match(/^\/projects\/([^/]+)/)?.[1] ?? null;
