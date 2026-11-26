import { defineRouting } from "next-intl/routing";

/**
 * Languages (brief: Language / translation). English is the default and keeps the unprefixed URLs
 * (/projects/huntington-table); the others are prefixed (/fr/projects/huntington-table).
 * First visit: the browser's language if it's one of these, else English; the choice is kept in a cookie.
 */
export const routing = defineRouting({
  locales: ["en", "fr", "de", "es", "ja"],
  defaultLocale: "en",
  localePrefix: "as-needed",
});

export type Locale = (typeof routing.locales)[number];
