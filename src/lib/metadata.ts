import type { Metadata } from "next";
import { routing, type Locale } from "@/i18n/routing";

export const SITE_NAME = "William Wallace Dyack";

/** The live domain (William 2026-11-26). SITE_URL overrides it (e.g. for a staging domain). */
export const SITE_URL = "https://wwd.design";

/** Absolute base for share-image, canonical and alternate URLs. */
export const metadataBase = new URL(process.env.SITE_URL || SITE_URL);

/** Share image for pages without their own (landing, About, Gallery, 404): the name on white (npm run make:og). */
const DEFAULT_IMAGE = { url: "/images/og/default.jpg", alt: SITE_NAME };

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
export function pageMetadata({ locale, path, title, description, image = DEFAULT_IMAGE }: Share): Metadata {
  const images = [{ url: image.url, width: 1200, height: 630, alt: image.alt }];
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
    twitter: { card: "summary_large_image", title, description, images },
  };
}
