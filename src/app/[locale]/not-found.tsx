import { getTranslations } from "next-intl/server";
import { NotFoundText } from "@/components/site/NotFoundText";

// The page title comes from the [...rest] catch-all (not-found files don't set metadata).
/**
 * 404 NOT FOUND (274:377): "page / not found" filling the screen, the email address small and centred near the
 * bottom (y 1060 at 1440 × 1117 → 39px above the bottom edge, as 12/18 Unica). Next sends it with a 404 status.
 */
export default async function NotFound() {
  const t = await getTranslations("ui");
  return (
    <main className="flex h-dvh flex-col items-center overflow-hidden bg-paper pt-32">
      <NotFoundText text={t("notFound")} homeLabel={t("backHome")} />
      <a
        data-nf-bottom
        href="mailto:williamdyack@gmail.com"
        className="text-content-header fixed bottom-39 left-1/2 -translate-x-1/2 text-ink"
        translate="no"
      >
        WILLIAMDYACK@GMAIL.COM
      </a>
    </main>
  );
}
