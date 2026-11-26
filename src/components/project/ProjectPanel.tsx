"use client";

import Image from "next/image";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { getProject, heroMedia, indexLine } from "@/content/projects";
import type { Media } from "@/content/types";
import { useSiteUI } from "@/components/site/SiteUI";
import { slugFromPath, takeHeroFlight } from "@/lib/heroFlight";
import { useRestoreFocus } from "@/lib/useRestoreFocus";
import { ProjectContent } from "./ProjectContent";

const SNAP = "cubic-bezier(0.65, 0, 0.35, 1)"; // --ease-snap
const OPEN_MS = 500; // hero slide + simultaneous fade-in
const SWITCH_OUT_MS = 300; // brief: ~0.3 s out
const SWITCH_IN_MS = 400; // brief: ~0.4 s in
const CLOSE_MS = 300;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Rect = { left: number; top: number; width: number; height: number };
const rectOf = (r: DOMRect): Rect => ({ left: r.left, top: r.top, width: r.width, height: r.height });

/** object-position that frames a cover-fitted image like the hero's crop window (for the flying clone). */
function coverPosition(m: Media) {
  const c = m.crop;
  if (!c) return "50% 50%";
  const x = c.w < 1 ? c.x / (1 - c.w) : 0.5;
  const y = c.h < 1 ? c.y / (1 - c.h) : 0.5;
  return `${Math.min(100, Math.max(0, x * 100))}% ${Math.min(100, Math.max(0, y * 100))}%`;
}

/** ease-snap ≈ ease-in-out cubic, for the JS-driven BACK TO TOP scroll. */
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

type Enter = { kind: "open" | "switch"; nonce: number } | null;
type Flight = { media: Media[]; start?: string; from: Rect; to: Rect } | null;

/**
 * Desktop project panel — DESKTOP / PRESSED / <PROJECT> (e.g. 110:2).
 * Lives in the (site) layout next to the landing and follows the URL (/projects/[slug]):
 * - open: the hover thumbnail slides up to the banner line and grows into the hero while ESC,
 *   SECTION_LABEL and the rest of the content fade in (simultaneously);
 * - switch: content slides right behind the wall (content's right edge), the new project slides in from behind it;
 *   ESC and the glass bands stay put, SECTION_LABEL fades out/in;
 * - close (ESC / Escape key / back / click on empty space outside the content column): content fades out.
 * The page itself scrolls (the landing is fixed underneath); ESC + SECTION_LABEL are pinned in col 3.
 */
