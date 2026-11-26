"use client";

/**
 * Inline script that runs synchronously during HTML parsing (before first paint) on full page loads,
 * without React's dev warning about rendering <script> tags on client navigations.
 * Pattern from Next's "Preventing flash before hydration" guide. Must be a Client Component: rendered on the
 * server it emits a real script (runs before paint); rendered in the browser (hydration, client navigations such
 * as a language switch) it emits an inert text/plain tag, so React doesn't warn about rendering <script>.
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
