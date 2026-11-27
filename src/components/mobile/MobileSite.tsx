"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Clock } from "@/components/landing/Clock";
import { ProjectMedia } from "@/components/ProjectMedia";
import { NameButton } from "@/components/site/NameButton";
import { useSiteUI } from "@/components/site/SiteUI";
import { getProject, groups, indexLine, indexName, numberLabel, portrait, projects } from "@/content/projects";
import type { Media } from "@/content/types";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { slugFromPath } from "@/lib/heroFlight";
import { MobileProjectContent } from "./MobileProjectContent";

const SNAP = "cubic-bezier(0.65, 0, 0.35, 1)";
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Page = "landing" | "menu" | "about" | "gallery" | "project";
type Rect = { left: number; top: number; width: number; height: number };
const rectOf = (r: DOMRect): Rect => ({ left: r.left, top: r.top, width: r.width, height: r.height });

/** Gallery ⇄ project hand-off (tile grows into the hero / hero shrinks back into its tile). */
let pendingGrow: { slug: string; from: Rect } | null = null;
let pendingShrink: { slug: string; from: Rect } | null = null;
/** Wheel → project hand-off: where the tapped line sat (viewport centre y) when it was opened. */
let pendingRise: { slug: string; fromY: number } | null = null;

/**
 * Mobile layout (below 834px): a 393pt column centred in the window (20pt margins).
 * Frames: IPHONE / LANDING, LANDING_SCROLLED, MENU, ABOUT, HUNTINGTON_TABLE (template), GALLERY.
 * The landing stays rendered underneath; menu, About, gallery and project pages are frosted
 * "tracing paper" overlays above it, each scrolling with the page.
 */
