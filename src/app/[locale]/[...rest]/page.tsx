import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";

// This page always 404s, so there is nothing to validate for instant navigation.
export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("ui");
  return { title: t("notFoundTitle") };
}

// Any URL that matches no page (inside a locale) → the 404 page (src/app/[locale]/not-found.tsx).
// Unknown project slugs are rewritten here by src/proxy.ts.
export default function CatchAll() {
  notFound();
}
