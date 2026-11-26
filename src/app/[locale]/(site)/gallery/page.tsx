import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

// Rendered by (site)/layout.tsx (SiteUIProvider follows the URL); this route gives it its own link.
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("ui");
  return { title: `${t("galleryTitle")} — William Wallace Dyack` };
}

export default function GalleryPage() {
  return null;
}