export function ProjectPanel() {
  const pathname = usePathname();
  const router = useRouter();
  const { homePath, about } = useSiteUI();
  // /about and /gallery are opened over a project without changing its URL, so only real paths close it.
  const target = slugFromPath(pathname);

  const [shown, setShown] = useState<string | null>(target);
  const [enter, setEnter] = useState<Enter>(null);
  const [flight, setFlight] = useState<Flight>(null);
  useRestoreFocus(shown !== null);

  const contentRef = useRef<HTMLElement>(null);
  const columnRef = useRef<HTMLDivElement>(null); // cols 4–5: clicks in here never close the project
  const fadeRefs = useRef<(HTMLElement | null)[]>([]); // ESC, label, glass bands
  const labelRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const shownRef = useRef(shown);
  const targetRef = useRef(target);
  const chain = useRef<Promise<void>>(Promise.resolve());
  const enterDone = useRef<(() => void) | null>(null);

  useEffect(() => {
    shownRef.current = shown;
  }, [shown]);

  const fadeEls = () => fadeRefs.current.filter(Boolean) as HTMLElement[];

  // Exit animations, then swap state; the matching enter animation runs in the layout effect below.
  const sync = useCallback(async () => {
    const t = targetRef.current;
    const s = shownRef.current;
    if (t === s) return;
    const content = contentRef.current;
    const reduced = reducedMotion();

    if (s && content) {
      if (t) {
        // Switch: out to the right (or crossfade with reduced motion); label fades with it.
        const out = reduced
          ? content.animate([{ opacity: 1 }, { opacity: 0 }], { duration: SWITCH_OUT_MS, easing: SNAP, fill: "forwards" })
          : content.animate([{ transform: "translateX(0)" }, { transform: "translateX(100%)" }], {
              duration: SWITCH_OUT_MS,
              easing: SNAP,
              fill: "forwards",
            });
        labelRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: SWITCH_OUT_MS, easing: SNAP, fill: "forwards" });
        await out.finished;
      } else {
        // Close: everything fades out.
        const anims = [content, ...fadeEls()].map((el) =>
          el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: CLOSE_MS, easing: SNAP, fill: "forwards" }),
        );
        await Promise.all(anims.map((a) => a.finished));
      }
    }

    const done = new Promise<void>((resolve) => (enterDone.current = resolve));
    setShown(t);
    setEnter(t ? { kind: s ? "switch" : "open", nonce: performance.now() } : null);
    if (!t) enterDone.current?.();
    await done;
  }, []);

  // Queue transitions so rapid clicks resolve to the latest target without overlapping animations.
  useEffect(() => {
    targetRef.current = target;
    chain.current = chain.current.then(sync);
  }, [target, sync]);

  // Enter animations (after the new content is in the DOM).
  useLayoutEffect(() => {
    if (!enter || !shown) return;
    const content = contentRef.current;
    if (!content) return;
    const reduced = reducedMotion();
    window.scrollTo(0, 0);
    content.getAnimations().forEach((a) => a.cancel());
    labelRef.current?.getAnimations().forEach((a) => a.cancel());
    const finish = () => {
      enterDone.current?.();
      enterDone.current = null;
    };

    if (enter.kind === "switch") {
      const anim = reduced
        ? content.animate([{ opacity: 0 }, { opacity: 1 }], { duration: SWITCH_IN_MS, easing: SNAP })
        : content.animate([{ transform: "translateX(100%)" }, { transform: "translateX(0)" }], {
            duration: SWITCH_IN_MS,
            easing: SNAP,
          });
      labelRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: SWITCH_IN_MS, easing: SNAP });
      anim.finished.then(finish, finish);
      return;
    }

    // Open.
    headingRef.current?.focus({ preventScroll: true });
    const from = takeHeroFlight(shown);
    const hero = content.querySelector<HTMLElement>("[data-hero]");
    const fades = [content, ...fadeEls()].map((el) =>
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: OPEN_MS, easing: SNAP }),
    );
    if (from && hero && !reduced) {
      const project = getProject(shown);
      hero.style.visibility = "hidden";
      setFlight({ media: project ? heroMedia(project) : [], start: project?.previewPosition, from: rectOf(from), to: rectOf(hero.getBoundingClientRect()) });
      return; // the FlyingHero calls finish via onLanded
    }
    Promise.all(fades.map((a) => a.finished)).then(finish, finish);
  }, [enter, shown]);

  const onLanded = useCallback(() => {
    const hero = contentRef.current?.querySelector<HTMLElement>("[data-hero]");
    if (hero) hero.style.visibility = "";
    setFlight(null);
    enterDone.current?.();
    enterDone.current = null;
  }, []);

  // Escape — or a click on empty space outside the content column — closes the project.
  useEffect(() => {
    if (!shown) return;
    const close = () => router.push(homePath, { scroll: false });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) close();
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (about) return; // with About open, an empty-space click closes About only
      const t = e.target as Element;
      // Links/buttons do their own thing (index, nav, clock, ESC); the content column is not "outside";
      // clicks on overlays (About, language picker) belong to them.
      if (t.closest("a, button, [data-index-keep], [data-overlay]") || columnRef.current?.contains(t)) return;
      // Finishing a text selection isn't a click on empty space.
      if (window.getSelection()?.toString()) return;
      close();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [shown, router, homePath, about]);

  const project = shown ? getProject(shown) : undefined;
  if (!project) return null;

  return (
    <>
      {/* Scrolling content: cols 4–5 from the banner line. Clipped at its right edge (the "wall"). */}
      <div data-project-panel className="page-cols pointer-events-none relative z-10" style={{ paddingTop: "var(--banner-y)" }}>
        <div ref={columnRef} className="pointer-events-auto overflow-x-clip" style={{ gridColumn: "4 / span 2" }}>
          <section ref={contentRef} aria-labelledby="project-title">
            <h2 id="project-title" ref={headingRef} tabIndex={-1} className="sr-only" translate="no">
              {indexLine(project)}
            </h2>
            <ProjectContent project={project} onBackToTop={() => scrollToTop()} />
          </section>
        </div>
      </div>

      {/* Frosted glass bands, 64px, across cols 3–5: solid white at the screen edge → 60% frosted at the inner edge. */}
      <div className="page-cols pointer-events-none fixed inset-x-0 top-0 z-20" aria-hidden>
        <div ref={(el) => void (fadeRefs.current[0] = el)} className="glass-top h-64" style={{ gridColumn: "3 / span 3" }} />
      </div>
      <div className="page-cols pointer-events-none fixed inset-x-0 bottom-0 z-20" aria-hidden>
        <div ref={(el) => void (fadeRefs.current[1] = el)} className="glass-bottom h-64" style={{ gridColumn: "3 / span 3" }} />
      </div>

      {/* Pinned rail (col 3): ESC on the banner line, SECTION_LABEL on the EMAIL line, both right-aligned. */}
      <nav aria-labelledby="project-title" className="page-grid pointer-events-none fixed inset-0 z-30">
        <div className="flex items-start justify-end" style={{ gridColumn: 3, gridRow: 2 }}>
          <Link
            ref={(el) => void (fadeRefs.current[2] = el)}
            href={homePath}
            scroll={false}
            className="text-serifs link-states pointer-events-auto text-muted underline"
            translate="no"
          >
            ESC
          </Link>
        </div>
        <div className="flex items-start justify-end" style={{ gridColumn: 3, gridRow: 4 }}>
          <div
            ref={(el) => {
              labelRef.current = el;
              fadeRefs.current[3] = el;
            }}
          >
            <SectionLabel key={project.slug} contentRef={contentRef} slug={project.slug} />
          </div>
        </div>
      </nav>

      {flight && <FlyingHero flight={flight} onLanded={onLanded} />}
    </>
  );
}

