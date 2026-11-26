# Figma handoff audit (Next.js App Router + Tailwind)

File: Website-Upodate (wBXRXVeidpnCyt6UiJszqh). Audited and tidied 2026-11-25.
Pages: **Handoff** (build from this only), **Components** (reference components), **Archive** (ignore).
Behaviour, layout rules and decisions live in `docs/design-brief.md` (authoritative where they differ). Asset paths: `docs/asset-manifest.md`.

---

## 1. Design tokens & styles

| Type | Contents |
|---|---|
| Colour variables ("Colours") | `Ink` #000000, `muted` #A7A7A7, `active` #0000EE, `paper` #FFFFFF, `diffuse` #FFFFFF @ 60%. Bound to every solid colour in the file. |
| Spacing variables ("Spacing") | `space/4, 12, 20, 24, 32, 50, 64, 66, 96, 120` + `size/tap-target` 44. |
| Effect style | `Glass/Blur 8` (background blur 8) on the 64px DIFFUSE_TOP / DIFFUSE_BOTTOM glass bands. |
| Text styles | **Serifs** (Times New Roman 12/14, caps), **Content Headers** (Neue Haas Unica W1G Regular 12/18, caps), **Content Body** (Unica Light 10/14), **Email pressed** (Unica Bold 400/321, −7%), **Iphone Email Pressed** (Unica Bold 115/96, −4%), **Language picker** (Unica Bold 202/211, −4%, caps); mobile picker Unica Bold 83/89, −4%, caps. |

- Tailwind: `colors.{ink,muted,active,paper,diffuse}`; extend `spacing` with the space tokens; `--ease-snap: cubic-bezier(0.65,0,0.35,1)` for all motion.
- Project index group spacing is **not** a token: groups are spread `space-between` from the ABOUT line to the EMAIL line (≈30px at 1440 × 1117).
- Deliberately unbound spacing: mobile tap-row offsets 14 / 15 / 49, mobile gallery header 25, CANTILEVER PROCESS header offset 40, REIGER STEP_GRID 54 / 44.
- **Fonts:** Adobe Fonts CSS kit `bne1rsi` (Unica + Times New Roman, every page) and JS kit `ppg2ylf` (Japanese, `ja` pages only), licensed via William's subscription. See "Font loading" in `docs/design-brief.md`.

---

## 2. Structure & naming
- Handoff page rows: DESKTOP — STATES, DESKTOP — PROJECT CONTENT, TABLET, IPHONE. Naming: `DESKTOP / <STATE> / <PROJECT>`, `TABLET / …`, `IPHONE / …`, `<PROJECT>_CONTENT_STRUCTURED`. Red row labels are notes, not for build.
- All Handoff frames use auto layout (desktop pages = Figma Grid auto layout = CSS Grid), except the deliberate absolute GALLERY_GRID, glass bands and overlay text (EMAIL COPIED, language picker).
- Image layers: `HERO_IMAGE`, `HERO_IMAGE_SOURCE` (cropped hero), `IMAGE / <NAME>`, `ANIMATION / …`, `VIDEO / …`, `HOVER_THUMB / …`, `THUMB / <PROJECT>`; rows `ROW / …`; figures `FIGURE / …`.

### Layer names → Next.js component map
| Figma | Component |
|---|---|
| Left column (clock, ABOUT, EMAIL, ENGLISH, GALLERY/LIST) | `SideNav`, `Clock`, `NavLink`, `EmailCopyLink` + `EmailCopiedFlash`, `LanguageLink` + `LanguagePicker` |
| PROJECT_INDEX / GROUP_* / lines | `ProjectIndex`, `IndexGroup` (+ `BulgeUnderline`), `IndexItem` |
| HOVER_THUMB (cols 4–5, ABOUT row) | `HoverPreview` |
| ITEM_DETAIL / PINNED / SCROLL_CONTENT | `ProjectPanel`, `PinnedRail` (EscButton + SectionLabel), `ProjectScroll` |
| SECTION / …, SECTION_HEADER, SECTION_BODY | `ContentSection` |
| FIGURE / …, ROW / …, IMAGE / …, VIDEO / …, ANIMATION / … | `Figure`, `ImageRow`, `ProjectImage`, `LoopVideo` |
| FOOTER / BACK_TO_TOP | `BackToTop` |
| DIFFUSE_TOP / DIFFUSE_BOTTOM | `GlassEdge` |
| GALLERY_GRID / THUMB | `GalleryGrid`, `GalleryTile` |
| ABOUT content, DOWNLOADS | `AboutPanel`, `DownloadLink` |
| IPHONE top bar (CLOCK, MENU_TOGGLE, banner, ESC, DIVIDER) | `MobileTopBar`, `MenuToggle`, `Divider` |
| MENU / TAP rows | `MobileMenu`, `TapRow` |

## 3. Components (reference only)
Components page: IndexItem (Default / Hover / Pressed), IndexGroupHeader (Default / Hover / Open), NavLink, EscButton, MenuToggle (+ / ×), Clock, BackToTop, GlassEdge, Divider, EmailCopiedFlash (Desktop / Mobile), GalleryTile (Default / Hover), Figure. Each has a behaviour description. Handoff frames use the original layers, not instances; treat the components as the definitive states.

## 4. Assets
See `docs/asset-manifest.md`: ~120 unique images, 3 videos, 8 GIF animations mapped to `public/` paths with format rules. PDFs and email supplied; favicon and Open Graph image still to come.

## 5. Breakpoints & behaviour (details in `docs/design-brief.md`)
- ≥ 834px: desktop grid, compressing smoothly from 1440 (col 1 291.2 → 100px; cols 2–5 and images shrink; text doesn't).
- < 834px: mobile layout, a 393pt column centred in the window.
- Height: left column spreads from banner to 32px above the bottom; content spacing never changes.