export function MobileSite() {
  const ui = useSiteUI();
  const pathname = usePathname();
  const router = useRouter();
  const slug = slugFromPath(pathname);
  const project = slug ? getProject(slug) : undefined;

  const t = useTranslations("ui");
  const [menuOpen, setMenuOpen] = useState(false);
  const [reopenMenu, setReopenMenu] = useState(false); // About → ESC returns to the Menu after its navigation
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (reopenMenu) {
      setReopenMenu(false);
      setMenuOpen(true);
    } else if (menuOpen) setMenuOpen(false); // any other navigation closes the menu
  }

  const page: Page = menuOpen
    ? "menu"
    : ui.about
      ? "about"
      : project
        ? "project"
        : pathname === "/gallery"
          ? "gallery"
          : "landing";
  const onLanding = page === "landing";

  // --- Scroll. The landing never scrolls the page (the wheel scrolls itself, and the landing is fixed full-screen
  // at all times), so opening an overlay changes nothing about its layout. The gallery's page scroll is kept
  // around a project opened from it.
  const [savedGallery, setSavedGallery] = useState(0);
  const [pagePrev, setPagePrev] = useState<Page>(page);
  if (page !== pagePrev) {
    setPagePrev(page);
    // Page changes only ever happen in the browser, so reading the scroll position here is safe.
    if (pagePrev === "gallery" && page === "project") setSavedGallery(window.scrollY);
  }
  // Pressing the name (goHome): close the menu (even when already on "/"); the wheel resets itself to (001).
  const [lastHome, setLastHome] = useState(ui.homeId);
  if (ui.homeId !== lastHome) {
    setLastHome(ui.homeId);
    setMenuOpen(false);
  }
  const prevPage = useRef<Page>(page);
  const projectFrom = useRef<"landing" | "gallery">("landing");

  useLayoutEffect(() => {
    const prev = prevPage.current;
    prevPage.current = page;
    if (prev === page) return;
    // The landing wheel keeps its own scroll position (it stays mounted underneath the overlays).
    const to = page === "gallery" && prev === "project" ? savedGallery : 0;
    if (window.scrollY !== to) window.scrollTo(0, to);
  }, [page, savedGallery]);

  // --- Top bar: always shown, the landing included — the wheel always has lines passing under the divider
  // (William 2026-11-26; replaces the scroll-linked fade of brief §2 on the landing).
  const bar = 1;

  // --- Refs for the opening / closing choreography.
  const bannerRef = useRef<HTMLHeadingElement>(null);
  const escRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [zipIn, setZipIn] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const frostRef = useRef<HTMLDivElement>(null);
  const [growing, setGrowing] = useState<{ media: Media[]; from: Rect; to: Rect; reverse?: boolean } | null>(null);

  /** ESC on a project: zip into the divider, then the landing (or gallery) emerges from it. */
  const closingProject = useRef(false);
  const closeProject = useCallback(async () => {
    if (closingProject.current) return;
    closingProject.current = true;
    setTimeout(() => (closingProject.current = false), 800);
    const back = projectFrom.current === "gallery" ? "/gallery" : "/";
    const content = contentRef.current;
    if (back === "/gallery" && content) {
      const hero = content.querySelector<HTMLElement>("[data-m-hero]");
      if (hero && slug) pendingShrink = { slug, from: rectOf(hero.getBoundingClientRect()) };
      await content
        .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, easing: SNAP, fill: "forwards" })
        .finished.catch(() => {});
      router.push(back, { scroll: false });
      return;
    }
    if (!reducedMotion()) {
      const toDivider = (el: HTMLElement | null, extra = 0) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        const dy = dividerY() - (r.top + r.height / 2) + extra;
        return el.animate(
          [
            { transform: "translateY(0) scaleY(1)", opacity: 1 },
            { transform: `translateY(${dy}px) scaleY(0)`, opacity: 0 },
          ],
          { duration: 250, easing: SNAP, fill: "forwards" },
        );
      };
      const hero = content?.querySelector<HTMLElement>("[data-m-hero]") ?? null;
      const rest = content ? [...content.querySelectorAll<HTMLElement>(".m-reveal")] : [];
      const anims = [
        toDivider(bannerRef.current),
        toDivider(escRef.current),
        toDivider(hero),
        ...rest.map((el) => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, easing: SNAP, fill: "forwards" })),
      ].filter(Boolean) as Animation[];
      await Promise.all(anims.map((a) => a.finished.catch(() => {})));
    } else if (content) {
      // Reduced motion: the project fades out, the landing fades back in (no zip).
      await content
        .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, easing: SNAP, fill: "forwards" })
        .finished.catch(() => {});
    }
    setZipIn(true);
    router.push(back, { scroll: false });
  }, [router, slug]);

  // Landing emerges out of the divider: name pops up above it, the index pops out below it.
  useLayoutEffect(() => {
    if (!zipIn || page !== "landing") return;
    const div = dividerY();
    const reduced = reducedMotion();
    const pop = (el: HTMLElement | null, fromLine = false) => {
      if (!el) return;
      if (reduced) {
        el.getAnimations().forEach((a) => a.cancel());
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: SNAP });
        return;
      }
      const r = el.getBoundingClientRect();
      el.getAnimations().forEach((a) => a.cancel());
      if (fromLine) {
        // The full-height wheel unfolds out of the divider line (scaled from the line itself).
        const origin = `50% ${div - r.top}px`;
        el.animate(
          [
            { transform: "scaleY(0)", transformOrigin: origin, opacity: 0 },
            { transform: "scaleY(1)", transformOrigin: origin, opacity: 1 },
          ],
          { duration: 250, easing: SNAP },
        );
        return;
      }
      const fromY = div - (r.top + Math.min(r.height, 40) / 2);
      el.animate(
        [
          { transform: `translateY(${fromY}px) scaleY(0)`, opacity: 0 },
          { transform: "translateY(0) scaleY(1)", opacity: 1 },
        ],
        { duration: 250, easing: SNAP },
      );
    };
    bannerRef.current?.getAnimations().forEach((a) => a.cancel());
    escRef.current?.getAnimations().forEach((a) => a.cancel());
    pop(bannerRef.current);
    pop(indexRef.current, true);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot flag consumed by this effect
    setZipIn(false);
  }, [zipIn, page]);

  // Project opened: remember where it came from; gallery tile → hero growth.
  useLayoutEffect(() => {
    if (page !== "project" || !project) return;
    const grow = pendingGrow;
    pendingGrow = null;
    const hero = contentRef.current?.querySelector<HTMLElement>("[data-m-hero]");
    if (grow && grow.slug === project.slug && hero && !reducedMotion()) {
      hero.style.visibility = "hidden";
      setGrowing({ media: [project.thumb], from: grow.from, to: rectOf(hero.getBoundingClientRect()) });
    }
  }, [page, project]);

  /**
   * Wheel → project (William 2026-11-26): the tapped line rises from the slot into the header, replacing
   * WILLIAM_WALLACE_DYACK (which fades up and out); the landing goes behind the frosted glass; the content fades
   * down into view, staggered. Movement on --ease-snap (on-screen move), entrances on --ease-out; all WAAPI
   * (compositor) so it stays smooth while the route loads. Reduced motion: fades only.
   */
  const [nameOut, setNameOut] = useState(false);
  const nameOutRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    if (page !== "project" || !project) return;
    const rise = pendingRise;
    pendingRise = null;
    if (!rise || rise.slug !== project.slug) return;
    const reduced = reducedMotion();
    const easeOut = getComputedStyle(document.documentElement).getPropertyValue("--ease-out").trim() || "cubic-bezier(0.23, 1, 0.32, 1)";
    const MOVE = 400;

    // 1. The line rises from the slot into the header.
    const label = bannerRef.current?.querySelector<HTMLElement>("[data-banner-label]");
    if (label) {
      const r = label.getBoundingClientRect();
      const dy = rise.fromY - (r.top + r.height / 2);
      if (reduced) label.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, easing: SNAP });
      else label.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: MOVE, easing: SNAP });
    }
    // The wheel's own copy of the line stays hidden while it travels (it's behind the glass afterwards).
    const row = indexRef.current?.querySelector<HTMLElement>(`[data-wheel-item="${rise.slug}"]`);
    row?.animate([{ opacity: 0 }, { opacity: 0 }], { duration: MOVE });
    // The name it replaces fades up and out.
    const name = nameOutRef.current;
    const nameAnim = name?.animate(
      reduced
        ? [{ opacity: 1 }, { opacity: 0 }]
        : [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-8px)" }],
      { duration: 200, easing: easeOut, fill: "forwards" },
    );
    nameAnim?.finished.then(() => setNameOut(false), () => {});
    if (!nameAnim) setNameOut(false);

    // 2. The landing goes behind the frosted glass.
    frostRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, easing: SNAP });

    // 3. ESC and the content fade down into view (only what's on screen is staggered; the rest just shows).
    // ESC waits until the rising line has passed its row (≈ 320ms), so the two never overlap.
    escRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, delay: reduced ? 0 : 320, easing: easeOut, fill: "backwards" });
    const content = contentRef.current;
    if (!content) return;
    const items = [...content.querySelectorAll<HTMLElement>("[data-m-hero], .m-reveal")];
    let n = 0;
    for (const el of items) {
      el.getAnimations().forEach((a) => a.cancel()); // replaces the default 0.75 s m-reveal fade
      if (el.getBoundingClientRect().top > window.innerHeight) continue;
      el.animate(
        reduced
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [{ opacity: 0, transform: "translateY(-8px)" }, { opacity: 1, transform: "none" }],
        { duration: 300, delay: 150 + n * 50, easing: easeOut, fill: "backwards" },
      );
      n++;
    }
  }, [page, project]);

  // Back on the gallery from a project: the hero shrinks back into its tile.
  useLayoutEffect(() => {
    if (page !== "gallery") return;
    const shrink = pendingShrink;
    pendingShrink = null;
    if (!shrink || reducedMotion()) return;
    const tile = document.querySelector<HTMLElement>(`[data-m-tile="${shrink.slug}"]`);
    const p = getProject(shrink.slug);
    if (!tile || !p) return;
    tile.style.visibility = "hidden";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the clone needs the measured tile rect
    setGrowing({ media: [p.thumb], from: shrink.from, to: rectOf(tile.getBoundingClientRect()), reverse: true });
  }, [page]);

  const onGrown = useCallback(() => {
    document.querySelectorAll<HTMLElement>("[data-m-hero], [data-m-tile]").forEach((el) => (el.style.visibility = ""));
    setGrowing(null);
  }, []);

  // --- Toggle (+ / ×): × on the menu and About; + elsewhere.
  const [opening, setOpening] = useState(false); // "+" turns to "×" on tap, while the content fades away
  const [closing, setClosing] = useState(false); // "×" turns back to "+" on tap, while the menu springs up
  const crossed = (page === "menu" && !closing) || page === "about" || opening;
  const onToggle = () => {
    if (page === "menu") {
      closeMenu();
    } else if (page === "about") {
      ui.closeAbout();
      if (pathname !== "/" && pathname !== "/about") router.push("/", { scroll: false });
    } else {
      openMenu();
    }
  };

  /**
   * "+" (William 2026-11-26): the content goes behind the frosted glass, then the menu drops down from the divider
   * with the same spring as the name unravel. From the landing the frost fades in over the wheel; from a project /
   * the gallery (already frosted) their content fades out first. The "+" turns to "×" on tap.
   */
  const menuDrop = useRef<"landing" | "overlay" | null>(null);
  const fadingOut = useRef(false);
  const openMenu = async () => {
    if (fadingOut.current) return;
    if (onLanding) {
      menuDrop.current = "landing";
      setMenuOpen(true);
      return;
    }
    fadingOut.current = true;
    setOpening(true);
    const els = [overlayRef.current, escRef.current].filter(Boolean) as HTMLElement[];
    await Promise.all(
      els.map((el) =>
        el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: SNAP, fill: "forwards" }).finished.catch(() => {}),
      ),
    );
    fadingOut.current = false;
    menuDrop.current = "overlay";
    setOpening(false);
    setMenuOpen(true);
  };

  /**
   * Closing the menu (× or a tap on empty space) reverses the opening: the menu springs back up into the divider
   * line (same spring), then the frost fades off the wheel. Ends on the landing.
   */
  const closingRef = useRef(false);
  const closeMenu = async () => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    const menu = overlayRef.current;
    const reduced = reducedMotion();
    if (menu) {
      menu.getAnimations().forEach((a) => a.finish());
      const first = (menu.firstElementChild as HTMLElement | null) ?? menu;
      const dy = dividerY() - first.getBoundingClientRect().top;
      const css = getComputedStyle(document.documentElement);
      const spring = css.getPropertyValue("--ease-spring").trim() || "cubic-bezier(0.34, 1.35, 0.64, 1)";
      const anims = reduced
        ? [menu.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: SNAP, fill: "forwards" })]
        : [
            menu.animate([{ transform: "none" }, { transform: `translateY(${dy}px)` }], { duration: 300, easing: spring, fill: "forwards" }),
            menu.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: SNAP, fill: "forwards" }),
          ];
      await Promise.all(anims.map((a) => a.finished.catch(() => {})));
    }
    await frostRef.current
      ?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduced ? 200 : 250, easing: SNAP, fill: "forwards" })
      .finished.catch(() => {});
    closingRef.current = false;
    setClosing(false);
    // Over a project / the gallery the menu closes to the landing; the navigation closes the menu itself.
    if (pathname !== "/") router.push("/", { scroll: false });
    else setMenuOpen(false);
  };

  useLayoutEffect(() => {
    if (page !== "menu" || !menuDrop.current) return;
    const from = menuDrop.current;
    menuDrop.current = null;
    const menu = overlayRef.current;
    menu?.getAnimations().forEach((a) => a.cancel()); // the faded-out project content's fill
    const reduced = reducedMotion();
    // 1. The wheel goes behind the frosted glass.
    const frostMs = from === "landing" ? 250 : 0;
    if (frostMs) frostRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: frostMs, easing: SNAP });
    if (!menu) return;
    // 2. Then the menu drops down out of the divider line (held invisible until then: fill "backwards").
    if (reduced) {
      menu.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: frostMs, easing: SNAP, fill: "backwards" });
      return;
    }
    const css = getComputedStyle(document.documentElement);
    const spring = css.getPropertyValue("--ease-spring").trim() || "cubic-bezier(0.34, 1.35, 0.64, 1)";
    const easeOut = css.getPropertyValue("--ease-out").trim() || "cubic-bezier(0.23, 1, 0.32, 1)";
    const first = (menu.firstElementChild as HTMLElement | null) ?? menu; // the wrapper starts at the page top
    const dy = dividerY() - first.getBoundingClientRect().top; // menu's top starts on the divider line
    menu.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], {
      duration: 300,
      delay: frostMs,
      easing: spring,
      fill: "backwards",
    });
    menu.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: frostMs, easing: easeOut, fill: "backwards" });
  }, [page]);

  const onEsc = () => {
    if (page === "project") closeProject();
    else if (page === "about") {
      // About → ESC → back to the Menu (closeAbout navigates when About has its own URL).
      if (pathname === "/about") setReopenMenu(true);
      else setMenuOpen(true);
      ui.closeAbout();
    } else if (page === "gallery") ui.setView("list");
  };

  /**
   * Dead space (William 2026-11-26): on every mobile overlay page (menu, About, gallery, project) a tap anywhere that
   * isn't content closes it and goes back to the contents page: the menu springs up, About and the gallery close to
   * the index, a project closes like ESC (to the index, or to the gallery it was opened from).
   * Content that never closes: links, buttons, images/videos, text, the language picker.
   * Uses pointerdown/up, not click: iOS Safari doesn't fire click for taps on non-interactive areas. A tap must start
   * and end on dead space without moving (a scroll ends in pointercancel / moves), so scrolling never closes anything.
   */
  const deadSpace = useRef<() => void>(() => {});
  useEffect(() => {
    deadSpace.current = () => {
      if (page === "menu") closeMenu();
      else if (page === "about") {
        ui.closeAbout();
        if (pathname !== "/" && pathname !== "/about") router.push("/", { scroll: false });
      } else if (page === "gallery") ui.setView("list");
      else if (page === "project") closeProject();
    };
  });
  useEffect(() => {
    if (page === "landing") return;
    const CONTENT = "a, button, input, img, video, picture, figure, svg, p, h1, h2, h3, figcaption, [data-overlay]";
    let down: { x: number; y: number; id: number } | null = null;
    const isDead = (t: EventTarget | null) => t instanceof Element && !t.closest(CONTENT);
    const onDown = (e: PointerEvent) => {
      down = e.isPrimary && e.button === 0 && isDead(e.target) ? { x: e.clientX, y: e.clientY, id: e.pointerId } : null;
    };
    const onUp = (e: PointerEvent) => {
      const d = down;
      down = null;
      if (!d || e.pointerId !== d.id || !isDead(e.target)) return;
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return;
      deadSpace.current();
    };
    const onCancel = () => (down = null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("pointerup", onUp);
    document.addEventListener("pointercancel", onCancel);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onCancel);
    };
  }, [page]);

  const banner = page === "project" && project ? indexLine(project) : "WILLIAM_WALLACE_DYACK";

  return (
    <main className="m-root relative mx-auto w-full" style={{ maxWidth: 393 }}>
      {/* ---------- Landing (index); pinned in place while an overlay page covers it ---------- */}
      <div
        className="m-landing"
        aria-hidden={!onLanding || undefined}
        inert={!onLanding}
        // Always fixed full-screen in the centred 393pt column: opening "+" / About / a project never re-lays it out.
        style={{ position: "fixed", top: 0, left: "50%", width: "min(393px, 100%)", transform: "translateX(-50%)" }}
      >
        <MobileWheel
          wheelRef={indexRef}
          resetKey={ui.homeId}
          onOpen={(s, fromY) => {
            projectFrom.current = "landing";
            pendingRise = { slug: s, fromY };
            setNameOut(true);
            router.push(`/projects/${s}`, { scroll: false });
          }}
        />
      </div>

      {/* ---------- Overlay pages (frosted over the landing) ---------- */}
      {!onLanding && (
        <>
          <div ref={frostRef} className="m-frost pointer-events-none fixed inset-0" aria-hidden />
          <div ref={overlayRef} className="relative px-20" style={{ paddingTop: "var(--m-y-298)" }}>
            {page === "menu" && (
              <MobileMenu
                onAbout={() => {
                  setMenuOpen(false);
                  ui.openAbout();
                }}
                onGallery={() => {
                  setMenuOpen(false);
                  ui.setView("gallery");
                }}
              />
            )}
            {page === "about" && <MobileAbout />}
            {page === "gallery" && (
              <MobileGallery
                onOpen={(s, rect) => {
                  projectFrom.current = "gallery";
                  pendingGrow = { slug: s, from: rect };
                  router.push(`/projects/${s}`, { scroll: false });
                }}
              />
            )}
            {page === "project" && project && (
              <div ref={contentRef} key={project.slug}>
                <h2 className="sr-only" translate="no">
                  {indexLine(project)}
                </h2>
                <MobileProjectContent project={project} onBackToTop={() => scrollTop()} />
              </div>
            )}
          </div>
        </>
      )}

      {/* ---------- Fixed top bar ---------- */}
      <div className="m-fixed-col pointer-events-none fixed top-0 z-30" style={{ height: "var(--m-y-234)" }}>
        {/* Glass above the divider: content fades out as it passes up behind it. */}
        <div className="m-bar-glass absolute inset-0" style={{ opacity: bar }} aria-hidden />
        {/* Clock and +/× are always there, on the landing too (William 2026-11-26); only the glass and divider fade with scroll. */}
        <div className="pointer-events-auto absolute" style={{ left: 20, top: "var(--m-top)" }}>
          <Clock />
        </div>
        <button
          type="button"
          onClick={onToggle}
          aria-label={crossed ? t("closeMenu") : t("openMenu")}
          aria-expanded={page === "menu"}
          className="absolute flex cursor-pointer items-start justify-end"
          style={{
            right: 0,
            top: "calc(var(--m-top) - 15px)",
            width: 64,
            height: 44,
            padding: "15px 20px 0 0",
            pointerEvents: "auto",
          }}
        >
          <span className="m-toggle text-serifs block text-ink" data-crossed={crossed}>
            +
          </span>
        </button>
        {/* The page's h1: the name, or the open project's index line. */}
        <h1 ref={bannerRef} className="absolute inset-x-0 flex justify-center" style={{ top: "var(--m-y-156)" }}>
          {page === "project" ? (
            <>
              <span data-banner-label className="text-serifs whitespace-nowrap text-active" translate="no">
                {banner}
              </span>
              {nameOut && (
                <span ref={nameOutRef} aria-hidden className="text-serifs absolute whitespace-nowrap text-ink" translate="no">
                  WILLIAM_WALLACE_DYACK
                </span>
              )}
            </>
          ) : (
            <NameButton className="pointer-events-auto text-ink" />
          )}
        </h1>
        {(page === "project" || page === "about" || page === "gallery") && (
          <div ref={escRef} className="absolute inset-x-0 flex justify-center" style={{ top: "calc(var(--m-y-195) - 15px)" }}>
            <button
              type="button"
              onClick={onEsc}
              className="text-serifs pointer-events-auto cursor-pointer px-20 text-muted underline"
              style={{ height: 44, paddingTop: 15 }}
              translate="no"
            >
              ESC
            </button>
          </div>
        )}
        <div
          className="absolute left-1/2 -translate-x-1/2 bg-muted"
          style={{ top: "var(--m-y-234)", width: 201, height: 0.25, opacity: bar }}
          aria-hidden
        />
      </div>

      {growing && <GrowingTile flight={growing} onDone={onGrown} />}
    </main>
  );

  function scrollTop() {
    const start = window.scrollY;
    if (!start) return;
    if (reducedMotion()) return window.scrollTo(0, 0);
    const d = Math.min(900, 300 + start * 0.15);
    const t0 = performance.now();
    const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / d);
      window.scrollTo(0, start * (1 - ease(k)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
}

/** Divider line position in the viewport (y 234 in the iPhone frame, safe-area aware). */
function dividerY() {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--m-top");
  return (parseFloat(v) || 59) + 175;
}

/* ------------------------------------------------------------------ */

/** Wheel row height (44pt tap rows). */
const ROW = 44;
/** The drum: a radius of RADIUS_ROWS rows (a small, tight wheel — ~4–5 lines visible each side of the slot),
 *  seen through a perspective of PERSPECTIVE × radius. Rows fade to EDGE_OPACITY as they turn away. */
const RADIUS_ROWS = 2.75;
/** Focal slot, below the divider: at rest the DOMESTICS header's text sits on the first-content line (y 298,
 *  64pt below the divider; its 44pt row starts 15pt higher) with (001) right under it in the slot (y ≈ 349).
 *  Scrolled mid-list, the top of the drum tucks up behind the bar glass. */
const SLOT_BELOW_DIVIDER = 64 - 15 + ROW + ROW / 2;
const PERSPECTIVE = 2.2;
const EDGE_OPACITY = 0.2;

/** ease-in-out cubic: the same curve as --ease-snap. */
const easeSnap = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

/**
 * IPHONE / LANDING index as a scroll wheel (William 2026-11-26), like Apple's timer picker.
 * The 11 projects snap (CSS scroll snap) into a focal slot just below the divider (y ≈ 349); the line in the slot is blue (active) and only it unravels its name — the others show their number.
 * Group headers stay as black labels that scroll past the slot without snapping (50pt between groups).
 * Rows sit on a 3D drum: each row's layout distance from the slot is an arc length on a cylinder, so it is drawn
 * at R·sinθ, pushed back by R(1 − cosθ) and tilted by θ (scroll-linked). Reduced motion: flat, fade only.
 * Tap an inactive line → it scrolls into the slot; tap the active line → its project opens.
 * Keyboard / assistive-tech activation (no pointer) opens the project directly.
 */
function MobileWheel({
  onOpen,
  wheelRef,
  resetKey,
}: {
  onOpen: (slug: string, fromY: number) => void;
  wheelRef: React.RefObject<HTMLDivElement | null>;
  resetKey: number;
}) {
  const t = useTranslations("ui");
  const pathname = usePathname();
  const current = slugFromPath(pathname);
  const [active, setActive] = useState<string>(current ?? projects[0].slug);
  const activeRef = useRef(active);
  const tween = useRef(0);

  /** The slot's centre, measured inside the wheel (the wheel's top is the top of the screen). */
  const focal = useCallback(() => dividerY() + SLOT_BELOW_DIVIDER, []);
  const rowOf = useCallback(
    (slug: string) => wheelRef.current?.querySelector<HTMLElement>(`[data-wheel-item="${slug}"]`) ?? null,
    [wheelRef],
  );

  /**
   * Geometry cache: rows, their layout centres, the slot and the reduced-motion flag are measured once (mount,
   * resize, fonts) — never per frame. Per scroll frame the wheel only reads scrollTop and writes transforms, so
   * there are no forced layouts and the drum keeps up with the finger.
   */
  const geo = useRef<{ rows: HTMLElement[]; centres: number[]; slugs: (string | undefined)[]; focal: number; reduced: boolean } | null>(null);
  const measureGeo = useCallback(() => {
    const wheel = wheelRef.current;
    if (!wheel) return null;
    const rows = [...wheel.querySelectorAll<HTMLElement>("[data-wheel-row]")];
    geo.current = {
      rows,
      centres: rows.map(centreOf),
      slugs: rows.map((el) => el.dataset.wheelItem),
      focal: focal(),
      reduced: reducedMotion(),
    };
    return geo.current;
  }, [focal, wheelRef]);

  // Place every row on the drum by its distance from the slot, and make the nearest project the active one.
  const update = useCallback(() => {
    const wheel = wheelRef.current;
    const g = geo.current ?? measureGeo();
    if (!wheel || !g) return;
    const top = wheel.scrollTop;
    const r = ROW * RADIUS_ROWS;
    const persp = Math.round(r * PERSPECTIVE);
    let best: string | undefined;
    let bestD = Infinity;
    for (let i = 0; i < g.rows.length; i++) {
      const d = g.centres[i] - top - g.focal;
      placeOnDrum(g.rows[i], d, r, persp, g.reduced);
      const slug = g.slugs[i];
      if (slug && Math.abs(d) < bestD) {
        bestD = Math.abs(d);
        best = slug;
      }
    }
    if (best && best !== activeRef.current) {
      activeRef.current = best;
      setActive(best);
    }
  }, [measureGeo, wheelRef]);

  /** Bring a row into the slot: eased on --ease-snap (snap paused while it runs); instant with reduced motion. */
  const scrollToRow = useCallback(
    (el: HTMLElement, instant = false) => {
      const wheel = wheelRef.current;
      if (!wheel) return;
      cancelAnimationFrame(tween.current);
      const max = wheel.scrollHeight - wheel.clientHeight;
      const to = Math.max(0, Math.min(centreOf(el) - (geo.current?.focal ?? focal()), max));
      const from = wheel.scrollTop;
      if (instant || reducedMotion() || Math.abs(to - from) < 1) {
        wheel.style.scrollSnapType = "";
        wheel.scrollTop = to;
        update();
        return;
      }
      const d = Math.min(900, 300 + Math.abs(to - from) * 0.15); // same distance rule as BACK TO TOP
      const t0 = performance.now();
      wheel.style.scrollSnapType = "none";
      const step = (now: number) => {
        const k = Math.min(1, (now - t0) / d);
        wheel.scrollTop = from + (to - from) * easeSnap(k);
        if (k < 1) tween.current = requestAnimationFrame(step);
        else wheel.style.scrollSnapType = "";
      };
      tween.current = requestAnimationFrame(step);
    },
    [focal, update, wheelRef],
  );

  // Start on the open project (shared link) or (001); pressing the name resets to (001).
  const startSlug = useRef(current ?? projects[0].slug);
  const lastReset = useRef(resetKey);
  useLayoutEffect(() => {
    let slug = startSlug.current;
    if (resetKey !== lastReset.current) {
      lastReset.current = resetKey;
      slug = projects[0].slug;
    }
    const el = rowOf(slug);
    if (el) scrollToRow(el, true);
  }, [resetKey, rowOf, scrollToRow]);

  // Each name's full width (--w), so it can grow from 0 to exactly that; re-measured once fonts load and on resize.
  useEffect(() => {
    const measure = () =>
      wheelRef.current?.querySelectorAll<HTMLElement>(".m-name").forEach((el) => {
        el.style.setProperty("--w", `${(el.firstElementChild as HTMLElement).offsetWidth}px`);
      });
    measure();
    document.fonts?.ready.then(() => {
      measure();
      measureGeo();
      update();
    });
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measureGeo, update, wheelRef]);

  // Scroll → update in the same frame (scroll events already fire once per frame; a rAF hop would lag a frame).
  // Resize (Safari's bars change the visible height) / reduced-motion change → re-measure, keep the active line in the slot.
  useEffect(() => {
    const wheel = wheelRef.current;
    if (!wheel) return;
    const onResize = () => {
      measureGeo();
      const el = rowOf(activeRef.current);
      if (el) scrollToRow(el, true);
    };
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    measureGeo();
    update();
    wheel.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", onResize);
    mq.addEventListener("change", onResize);
    return () => {
      cancelAnimationFrame(tween.current);
      wheel.removeEventListener("scroll", update);
      window.removeEventListener("resize", onResize);
      mq.removeEventListener("change", onResize);
    };
  }, [measureGeo, rowOf, scrollToRow, update, wheelRef]);

  return (
    <div ref={wheelRef} className="m-wheel" style={{ "--m-slot": `${SLOT_BELOW_DIVIDER}px` } as React.CSSProperties}>
      <nav id="projects" aria-label={t("projectsLabel")} className="flex flex-col" style={{ gap: 50 }}>
        {groups.map(({ name, projects: list }) => (
          <div key={name}>
            <button
              type="button"
              data-wheel-row
              onClick={() => {
                const el = rowOf(list[0].slug);
                if (el) scrollToRow(el);
              }}
              className="m-wheel-row text-serifs flex h-44 w-full cursor-pointer items-start justify-center pt-15 text-ink"
            >
              {t(name)}
            </button>
            <ul>
              {list.map((p) => {
                const isActive = active === p.slug;
                return (
                  <li key={p.slug}>
                    <button
                      type="button"
                      translate="no"
                      data-wheel-row
                      data-wheel-item={p.slug}
                      aria-current={isActive || undefined}
                      aria-label={indexLine(p)}
                      onClick={(e) => {
                        // detail 0 = keyboard / assistive tech: open straight away.
                        if (isActive || e.detail === 0) {
                          const r = e.currentTarget.getBoundingClientRect();
                          onOpen(p.slug, r.top + 15 + 7); // the text line's centre (15pt top padding, 14pt line)
                          return;
                        }
                        scrollToRow(e.currentTarget);
                      }}
                      className={`m-wheel-row m-wheel-item text-serifs index-line flex w-full cursor-pointer items-start justify-center whitespace-nowrap pt-15 ${
                        isActive ? "text-active" : "text-muted"
                      }`}
                      style={{ height: ROW }}
                    >
                      {numberLabel(p)}
                      <span className="m-name" aria-hidden data-revealed={isActive}>
                        <span>{"\u00a0" + indexName(p)}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}

/** Draw one wheel row on the drum, `d` px (layout) from the slot: arc length → angle θ; at R·sinθ, R(1 − cosθ) back,
 *  tilted by θ, fading as it turns away; hidden past 90°. Reduced motion: flat (fade only). */
function placeOnDrum(el: HTMLElement, d: number, r: number, persp: number, reduced: boolean) {
  const theta = d / r;
  if (Math.abs(theta) >= Math.PI / 2) {
    el.style.visibility = "hidden";
    return;
  }
  el.style.visibility = "";
  const facing = Math.cos(theta); // 1 in the slot, 0 edge-on
  el.style.opacity = String(EDGE_OPACITY + (1 - EDGE_OPACITY) * facing);
  el.style.transform = reduced
    ? ""
    : `perspective(${persp}px) translate3d(0, ${(r * Math.sin(theta) - d).toFixed(1)}px, ${(r * (facing - 1)).toFixed(1)}px) rotateX(${(-theta).toFixed(4)}rad)`;
}

/** A row's centre in the wheel's scrolling content (layout position — ignores the drum transforms;
 *  the wheel is the rows' offsetParent). */
function centreOf(el: HTMLElement) {
  return el.offsetTop + el.offsetHeight / 2;
}

/** IPHONE / MENU: ABOUT, EMAIL, LANGUAGE, GALLERY — centred, black, 44pt rows 14pt apart. */
function MobileMenu({ onAbout, onGallery }: { onAbout: () => void; onGallery: () => void }) {
  const t = useTranslations("ui");
  const ui = useSiteUI();
  const row = "text-serifs flex h-44 w-full cursor-pointer items-start justify-center pt-15 text-ink";
  return (
    <nav className="-mx-20 flex flex-col" style={{ marginTop: -15, gap: 14 }}>
      <button type="button" className={row} onClick={onAbout}>
        {t("about")}
      </button>
      <button type="button" className={row} onClick={ui.copyEmail} aria-label={`${t("email")}, ${t("copyEmail")}`}>
        {t("email")}
      </button>
      <button type="button" className={row} onClick={() => ui.setLangOpen(true)} aria-haspopup="dialog" aria-label={`${t("languageMobile")}, ${t("chooseLanguage")}`}>
        {t("languageMobile")}
      </button>
      <button type="button" className={row} onClick={onGallery}>
        {t("gallery")}
      </button>
    </nav>
  );
}

/** IPHONE / ABOUT: portrait + caption, then the downloads as 44pt underlined tap rows. */
function MobileAbout() {
  const t = useTranslations("ui");
  const link = "text-content-body flex h-44 w-full items-start justify-center pt-16 text-ink underline";
  return (
    <div className="flex flex-col items-center">
      <figure style={{ width: portrait.box[0] }}>
        <ProjectMedia media={portrait} sizes="160px" className="w-full" priority />
        <figcaption className="text-content-body" style={{ marginTop: 10 }}>
          {t("aboutTagline")}
        </figcaption>
      </figure>
      <div className="flex w-full flex-col" style={{ maxWidth: portrait.box[0], marginTop: 49, gap: 15 }}>
        <a className={link} href="/files/william-dyack-portfolio.pdf" target="_blank" rel="noopener">
          {t("portfolioDownload")}
        </a>
        <a className={link} href="/files/william-dyack-cv.pdf" target="_blank" rel="noopener">
          {t("cvDownload")}
        </a>
      </div>
    </div>
  );
}

/** IPHONE / GALLERY: 2 columns of square tiles (20pt gaps) across the 353pt column; tap opens the project. */
function MobileGallery({ onOpen }: { onOpen: (slug: string, from: Rect) => void }) {
  const t = useTranslations("ui");
  return (
    <ul aria-label={t("galleryLabel")} className="grid grid-cols-2 gap-20 pb-64">
      {projects.map((p) => (
        <li key={p.slug} data-m-tile={p.slug}>
          <Link
            href={`/projects/${p.slug}`}
            scroll={false}
            aria-label={indexLine(p)}
            onClick={(e) => {
              e.preventDefault();
              onOpen(p.slug, rectOf(e.currentTarget.getBoundingClientRect()));
            }}
            className="block"
          >
            <ProjectMedia media={p.thumb} sizes="45vw" className="w-full" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** A gallery tile growing into the hero (or the hero shrinking back into its tile). */
function GrowingTile({
  flight,
  onDone,
}: {
  flight: { media: Media[]; from: Rect; to: Rect; reverse?: boolean };
  onDone: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const px = (r: Rect) => ({ left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    const anim = el.animate([px(flight.from), px(flight.to)], { duration: 450, easing: SNAP, fill: "forwards" });
    let alive = true;
    anim.finished.then(() => alive && onDone(), () => {});
    return () => {
      alive = false;
    };
  }, [flight, onDone]);
  const m = flight.media[0];
  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed z-40 overflow-hidden"
      style={{ left: flight.from.left, top: flight.from.top, width: flight.from.width, height: flight.from.height }}
    >
      {m && <Image src={m.src} alt="" fill sizes="92vw" className="object-cover" />}
    </div>
  );
}