/** Smooth scroll back to the hero on --ease-snap (instant with reduced motion). */
function scrollToTop() {
  const start = window.scrollY;
  if (start === 0) return;
  if (reducedMotion()) return window.scrollTo(0, 0);
  const duration = Math.min(900, 300 + start * 0.15);
  const t0 = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - t0) / duration);
    window.scrollTo(0, start * (1 - easeInOutCubic(t)));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/**
 * SECTION_LABEL: the header of the section that has reached the EMAIL line (empty for intro /
 * header-less pages). When it changes, the old label fades out and the new one fades in.
 */
function SectionLabel({ contentRef, slug }: { contentRef: React.RefObject<HTMLElement | null>; slug: string }) {
  const [label, setLabel] = useState("");
  const [visible, setVisible] = useState(true);
  const selfRef = useRef<HTMLParagraphElement>(null);
  const current = useRef("");

  useEffect(() => {
    let raf = 0;
    let swap: ReturnType<typeof setTimeout> | undefined;
    const compute = () => {
      raf = 0;
      const line = selfRef.current?.getBoundingClientRect().top ?? 0;
      let next = "";
      contentRef.current?.querySelectorAll<HTMLElement>("[data-section-header]").forEach((s) => {
        if (s.getBoundingClientRect().top <= line + 1) next = s.dataset.sectionHeader ?? "";
      });
      if (next === current.current) return;
      current.current = next;
      clearTimeout(swap);
      setVisible(false);
      swap = setTimeout(() => {
        setLabel(next);
        setVisible(true);
      }, 150);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };
    current.current = "";
    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      clearTimeout(swap);
    };
  }, [contentRef, slug]);

  return (
    <p ref={selfRef} className="text-content-header section-label text-ink" data-visible={visible} aria-hidden>
      {label || " "}
    </p>
  );
}

/** The hover thumbnail travelling from the ABOUT row up into the hero position (ease-in-out). */
function FlyingHero({ flight, onLanded }: { flight: NonNullable<Flight>; onLanded: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const { from, to } = flight;
    const px = (r: Rect) => ({ left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    const move = el.animate([px(from), px(to)], { duration: OPEN_MS, easing: SNAP, fill: "forwards" });
    const imgs = [...el.querySelectorAll<HTMLImageElement>("img")];
    imgs.forEach((img, i) =>
      img.animate([{ objectPosition: flight.start ?? "50% 50%" }, { objectPosition: coverPosition(flight.media[i]) }], {
        duration: OPEN_MS,
        easing: SNAP,
        fill: "forwards",
      }),
    );
    let cancelled = false;
    move.finished.then(() => {
      if (cancelled) return;
      // Real hero is now visible underneath; let the clone melt away to hide any crop difference.
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: "ease-out", fill: "forwards" }).finished.then(
        () => !cancelled && onLanded(),
      );
      onLandedVisible();
    });
    // Reveal the real hero at the moment the clone lands.
    const onLandedVisible = () => {
      const hero = document.querySelector<HTMLElement>("[data-hero]");
      if (hero) hero.style.visibility = "";
    };
    return () => {
      cancelled = true;
    };
  }, [flight, onLanded]);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed z-40 grid"
      style={{
        left: flight.from.left,
        top: flight.from.top,
        width: flight.from.width,
        height: flight.from.height,
        gridTemplateColumns: `repeat(${flight.media.length}, minmax(0, 1fr))`,
        columnGap: "var(--gap)",
      }}
    >
      {flight.media.map((m) => (
        <div key={m.key} className="relative overflow-hidden">
          <Image src={m.src} alt="" fill sizes={flight.media.length > 1 ? "20vw" : "40vw"} className="object-cover" />
        </div>
      ))}
    </div>
  );
}
