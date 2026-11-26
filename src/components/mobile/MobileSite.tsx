"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Clock } from "@/components/landing/Clock";
import { ProjectMedia } from "@/components/ProjectMedia";
import { NameButton } from "@/components/site/NameButton";
import { useSiteUI } from "@/components/site/SiteUI";
import { getProject, groups, indexLine, indexName, numberLabel, portrait, projects } from "@/content/projects";
import type { Group, Media } from "@/content/types";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { slugFromPath } from "@/lib/heroFlight";
import { MobileProjectContent } from "./MobileProjectContent";

const SNAP = "cubic-bezier(0.65, 0, 0.35, 1)";
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Scroll distance over which the top bar fades in on the landing (brief: 60–100pt; tune in browser). */
const BAR_FADE = 80;

type Page = "landing" | "menu" | "about" | "gallery" | "project";
type Rect = { left: number; top: number; width: number; height: number };
const rectOf = (r: DOMRect): Rect => ({ left: r.left, top: r.top, width: r.width, height: r.height });

/** Gallery ⇄ project hand-off (tile grows into the hero / hero shrinks back into its tile). */
let pendingGrow: { slug: string; from: Rect } | null = null;
let pendingShrink: { slug: string; from: Rect } | null = null;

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

  // --- Landing scroll: saved when an overlay page opens (the landing is pinned there underneath),
  // restored exactly when it closes. The gallery's scroll is kept the same way around a project.
  const [frozenAt, setFrozenAt] = useState<number | null>(null);
  const [savedScroll, setSavedScroll] = useState({ landing: 0, gallery: 0 });
  const [pagePrev, setPagePrev] = useState<Page>(page);
  if (page !== pagePrev) {
    setPagePrev(page);
    // Page changes only ever happen in the browser, so reading the scroll position here is safe.
    if (pagePrev === "landing") {
      setFrozenAt(window.scrollY);
      setSavedScroll((v) => ({ ...v, landing: window.scrollY }));
    }
    if (pagePrev === "gallery" && page === "project") setSavedScroll((v) => ({ ...v, gallery: window.scrollY }));
    if (page === "landing") setFrozenAt(null);
  }
  // Pressing the name (goHome): close the menu (even when already on "/") and land at the top of the list.
  const [lastHome, setLastHome] = useState(ui.homeId);
  if (ui.homeId !== lastHome) {
    setLastHome(ui.homeId);
    setMenuOpen(false);
    setSavedScroll((v) => ({ ...v, landing: 0 }));
  }
  const prevPage = useRef<Page>(page);
  const projectFrom = useRef<"landing" | "gallery">("landing");
  const barShown = useRef(false);

  useLayoutEffect(() => {
    const prev = prevPage.current;
    prevPage.current = page;
    if (prev === page) return;
    if (page === "landing") {
      // Back part-way down the list: the bar and divider stay (no fade-out, no flicker); at the top they don't.
      barShown.current = savedScroll.landing > 0;
      window.scrollTo(0, savedScroll.landing);
    }
    else if (page === "gallery" && prev === "project") window.scrollTo(0, savedScroll.gallery);
    else window.scrollTo(0, 0);
  }, [page, savedScroll]);

  // --- Top bar: on the landing it fades in with scrolling and stays until back at the very top.
  const [barOpacity, setBarOpacity] = useState(0);
  useEffect(() => {
    if (!onLanding) return;
    const onScroll = () => {
      const y = window.scrollY;
      if (y <= 0) {
        barShown.current = false;
        setBarOpacity(0);
      } else if (barShown.current) {
        setBarOpacity(1);
      } else {
        const o = Math.min(1, y / BAR_FADE);
        if (o >= 1) barShown.current = true;
        setBarOpacity(o);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [onLanding]);
  const bar = onLanding ? barOpacity : 1;

  // --- Refs for the opening / closing choreography.
  const bannerRef = useRef<HTMLDivElement>(null);
  const escRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [zipIn, setZipIn] = useState(false);
  const [growing, setGrowing] = useState<{ media: Media[]; from: Rect; to: Rect; reverse?: boolean } | null>(null);

  /** ESC on a project: zip into the divider, then the landing (or gallery) emerges from it. */
  const closeProject = useCallback(async () => {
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
      setZipIn(true);
    }
    router.push(back, { scroll: false });
  }, [router, slug]);

  // Landing emerges out of the divider: name pops up above it, the index pops out below it.
  useLayoutEffect(() => {
    if (!zipIn || page !== "landing") return;
    const div = dividerY();
    const pop = (el: HTMLElement | null) => {
      if (!el) return;
      const r = el.getBoundingClientRect();
      const fromY = div - (r.top + Math.min(r.height, 40) / 2);
      el.getAnimations().forEach((a) => a.cancel());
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
    pop(indexRef.current);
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
  const crossed = page === "menu" || page === "about";
  const onToggle = () => {
    if (page === "menu") {
      setMenuOpen(false);
      if (pathname !== "/") router.push("/", { scroll: false });
    } else if (page === "about") {
      ui.closeAbout();
      if (pathname !== "/" && pathname !== "/about") router.push("/", { scroll: false });
    } else {
      setMenuOpen(true);
    }
  };

  const onEsc = () => {
    if (page === "project") closeProject();
    else if (page === "about") {
      // About → ESC → back to the Menu (closeAbout navigates when About has its own URL).
      if (pathname === "/about") setReopenMenu(true);
      else setMenuOpen(true);
      ui.closeAbout();
    } else if (page === "gallery") ui.setView("list");
  };

  // About: a tap on empty space closes it, like ESC (back to the Menu). The portrait, text and links don't.
  const onEscRef = useRef(onEsc);
  useEffect(() => {
    onEscRef.current = onEsc;
  });
  useEffect(() => {
    if (page !== "about") return;
    const onClick = (e: MouseEvent) => {
      const t = e.target as Element;
      if (t.closest("a, button, figure, [data-overlay='language']")) return;
      onEscRef.current();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [page]);

  const banner = page === "project" && project ? indexLine(project) : "WILLIAM_WALLACE_DYACK";

  return (
    <div className="m-root relative mx-auto w-full" style={{ maxWidth: 393 }}>
      {/* ---------- Landing (index); pinned in place while an overlay page covers it ---------- */}
      <div
        className="m-landing"
        aria-hidden={!onLanding || undefined}
        inert={!onLanding}
        style={
          frozenAt !== null
            ? { position: "fixed", top: -frozenAt, left: "50%", width: "min(393px, 100%)", transform: "translateX(-50%)" }
            : undefined
        }
      >
        <div ref={indexRef} style={{ paddingTop: "var(--m-y-283)", paddingBottom: 64 }}>
          <MobileIndex
            onOpen={(s) => {
              projectFrom.current = "landing";
              router.push(`/projects/${s}`, { scroll: false });
            }}
          />
        </div>
      </div>

      {/* ---------- Overlay pages (frosted over the landing) ---------- */}
      {!onLanding && (
        <>
          <div className="m-frost pointer-events-none fixed inset-0" aria-hidden />
          <div className="relative px-20" style={{ paddingTop: "var(--m-y-298)" }}>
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
          aria-label={crossed ? "Close menu" : "Open menu"}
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
        <div ref={bannerRef} className="absolute inset-x-0 flex justify-center" style={{ top: "var(--m-y-156)" }}>
          {page === "project" ? (
            <p className="text-serifs whitespace-nowrap text-active" translate="no">
              {banner}
            </p>
          ) : (
            <NameButton className="pointer-events-auto text-ink" />
          )}
        </div>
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
    </div>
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

/**
 * IPHONE / LANDING index: centred 44pt tap rows, 50pt between groups; headers unravel their list.
 * Names unravel like on desktop — with a mouse, hovering a number reveals its name; opening a group reveals all —
 * but centred: the line grows out of the number with the same slight spring and re-centres as it widens.
 * Touch: tapping a number opens its project directly.
 */
function MobileIndex({ onOpen }: { onOpen: (slug: string) => void }) {
  const t = useTranslations("ui");
  const [open, setOpen] = useState<Group | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const pathname = usePathname();
  const current = slugFromPath(pathname);
  const [pressed, setPressed] = useState<string | null>(null);
  const active = pressed ?? current;
  const navRef = useRef<HTMLElement>(null);

  // Each name's full width (--w), so it can grow from 0 to exactly that; re-measured once fonts load and on resize.
  useEffect(() => {
    const measure = () =>
      navRef.current?.querySelectorAll<HTMLElement>(".m-name").forEach((el) => {
        el.style.setProperty("--w", `${(el.firstElementChild as HTMLElement).offsetWidth}px`);
      });
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  return (
    <nav ref={navRef} aria-label={t("projectsLabel")} className="flex flex-col" style={{ gap: 50 }}>
      {groups.map(({ name, projects: list }) => (
        <div key={name}>
          <button
            type="button"
            aria-expanded={open === name}
            onClick={() => setOpen((o) => (o === name ? null : name))}
            className="text-serifs flex h-44 w-full cursor-pointer items-start justify-center pt-15 text-ink"
          >
            {t(name)}
          </button>
          <ul>
            {list.map((p) => (
              <li key={p.slug}>
                <button
                  type="button"
                  translate="no"
                  aria-label={indexLine(p)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(p.slug)}
                  onPointerLeave={() => setHovered(null)}
                  onFocus={() => setHovered(p.slug)}
                  onBlur={() => setHovered(null)}
                  onClick={() => {
                    setPressed(p.slug);
                    onOpen(p.slug);
                  }}
                  className={`text-serifs index-line flex h-44 w-full cursor-pointer items-start justify-center whitespace-nowrap pt-15 ${
                    active === p.slug ? "text-active" : "text-muted"
                  }`}
                >
                  {numberLabel(p)}
                  <span
                    className="m-name"
                    aria-hidden
                    data-revealed={open === name || hovered === p.slug || active === p.slug}
                  >
                    <span>{"\u00a0" + indexName(p)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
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
      <button type="button" className={row} onClick={ui.copyEmail} aria-label={t("copyEmail")}>
        {t("email")}
      </button>
      <button type="button" className={row} onClick={() => ui.setLangOpen(true)} aria-haspopup="dialog">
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
