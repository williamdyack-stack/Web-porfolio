"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { groups, heroMedia, indexLine, indexName, numberLabel, projects, type Group, type Project } from "@/content/projects";
import { setHeroFlight, slugFromPath } from "@/lib/heroFlight";
import { BulgeUnderline } from "./BulgeUnderline";

/**
 * PROJECT_INDEX (column 2, from the ABOUT line) + HOVER_THUMB preview (cols 4–5, ABOUT row).
 * - One group open at a time; click the open header or empty space to close.
 * - Collapsed groups show numbers only; open groups unravel to full index lines. Every number is a project link:
 *   hovering one unravels just its name (eased, springing out of the number) and shows the preview.
 * - Hover a line → black + its hero fills the preview box (cover); no lift. Click → line turns blue and stays
 *   unravelled while the project opens (/projects/[slug]); the thumbnail flies into the hero (ProjectPanel).
 * Layout: DOMESTICS header on the ABOUT line; groups stacked 30px apart (not pinned to the EMAIL line).
 */
export function ProjectIndex() {
  const [open, setOpen] = useState<Group | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  // The open project comes from the URL, so it survives reloads, shared links and the back button.
  // `pressed` makes the line blue the instant it's clicked, before the route has changed.
  const pathname = usePathname();
  const [pressed, setPressed] = useState<string | null>(null);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setPressed(null);
  }
  const current = slugFromPath(pathname);
  const active = pressed ?? current;

  // Click on empty space — or Escape — closes the open group.
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element).closest("[data-index-keep]")) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <nav
        id="projects"
        aria-label="Projects"
        className="flex flex-col"
        style={{
          gridColumn: 2,
          gridRow: "3 / span 2",
          // Groups stack from the ABOUT line with a fixed 30px gap (Figma's spacing at 1440 × 1117).
          // EXPLORATION is no longer pinned to the EMAIL line (William 2026-11-25), so the gap never shrinks.
          gap: 30,
        }}
      >
        {groups.map(({ name, projects: list }) => (
          <IndexGroup
            key={name}
            name={name}
            projects={list}
            isOpen={open === name}
            onToggle={() => setOpen((o) => (o === name ? null : name))}
            active={active}
            hovered={hovered}
            onHover={setHovered}
            current={current}
            onPress={setPressed}
          />
        ))}
      </nav>

      {/* No hover thumbnail while a project is open: its content occupies cols 4–5. */}
      {/* After a press the thumbnail holds still until the panel takes it over (even if the mouse moves away). */}
      <HoverPreview hovered={current ? null : (pressed ?? hovered)} />
    </>
  );
}

function IndexGroup({
  name,
  projects: list,
  isOpen,
  onToggle,
  active,
  hovered,
  onHover,
  current,
  onPress,
}: {
  name: Group;
  projects: Project[];
  isOpen: boolean;
  onToggle: () => void;
  active: string | null;
  hovered: string | null;
  onHover: (slug: string | null) => void;
  current: string | null;
  onPress: (slug: string) => void;
}) {
  const headerRef = useRef<HTMLButtonElement>(null);
  const [headerHover, setHeaderHover] = useState(false);
  const listId = `index-${name.toLowerCase()}`;

  return (
    <div className="flex flex-col items-start gap-4">
      <h2 className="flex">
      <button
        ref={headerRef}
        type="button"
        data-index-keep
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={onToggle}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHeaderHover(true)}
        onPointerLeave={() => setHeaderHover(false)}
        className="text-serifs relative flex h-17 cursor-pointer items-start text-left text-ink"
      >
        {name}
        <BulgeUnderline visible={isOpen || headerHover} hoverRef={headerRef} />
      </button>
      </h2>

      <ul id={listId} className="flex flex-col">
        {list.map((p) => {
          // The name unravels when the group is open, while its number is hovered/focused,
          // and stays unravelled (blue) once the project is pressed/open.
          const revealed = isOpen || hovered === p.slug || active === p.slug;
          return (
            <li key={p.slug} className="h-14">
              <Link
                href={`/projects/${p.slug}`}
                scroll={false}
                data-index-keep
                translate="no"
                aria-label={indexLine(p)}
                aria-current={current === p.slug ? "page" : undefined}
                onPointerEnter={(e) => e.pointerType === "mouse" && onHover(p.slug)}
                onPointerLeave={() => onHover(null)}
                onFocus={() => onHover(p.slug)}
                onBlur={() => onHover(null)}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // new tab/window: normal link
                  if (current === p.slug) return e.preventDefault(); // already open: nothing happens
                  onPress(p.slug);
                  // Opening from the landing with the thumbnail showing: hand its position to the panel.
                  const thumb = document.querySelector(`[data-preview="${p.slug}"]`);
                  if (!current && thumb && hovered === p.slug) setHeroFlight(p.slug, thumb.getBoundingClientRect());
                }}
                className={`text-serifs index-line block cursor-pointer whitespace-nowrap text-left ${
                  active === p.slug ? "text-active" : "text-muted"
                }`}
              >
                {numberLabel(p)}
                <span className="index-name motion-move" data-revealed={revealed} aria-hidden>
                  {" "}
                  {indexName(p)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** HOVER_THUMB: the hero fills cols 4–5 of the ABOUT row (cover, no spill); REIGER's two heroes one per column. */
function HoverPreview({ hovered }: { hovered: string | null }) {
  return (
    <div aria-hidden className="relative" style={{ gridColumn: "4 / span 2", gridRow: 3 }}>
      {projects.map((p) => {
        const media = heroMedia(p);
        return (
          <div
            key={p.slug}
            data-preview={p.slug}
            className="absolute inset-0 grid"
            style={{
              gridTemplateColumns: `repeat(${media.length}, minmax(0, 1fr))`,
              columnGap: "var(--gap)",
              visibility: hovered === p.slug ? "visible" : "hidden",
            }}
          >
            {media.map((m) => (
              <div key={m.key} className="relative overflow-hidden">
                <Image
                  src={m.src}
                  alt=""
                  fill
                  sizes={media.length > 1 ? "20vw" : "40vw"}
                  className="object-cover"
                  loading="eager"
                  fetchPriority="low"
                />
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
