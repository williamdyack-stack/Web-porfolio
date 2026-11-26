"use client";

import { useTranslations } from "next-intl";
import { ProjectMedia } from "@/components/ProjectMedia";
import { useContentText } from "@/content/useContentText";
import type { Item, Media, Project } from "@/content/types";

/** Mobile content column: 353pt between the 20pt margins. */
const COL = 353;
/** Narrow images keep their own (desktop) width, left-aligned; wide ones span the column. */
const w = (px: number) => `${Math.min(px, COL)}px`;
const SIZES = "(max-width: 833px) 92vw, 30vw";

function Caption({ text, width }: { text: string; width?: number }) {
  const tc = useContentText();
  return (
    <p className="text-content-body mt-12 max-w-full whitespace-pre-line" style={{ width: width ? w(width) : undefined }}>
      {tc(text)}
    </p>
  );
}

function M({ m, hero }: { m: Media; hero?: boolean }) {
  return (
    <div className="max-w-full" style={{ width: w(m.box[0]) }} data-m-hero={hero || undefined}>
      <ProjectMedia media={m} sizes={SIZES} className="w-full" priority={hero} />
    </div>
  );
}

function ItemView({ item, hero }: { item: Item; hero?: boolean }) {
  const tc = useContentText();
  switch (item.kind) {
    case "figure":
      return (
        <div className="flex flex-col items-start">
          <M m={item.media} hero={hero} />
          {item.caption && <Caption text={item.caption} width={item.captionWidth} />}
        </div>
      );
    case "row":
      // Side-by-side images stack on mobile (24pt apart); the row's caption goes under the last one.
      return (
        <div className="flex flex-col items-start gap-24">
          {item.cells.map((c, i) =>
            c.kind === "text" ? (
              <p key={i} className="text-content-body whitespace-pre-line">
                {tc(c.text)}
              </p>
            ) : (
              <M key={i} m={c} hero={hero && i === 0} />
            ),
          )}
          {item.caption && <Caption text={item.caption} width={item.captionWidth} />}
        </div>
      );
    case "grid":
      // Grids (REIGER steps, TEKNION affordances) keep their columns, scaled to the column width.
      return (
        <div
          className="grid w-full"
          style={{
            gridTemplateColumns: `repeat(${item.columns}, minmax(0, 1fr))`,
            rowGap: item.rowGap * (COL / 538.67),
            columnGap: item.columnGap * (COL / 538.67),
          }}
        >
          {item.media.map((m) => (
            <ProjectMedia key={m.key} media={m} sizes="45vw" className="w-full" />
          ))}
        </div>
      );
    case "text":
      return (
        <div className="flex flex-col gap-24">
          {item.paragraphs.map((p, i) => (
            <p key={i} className="text-content-body whitespace-pre-line">
              {tc(p)}
            </p>
          ))}
        </div>
      );
  }
}

/**
 * IPHONE / HUNTINGTON_TABLE (234:97) template, generated from the desktop content data:
 * header above each section (12pt to its content), 96pt between sections, 24pt between items,
 * 12pt image → caption, rows stacked, 66pt to BACK TO TOP and 64pt below it.
 * Opening: the hero shows first; everything else fades in 0.75 s later (`m-reveal`).
 */
export function MobileProjectContent({ project, onBackToTop }: { project: Project; onBackToTop: () => void }) {
  const t = useTranslations("ui");
  const tc = useContentText();
  return (
    <>
      {project.sections.map((s, si) => (
        <section key={s.id} className={si === project.sections.length - 1 ? "pb-66" : "pb-96"}>
          {s.header && <h3 className="text-content-header m-reveal mb-12">{tc(s.header)}</h3>}
          <div className="flex flex-col gap-24">
            {s.items.map((it, i) => (
              <div key={i} className={si === 0 && i === 0 ? undefined : "m-reveal"}>
                <ItemView item={it} hero={si === 0 && i === 0} />
              </div>
            ))}
          </div>
        </section>
      ))}
      <div className="m-reveal flex justify-center pb-64">
        <button type="button" onClick={onBackToTop} className="text-content-body cursor-pointer text-ink underline">
          {t("backToTop")}
        </button>
      </div>
    </>
  );
}
