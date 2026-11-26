import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { pageMetadata, SITE_NAME } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, t] = [(await getLocale()) as Locale, await getTranslations("ui")];
  return pageMetadata({ locale, path: "/", title: SITE_NAME, description: t("aboutTagline") });
}

// The landing itself is rendered by (site)/layout.tsx so it stays mounted under project / about / gallery overlays.
export default function Home() {
  return null;
}
