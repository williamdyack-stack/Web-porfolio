import type { Metadata } from "next";
import { routing, type Locale } from "@/i18n/routing";

export const SITE_NAME = "William Wallace Dyack";

/**
 * Absolute base for share-image and alternate URLs. Set SITE_URL (e.g. https://example.com) once the domain is
 * known; without it Next uses the Vercel production URL on Vercel, or localhost in development.
 */
export const metadataBase = process.env.SITE_URL ? new URL(process.env.SITE_URL) : undefined;

/** URL of `path` (starting with "/") in a locale: English unprefixed, the others prefixed (localePrefix "as-needed"). */
export function localePath(locale: Locale, path: string) {
  if (locale === routing.defaultLocale) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/** Canonical + hreflang alternates for a page, so each language version is indexed as such. */
export function alternates(locale: Locale, path: string): Metadata["alternates"] {
  return {
    canonical: localePath(locale, path),
    languages: {
      ...Object.fromEntries(routing.locales.map((l) => [l, localePath(l, path)])),
      "x-default": path,
    },
  };
}

/** Open Graph locale tags (og:locale expects language_TERRITORY). */
export const OG_LOCALE: Record<Locale, string> = { en: "en_CA", fr: "fr_CA", de: "de_DE", es: "es_ES", ja: "ja_JP" };

type Share = { locale: Locale; path: string; title: string; description: string; image?: { url: string; alt: string } };

/** Alternates + Open Graph + Twitter card for one page (child metadata replaces these objects whole, so build them here). */
export function pageMetadata({ locale, path, title, description, image }: Share): Metadata {
  const images = image ? [{ url: image.url, width: 1200, height: 630, alt: image.alt }] : undefined;
  return {
    alternates: alternates(locale, path),
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url: localePath(locale, path),
      locale: OG_LOCALE[locale],
      images,
    },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, images },
  };
}
