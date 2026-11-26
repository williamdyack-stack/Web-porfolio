"use client";

import { usePathname, useRouter } from "@/i18n/navigation";
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { replayLoader } from "@/components/site/Loader";
import { slugFromPath } from "@/lib/heroFlight";

export const EMAIL = "williamdyack@gmail.com";

type View = "list" | "gallery";

type SiteUI = {
  about: boolean;
  openAbout: () => void;
  closeAbout: () => void;
  view: View;
  setView: (v: View) => void;
  langOpen: boolean;
  setLangOpen: (open: boolean) => void;
  /** Increments for each EMAIL press that should blink (repeats ignored while a blink runs). */
  flashId: number;
  copyEmail: () => void;
  endFlash: () => void;
  /** Where "close" goes when nothing else is open: "/" or "/gallery". */
  homePath: string;
  /** Pressing WILLIAM_WALLACE_DYACK: replays the loader and resets to the landing underneath it. */
  goHome: () => void;
  /** Increments on every goHome (mobile closes its menu and returns to the top). */
  homeId: number;
};

const Ctx = createContext<SiteUI | null>(null);

export function useSiteUI() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSiteUI must be used inside <SiteUIProvider>");
  return ctx;
}

/**
 * Shared state for the desktop overlays (About, list ↔ gallery, language picker, EMAIL blink),
 * kept in sync with the URL (/about, /gallery) so they have their own links and back/forward works.
 * Over an open project, About and the gallery don't change the URL (the project's link stays).
 */
export function SiteUIProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [about, setAbout] = useState(pathname === "/about");
  const [view, setViewState] = useState<View>(pathname === "/gallery" ? "gallery" : "list");
  const [langOpen, setLangOpen] = useState(false);
  const [flashId, setFlashId] = useState(0);
  const [homeId, setHomeId] = useState(0);
  const flashing = useRef(false);

  // Follow the URL (direct links, back/forward).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    if (pathname === "/about") setAbout(true);
    else if (lastPath === "/about") setAbout(false);
    if (pathname === "/gallery") setViewState("gallery");
    else if (lastPath === "/gallery" && pathname === "/") setViewState("list");
  }

  const onProject = slugFromPath(pathname) !== null;
  const homePath = view === "gallery" ? "/gallery" : "/";

  const openAbout = useCallback(() => {
    setAbout(true);
    if (!onProject && pathname !== "/about") router.push("/about", { scroll: false });
  }, [onProject, pathname, router]);

  const closeAbout = useCallback(() => {
    setAbout(false);
    if (pathname === "/about") router.push(homePath, { scroll: false });
  }, [pathname, homePath, router]);

  const setView = useCallback(
    (v: View) => {
      setViewState(v);
      if (!onProject && !about) router.push(v === "gallery" ? "/gallery" : "/", { scroll: false });
    },
    [onProject, about, router],
  );

  const copyEmail = useCallback(() => {
    const blink = () => {
      if (flashing.current) return; // exactly one blink per press; ignore repeats while it runs
      flashing.current = true;
      setFlashId((n) => n + 1);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(EMAIL).then(blink, () => (window.location.href = `mailto:${EMAIL}`));
    } else {
      window.location.href = `mailto:${EMAIL}`;
    }
  }, []);

  const endFlash = useCallback(() => {
    flashing.current = false;
  }, []);

  const goHome = useCallback(() => {
    replayLoader(); // covers the screen instantly; the reset below happens underneath it
    setAbout(false);
    setLangOpen(false);
    setViewState("list");
    setHomeId((n) => n + 1);
    if (pathname !== "/") router.push("/", { scroll: false });
    window.scrollTo(0, 0);
  }, [pathname, router]);

  const value = useMemo(
    () => ({ about, openAbout, closeAbout, view, setView, langOpen, setLangOpen, flashId, copyEmail, endFlash, homePath, goHome, homeId }),
    [about, openAbout, closeAbout, view, setView, langOpen, flashId, copyEmail, endFlash, homePath, goHome, homeId],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
