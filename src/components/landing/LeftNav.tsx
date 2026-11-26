"use client";

import { useTranslations } from "next-intl";
import { useSiteUI } from "@/components/site/SiteUI";
import { NavLink } from "./NavLink";

/** Left column: ABOUT (row 3), EMAIL (row 4), ENGLISH top / GALLERY ⇄ LIST bottom of row 5. */
export function LeftNav() {
  const ui = useSiteUI();
  const t = useTranslations("ui");

  return (
    <>
      <div className="flex items-start" style={{ gridColumn: 1, gridRow: 3 }}>
        <NavLink
          active={ui.about}
          aria-expanded={ui.about}
          onClick={() => (ui.about ? ui.closeAbout() : ui.openAbout())}
          data-overlay-trigger
        >
          {t("about")}
        </NavLink>
      </div>
      <div className="flex items-start" style={{ gridColumn: 1, gridRow: 4 }}>
        {/* Copies the address; the label never changes — the giant EMAIL / COPIED blink confirms it. */}
        <NavLink onClick={ui.copyEmail} aria-label={`${t("email")}, ${t("copyEmail")}`} data-overlay-trigger>
          {t("email")}
        </NavLink>
      </div>
      <div className="flex flex-col items-start justify-between" style={{ gridColumn: 1, gridRow: 5 }}>
        {/* Shows the current language's own name (ENGLISH, FRANÇAIS, DEUTSCH, ESPAÑOL, 日本語). */}
        <NavLink onClick={() => ui.setLangOpen(true)} aria-haspopup="dialog" aria-label={`${t("languageName")}, ${t("chooseLanguage")}`} data-overlay-trigger>
          {t("languageName")}
        </NavLink>
        <NavLink
          onClick={() => ui.setView(ui.view === "gallery" ? "list" : "gallery")}
          aria-pressed={ui.view === "gallery"}
          data-overlay-trigger
        >
          {ui.view === "gallery" ? t("list") : t("gallery")}
        </NavLink>
      </div>
    </>
  );
}
