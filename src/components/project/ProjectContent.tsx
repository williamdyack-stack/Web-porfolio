import { useTranslations } from "next-intl";
import { ProjectMedia } from "@/components/ProjectMedia";
import { useContentText } from "@/content/useContentText";
import type { Align, Item, Media, Project } from "@/content/types";

/** Content column = grid cols 4–5 (538.67px at 1440). Box widths in the data are Figma px at that width. */
const BODY = 538.67;
const pct = (w: number) => `${(w / BODY) * 100}%`;
const justify: Record<Align, string> = { start: "flex-start", center: "center", end: "flex-end" };
const SIZES = "(min-width: 834px) 38vw, 100vw";

function Caption({ text, width }: { text: string; width?: number }) {
  const tc = useContentText();
  return (
    <p className="text-content-body mt-12 whitespace-pre-line" style={{ width: width ? pct(width) : undefined }}>
      {tc(text)}
    </p>
  );
}

function MediaBox({ m, priority }: { m: Media; priority?: boolean }) {
  const inner = <ProjectMedia media={m} sizes={SIZES} className="w-full" priority={priority} />;
  if (!m.cell) return inner;
  return (
    <div className="flex items-center justify-center" style={{ aspectRatio: `${m.cell[0]} / ${m.cell[1]}` }}>
      <div style={{ width: `${(m.box[0] / m.cell[0]) * 100}%` }}>{inner}</div>
    </div>
  );
}

function ItemView({ item, hero }: { item: Item; hero?: boolean }) {
  const tc = useContentText();
  switch (item.kind) {
    case "figure":
      return (
        <div className="flex flex-col" style={{ alignItems: justify[item.align] }}>
          <div style={{ width: pct(item.media.box[0]) }} data-hero={hero || undefined}>
            <MediaBox m={item.media} priority={hero} />
          </div>
          {item.caption && <Caption text={item.caption} width={item.captionWidth} />}
        </div>
      );
    case "row":
      return (
        <div className="flex flex-col" style={{ alignItems: justify[item.align] }}>
          <div
            className="flex w-full"
            data-hero={hero || undefined}
            style={{
              gap: item.gap,
              alignItems: item.valign === "center" ? "center" : "flex-start",
              justifyContent: justify[item.align],
            }}
          >
            {item.cells.map((c, i) =>
              c.kind === "text" ? (
                <p key={i} className="text-content-body whitespace-pre-line" style={{ width: pct(c.width) }}>
                  {tc(c.text)}
                </p>
              ) : (
                <div key={i} style={{ width: pct(c.cell ? c.cell[0] : c.box[0]) }}>
                  <MediaBox m={c} priority={hero} />
                </div>
              ),
            )}
          </div>
          {item.caption && <Caption text={item.caption} width={item.captionWidth} />}
        </div>
      );
    case "grid": {
      const cw = Math.max(...item.media.map((m) => m.box[0]));
      const width = cw * item.columns + item.columnGap * (item.columns - 1);
      return (
        <div className="flex" style={{ justifyContent: justify[item.align] }}>
          <div
            className="grid"
            style={{
              width: pct(width),
              gridTemplateColumns: `repeat(${item.columns}, minmax(0, 1fr))`,
              rowGap: item.rowGap,
              columnGap: item.columnGap,
            }}
          >
            {item.media.map((m) => (
              <MediaBox key={m.key} m={m} />
            ))}
          </div>
        </div>
      );
    }
    case "text":
      return (
        <div className="flex flex-col gap-24" style={{ width: pct(item.width) }}>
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
 * Desktop content column (cols 4–5): sections 120px apart, items 24px apart, captions 12px below,
 * 66px to BACK TO TOP and 64px below it. Section headers are not drawn here — the pinned
 * SECTION_LABEL shows the current one; each section carries its header for that.
 */
export function ProjectContent({ project, onBackToTop }: { project: Project; onBackToTop: () => void }) {
  const t = useTranslations("ui");
  const tc = useContentText();
  return (
    <>
      {project.sections.map((s, si) => (
        <section
          key={s.id}
          data-section-header={s.header ? tc(s.header) : ""}
          aria-label={s.header ? tc(s.header) : undefined}
          className={si === project.sections.length - 1 ? "pb-66" : "pb-120"}
        >
          <div className="flex flex-col gap-24">
            {s.items.map((it, i) => (
              <ItemView key={i} item={it} hero={si === 0 && i === 0} />
            ))}
          </div>
        </section>
      ))}
      <div className="flex justify-center pb-64">
        <button type="button" onClick={onBackToTop} className="text-serifs link-states cursor-pointer text-muted">
          {t("backToTop")}
        </button>
      </div>
    </>
  );
}
