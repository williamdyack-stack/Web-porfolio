/**
 * Inline script that runs synchronously during HTML parsing (before first paint) on full page loads,
 * without React's dev warning about rendering <script> tags on client navigations.
 * Pattern from Next's "Preventing flash before hydration" guide.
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
