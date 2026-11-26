import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMetadata, SITE_NAME } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, t] = [(await getLocale()) as Locale, await getTranslations("ui")];
  const title = t("galleryTitle");
  return {
    title,
    ...pageMetadata({ locale, path: "/gallery", title: `${title} — ${SITE_NAME}`, description: t("aboutTagline") }),
  };
}

// Rendered by (site)/layout.tsx (SiteUIProvider follows the URL); this route gives it its own link.
export default function GalleryPage() {
  return null;
}
