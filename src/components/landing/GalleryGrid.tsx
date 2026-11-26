"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ProjectMedia } from "@/components/ProjectMedia";
import { indexLine, projects } from "@/content/projects";

/**
 * GALLERY_GRID (DESKTOP / GALLERY 213:171): 3 columns × 4 rows of square tiles, 20px gaps, project-number order.
 * Starts 24px below the name (33px below the banner line) and ends level with the top of ENGLISH;
 * the cell size follows the window height (capped so the grid never runs into the content columns).
 * Hover: the thumbnail is replaced by the project's index line (top-left, index type); only that label is the link.
 */
export function GalleryGrid() {
  const t = useTranslations("ui");
  return (
    <ul
      aria-label={t("galleryLabel")}
      className="grid"
      style={{
        gridTemplateColumns: "repeat(3, var(--cell))",
        gridAutoRows: "var(--cell)",
        gap: "var(--gap)",
      }}
    >
      {projects.map((p) => (
        <li key={p.slug} className="gallery-tile relative">
          <ProjectMedia media={p.thumb} sizes="20vw" className="gallery-thumb h-full w-full" />
          <Link
            href={`/projects/${p.slug}`}
            scroll={false}
            translate="no"
            className="gallery-label text-serifs link-states absolute left-0 top-0 text-ink"
          >
            {/* Allow wrapping after underscores inside the square cell. */}
            {indexLine(p)
              .split("_")
              .flatMap((part, i, arr) => (i < arr.length - 1 ? [part + "_", <wbr key={i} />] : [part]))}
          </Link>
        </li>
      ))}
    </ul>
  );
}
