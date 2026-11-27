# Portfolio site: layout rules, interactions and open fixes

Figma file: Website-Upodate (wBXRXVeidpnCyt6UiJszqh). Last updated 2026-11-26.
This is the brief to hand Claude Code alongside the Figma links.

> **⚠ Before sending to Claude Code:** go through "Reminders before handoff" at the bottom of this note first.

## Figma file organisation (tidied 2026-11-25)
- **Handoff page — build only from this page.** Four labelled rows (red labels are notes, not for build):
  - DESKTOP — STATES: `DESKTOP / LANDING`, `/ INDEX_OPEN`, `/ HOVER / <PROJECT>`, `/ PRESSED / <PROJECT>`, `/ ABOUT`, `/ GALLERY`, `/ GALLERY_HOVER`, `/ EMAIL_COPIED`.
  - DESKTOP — PROJECT CONTENT: the 11 `<PROJECT>_CONTENT_STRUCTURED` frames (single source of content for every size).
  - TABLET — `TABLET / PRESSED / HUNTINGTON_TABLE (MIN 834)`.
  - IPHONE — `IPHONE / LANDING`, `/ LANDING_SCROLLED`, `/ MENU`, `/ MENU_EMAIL_COPIED`, `/ ABOUT`, `/ HUNTINGTON_TABLE`, `/ GALLERY`.
- **Components page:** reference components with variants and descriptions of their behaviour: IndexItem, IndexGroupHeader, NavLink, EscButton, MenuToggle, Clock, BackToTop, GlassEdge, Divider, EmailCopiedFlash, GalleryTile, Figure. The Handoff frames still use the original layers (not instances); map these components to code components.
- **Archive page:** legacy layouts, duplicates, scratch items and William's iPad sketch — ignore for the build.
- Layer naming: no "Frame NN" or file-named layers remain on the Handoff page. Images: `HERO_IMAGE`, `IMAGE / <NAME>`, `HOVER_THUMB / …`, `THUMB / <PROJECT>`. Asset paths: `docs/asset-manifest.md`.
- Node IDs in this note are unchanged by the renames.

## Project index (names, numbers, URLs)
Display names exactly as shown in the index (Serifs style). Slugs are lowercase-hyphenated.
| # | Group | Index line | Content frame | URL |
|---|---|---|---|---|
| 001 | DOMESTICS | (001) REIGER_LAMP_2026 | REIGER_LAMP_CONTENT_STRUCTURED | /projects/reiger-lamp |
| 002 | DOMESTICS | (002) HUNTINGTON_TABLE_2025 | HUNTINGTON_TABLE_CONTENT_STRUCTURED | /projects/huntington-table |
| 003 | DOMESTICS | (003) CANTILEVER_CHAIR_2025 | CANTILEVER_CHAIR_CONTENT_STRUCTURED | /projects/cantilever-chair |
| 004 | DOMESTICS | (004) WORKMANS_SHELF_2025 | WORKMANS_SHELF_CONTENT_STRUCTURED | /projects/workmans-shelf |
| 005 | DOMESTICS | (005) VESSEL_2025 | VESSEL_CONTENT_STRUCTURED | /projects/vessel |
| 006 | SOLUTIONS | (006) TEKNION_SEATING_JIG_2026 | TEKNION_SEATING_JIG_CONTENT_STRUCTURED | /projects/teknion-seating-jig |
| 007 | SOLUTIONS | (007) UPCYCLE_2025 | UPCYCLE_CONTENT_STRUCTURED | /projects/upcycle |
| 008 | SOLUTIONS | (008) MY_OCADU_2026 | MY_OCADU_CONTENT_STRUCTURED | /projects/my-ocadu |
| 009 | EXPLORATION | (009) TAPE_DISPENSER_2026 | TAPE_DISPENSER_CONTENT_STRUCTURED | /projects/tape-dispenser |
| 010 | EXPLORATION | (010) CASTINGS_2025 | CASTINGS_CONTENT_STRUCTURED | /projects/castings |
| 011 | EXPLORATION | (011) SKETCHES | SKETCHES_CONTENT_STRUCTURED | /projects/sketches |
- Collapsed state shows the numbers only, e.g. "(006)". (Some Figma frames still show legacy text, e.g. "(007) UPCYCLE_2025 +" in DESKTOP / PRESSED / UPCYCLE — the table above is authoritative; **there is no "+" after UPCYCLE_2025** (confirmed by William 2026-11-25; the stray "+" in layer 185:235 must be deleted by hand in Figma).)
- (011) SKETCHES has no year — intentional (confirmed 2026-11-25).

## Page grid
- 1440 × 1117 frame, 5 columns × 5 rows, 20px gaps, 32px padding top/right/bottom, 0 left padding.
- Column 1 is fixed at 291.2px (absorbs the left margin) so the left-column text sits flush on the page edge; columns 2–5 share the rest equally.
- Left column (fixed, never moves): clock (19:12:02) on row 2, ABOUT row 3, EMAIL row 4, ENGLISH top of row 5, GALLERY bottom of row 5.
- Column 2: WILLIAM_WALLACE_DYACK on row 2; PROJECT_INDEX from row 3.
- Colours: grey #A7A7A7 `muted` (**in code #767676** — darkened by William 2026-11-26 so grey text passes WCAG AA contrast, 4.5:1) (inactive nav, clock, inactive project lines, ESC), black `Ink` (name, group headers, active text), blue #0000EE `active` (active project line).

## Responsive behaviour: desktop → tablet → mobile
Confirmed by William 2026-11-25.
Frames: desktop 1440 reference **DESKTOP / PRESSED / HUNTINGTON_TABLE (110-2)**; tablet minimum **TABLET / PRESSED / HUNTINGTON_TABLE (MIN 834) (266-2)**, a structured rebuild of William's sketch (now on the Archive page, 262-281) (iPad Pro 11" portrait, 834 × 1194).
- **One layout from 1440 down to 834px.** The desktop 5 × 5 grid is kept at every width (same structure, same element positions in the grid, same 20px gaps and 32px top/right/bottom padding); everything just pulls tighter together as the window narrows. Above 1440 it behaves as designed.
- **Column 1 (left nav) shrinks** from 291.2px at 1440 to **100px** at 834, so the banner and index headers end up **64px** from the widest left-column item (GALLERY, 56px). Left-column text stays flush on the left edge.
  - Code: `col1 = clamp(100px, 100px + (100vw − 834px) × 0.3155, 291.2px)` (linear 100 → 291.2 between 834 and 1440), then `repeat(4, 1fr)`.
- **Columns 2–5 shrink equally** (259.2px at 1440 → 155.5px at 834), and **images shrink with them**: the hero/content column (cols 4–5) goes from 538px to 331px wide, keeping each image's aspect ratio (Huntington hero 538 × 278 → 331 × 171). The hover thumbnail box (cols 4–5, ABOUT row) and the frosted DIFFUSE strips (cols 3–5) shrink the same way.
- **ESC and SECTION_LABEL** stay right-aligned to the right edge of column 3, on the banner and EMAIL lines.
- **Project index text does not shrink or wrap.** Text stays 12px. When column 2 is narrower than the longest line (e.g. "(003) CANTILEVER_CHAIR_2025", 182px), the lines simply run on into column 3's empty space (as in William's sketch); allow overflow (`white-space: nowrap; overflow: visible`). Nothing else sits in column 3 at those heights (ESC is on the banner line, SECTION_LABEL on the EMAIL line).
- **Vertical — left column (confirmed 2026-11-25):** the left-column items are spread evenly from the **title banner line** down to **32px above the bottom of the screen**: clock on the banner line, then ABOUT, EMAIL, ENGLISH at equal steps, and GALLERY's bottom edge 32px from the bottom. This is the same as the desktop grid (5 rows sharing the window height minus 32px top/bottom padding: rows = (height − 64 − 80) / 5), so it adapts to any window height. At 834 × 1194: clock/banner y 262, ABOUT 492, EMAIL 722, ENGLISH 952, GALLERY bottom 1162.
- **Vertical — project index (confirmed 2026-11-25; applies at every width, desktop included):** the index is pinned to the left column: **DOMESTICS header on the ABOUT line, EXPLORATION header on the EMAIL line, SOLUTIONS spaced evenly between** (equal gaps between the three group blocks = `justify-content: space-between` over that span). The gap therefore varies with window height (≈30px at 1440 × 1117, ≈38px at 834 × 1194) — **not** a fixed token. All PROJECT_INDEX frames in Figma now use this (space-between, fixed height ABOUT → EMAIL line). This supersedes the earlier "30 → 32 gap" change.
  - **Superseded (William 2026-11-25): EXPLORATION is no longer pinned to the EMAIL line.** The three groups stack from the ABOUT line (DOMESTICS header on the ABOUT line) with a **fixed 30px gap** between groups — Figma's spacing at 1440 × 1117 — at every window height, so the gap never shrinks on shorter screens. Header → list spacing stays as in Figma (list starts 21px below the header's top). The space-between rule above and the 12px header-gap experiment are both dropped.
- **Vertical — content sections never change:** the project content spacing (120 between sections, 24 between items, 12 to captions, 66 / 64 around BACK_TO_TOP) and image proportions are fixed; only the left column / index spread changes with window height.
- **Short screens:** the left column keeps compressing with the window height. Set a minimum height where the index still fits between ABOUT and EMAIL (expanded DOMESTICS + SOLUTIONS + EXPLORATION ≈ 280px span → window ≈ 800px tall); below that, rows stop shrinking and the page scrolls.
- **Below 834px wide → mobile layout** (`@media (max-width: 833px)`). Note: iPad mini (744) and the base iPad (820) in portrait therefore get the mobile layout; all iPads in landscape and the 11"/13" iPad Pro/Air in portrait get the desktop/tablet layout.
- **Mobile layout on screens wider than a phone (confirmed 2026-11-25):** stays the iPhone column width (393pt, with its 20pt margins) **centred** in the window; it does not stretch. The rest of the window is plain page colour.
- **Touch tablets:** no hover, so no hover thumbnail; a tap on a project line opens it directly (same as mobile). With a trackpad/mouse attached, hover works as on desktop (`@media (hover: hover)`).

## EMAIL — copy + "EMAIL COPIED" strobe (desktop and mobile)
Confirmed by William 2026-11-25. **This replaces the earlier "EMAIL" → "EMAIL COPIED" label swap — the small nav/menu label no longer changes.**
- Clicking/tapping EMAIL copies **williamdyack@gmail.com** to the clipboard (`navigator.clipboard.writeText`).
- At the same moment, giant **"EMAIL / COPIED"** text hits the screen as **one hard strobe blink**: it cuts **on** instantly, holds, and cuts **off** instantly — a single on/off within **0.5 s** total, then it's gone. (Decided 2026-11-25 for photosensitivity safety: one flash keeps it within WCAG 2.3.1's ≤3 flashes per second. Do **not** add extra flickers.)
  - Suggested timing: on at 0 ms, off at ~250–300 ms, nothing after; tune by eye within the 0.5 s window. Each click/tap triggers exactly one blink; ignore repeat clicks while one is running.
- Sits **on top of** the current page with **no background**: the page stays visible behind and between the letters. Colour `Ink` (black).
- Must not block clicks or shift layout: `position: fixed; inset: 0; pointer-events: none`, high z-index; hidden/removed after it ends. Implement as a CSS keyframe animation on `opacity` with `steps()` timing (hard cuts on and off, no fading).

### Desktop — reference frame DESKTOP / EMAIL_COPIED (280-2), layer `EMAIL_COPIED_FLASH`
- **One** block, two lines "EMAIL" / "COPIED", centred on the screen.
- Text style **"Email pressed"**: Neue Haas Unica W1G **Bold**, 400px, line height 321px (≈0.8), letter spacing −7%, centred.
- Spans almost the full width (x 40 → 1408 at 1440). Scale with the viewport: font-size ≈ **27.8vw** (400/1440), line-height 0.8.
- The frame now sits on the current landing layout (rebuilt 2026-11-25; the old-layout version is on the Archive page).

### Mobile — reference frame IPHONE / MENU_EMAIL_COPIED (258-257), group `EMAIL_COPIED_FLASH`
- **Three** identical blocks (FLASH / TOP, FLASH / MIDDLE, FLASH / BOTTOM), each two lines "EMAIL" / "COPIED", centred, stacked down the screen and evenly spaced: the top one bleeds off the top edge, the middle one sits in the middle, the bottom one bleeds off the bottom edge. All three blink together (one blink, same timing as desktop).
- Text style **"Iphone Email Pressed"**: Neue Haas Unica W1G **Bold**, 115px, line height 96px (≈0.835), letter spacing −4%, centred.
- Each block is slightly wider than the screen (411 on 393, ~9px bleed each side). Scale with the viewport: font-size ≈ **29.3vw** (115/393); position the three blocks across the *visible* viewport height (`100dvh`, top / centre / bottom with the slight bleed), not the full scrolling page.
- Mobile layout applies wherever the mobile layout is used (same breakpoint as the rest of the mobile site).

### Photosensitivity (decided)
- A rapid multi-flash strobe covering most of the screen would risk triggering photosensitive seizures, so the design is **one hard blink** (see above) — within WCAG 2.3.1's ≤3 flashes per second. Keep it to exactly one on/off.
- With "reduce motion" on (`prefers-reduced-motion: reduce`): show the text once with a soft fade in/out instead of the hard cut.

## Loading animation (William 2026-11-26) — reference frames DESKTOP / LOADING_01, _02, _03 (293:397, 293:442, 293:444)
- When the site opens, three words appear one after another on white: **WILLIAM → WALLACE → DYACK**, about **333ms each with hard cuts** (no fades), **1 second total**, then a **hard cut to the landing** (or to whatever page the link opened).
- Type (from the frames): Neue Haas Unica W1G **Bold**, letter spacing −7%, colour `Ink`, line height 321px. WILLIAM 357px and WALLACE 320px with their left edge at x 32; DYACK 357px, centred (x 187); all 325px from the top of the 1117px frame. Scaled with the window (sizes and x in vw from 1440, y in viewport height from 1117).
- **Once per visit** (per browser tab session; a reload or language switch in the same tab doesn't replay it). **Skipped entirely with reduced motion.**
- **Pressing WILLIAM_WALLACE_DYACK replays it** (William 2026-11-26) — on the landing, over a project, in About, and the name in the mobile top bar. Underneath it the site resets to the landing (project, About, gallery, menu and language picker close; top of the list), so the hard cut lands on the landing. Skipped with reduced motion (the reset still happens).
- **No font wait** (William 2026-11-26): the three words are drawn as **vector outlines exported from the Figma frames** (`src/components/site/loaderWords.ts`), not live text — they need no web font, show on the very first frame and match the frames exactly. (Self-hosting the font isn't an option under the Adobe Fonts licence; outlining a few words as a graphic, like a logo, is.) Re-export from Figma if the words or type change.
- As built: pure CSS timeline in the server HTML so it plays from the first paint; a tiny inline script hides it before paint after the first visit in a tab or with reduced motion. Without JavaScript it simply plays.

## Landing page and project index (frames 92-2 → 97-1353)
1. **On open** (92-2): PROJECT_INDEX shows the three group headers (DOMESTICS, SOLUTIONS, EXPLORATION) with only the numbers below each, e.g. (001) … (005), in grey.
   - **Every number is its project's link (William 2026-11-25).** Hovering a number unravels just that line's name (and shows the hover thumbnail); clicking it opens the project. The name never pops in instantly: it eases out *of the number* — clipped at the number's edge, sliding out with a slight spring (`--ease-spring: cubic-bezier(0.34, 1.35, 0.64, 1)`, ~450ms) — and eases back in on leave (~300ms, `--ease-snap`). Opening a group by pressing its header unravels all its names with the same motion. Reduced motion: fade only.
2. **Click a group header** (e.g. DOMESTICS): the header is underlined (bulging-underline effect, see below) and its list unravels to full names, e.g. "(001) REIGER_LAMP_2026", "(002) HUNTINGTON_TABLE_2025" (97-1353). Lines stay grey.
   - **Only one group open at a time** (confirmed 2026-11-25): opening SOLUTIONS while DOMESTICS is open collapses DOMESTICS back to numbers and unravels SOLUTIONS.
   - **Closing:** click the open header again, or click any empty space → the list collapses to numbers and the underline goes.
3. **Hover a project line**: its thumbnail appears on the right-hand side. See "Hover thumbnail rule" below. When the cursor leaves the line, the thumbnail disappears too (hover shows, it never opens anything).
4. **Click a project line**: the line and its number turn blue, and the project opens (see "Opening sequence, desktop" below).
- Group layers: GROUP_DOMESTICS, GROUP_SOLUTIONS, GROUP_EXPLORATION.

### Link states and hover microinteractions (desktop / pointer devices)
Confirmed by William 2026-11-25.
- **Colour states — all pressable content text** (project lines, ABOUT, EMAIL, ENGLISH, GALLERY, the clock, ESC, BACK_TO_TOP, downloads): grey `muted` → black `Ink` on hover → blue `active` on press.
- **No lift on hover (removed by William 2026-11-25).** Project index lines only change colour on hover (grey → black), like every other link; no rise, no scale. (The earlier 3px lift / 12 → 13px grow was built in step 3 and taken out.) Colour timing ~150–200ms on `--ease-snap`.
- **Group headers (DOMESTICS, SOLUTIONS, EXPLORATION — Serif headers, black): no lift.** On hover an underline appears.
  - **"Bulging" underline:** the underline runs the full length of the header word. Its natural thickness is **0.25px**. Where the cursor is along the word (e.g. over the "O" in DOMESTICS), it swells to **1px** and tapers smoothly back to 0.25px in both directions, drawn as a lens centred on the line. **Tuned by William 2026-11-25:** the original 0.35px bulge was too subtle and the line sat too far below the word — the underline now sits directly under the caps (centre 14px below the header top, not 18px as in Figma), bulge 0.25 → 1px, σ = 14px. The bulge follows the cursor as it moves along the word. Only the *thickness* changes; the length always matches the word.
  - Build: draw the underline as a filled SVG path (or canvas) under the header whose thickness is a function of x: `t(x) = 0.25 + 0.75 · exp(-((x − cursorX)² / (2σ²)))`, σ = 14px (constants in `BulgeUnderline.tsx`). Update on `pointermove`, throttled with `requestAnimationFrame`, and ease `cursorX` towards the pointer so the bulge glides rather than snaps.
  - Rendering caveat: 0.25px is a sub-pixel line. On standard (1×) screens the browser will draw it as a faint, anti-aliased grey hairline, and a small bulge may be barely visible (why it was raised to 1px); on 2×/3× (Retina) screens it reads closer to the design. Test on both; if the bulge is invisible, scale values up proportionally (e.g. 0.5 → 0.7px) while keeping the same ratio.
  - Underline fades in on hover-enter and out on leave. When a group is open its underline stays (existing rule); the bulge only happens while the cursor is over it.
- **Touch devices:** no hover effects (wrap in `@media (hover: hover) and (pointer: fine)`); taps go straight to the pressed/blue state.
- **Reduced motion:** colour change only; no bulge (static 0.25px underline on headers).

### Hover thumbnail rule (applies to EVERY project, including those without a hover frame)
- On hover, the project's header image fills exactly the grid box of cols 4–5 in the ABOUT row: left edge on col 4, right edge on col 5, top on the ABOUT line, one grid row tall (194.6px at 1440 × 1117).
- Sized to the full width and height of that box with no spill-over: crop to fill (object-fit: cover, overflow hidden). Never wider or taller than the box, never letterboxed.
- If a project's hero is two images (REIGER_LAMP), each image fills one column of that box.
- The image is the same element as that project's HERO_IMAGE in its content page; on click it animates from this box to the hero position.
- Some projects have a designed hover frame (e.g. LANDING_PAGE_ITEM_HOVER, HUNTINGTON_TABLE_HOVER, CANTILEVER_CHAIR Hover); others deliberately don't (e.g. TAPE_DISPENSER, frame 215-263). Build every project's hover from this rule, not from a frame.

## Project content view (reference: HUNTINGTON_TABLE_PRESSED, 110-2)
- Detail panel = grid cols 3–5 (818px). Col 3 is a pinned rail; content scrolls in cols 4–5.
- **Mandatory on every content page, pinned (never scroll):**
  - ESC: grey, underlined, right-aligned to the edge of col 3, on the WILLIAM_WALLACE_DYACK line. Closes the detail view. ESC is the only close control; there is no separate X button.
  - SECTION_LABEL: right-aligned to col 3, on the EMAIL line. Shows the current section header; when the next section's header reaches this line, the old label fades out and the new one fades in. (Desktop only — mobile has no pinned label.) Pages with no section headers (CASTINGS, SKETCHES, TAPE_DISPENSER) leave it empty.
- Everything except the content scroll is position: fixed; the page itself scrolls (no inner scrollbar), so only the right side appears to move.
- DIFFUSE_TOP / DIFFUSE_BOTTOM (confirmed 2026-11-25): frosted glass bands **64px tall** across the top and bottom of the content panel (cols 3–5), backdrop-filter blur 8px over a 60% page-colour fill (Figma: `diffuse` colour + "Glass/Blur 8" effect style). **Gradient (William 2026-11-25):** the fill is a gradient — solid white (`paper`) at the very top/bottom edge of the screen, fading to the 60% `diffuse` fill at the band's inner edge — so content becomes more obscured the further it slides behind the glass. Scrolling up, content slips behind the top band; the bottom 64px of the screen is likewise frosted, so content below it sits behind glass until it's scrolled up into view.
- **Desktop overlay is frosted too** (same as mobile): the open content panel is a frosted-glass layer over the landing page, so the landing shows through faintly as a soft shadow ("tracing paper"), not a solid white panel. Same treatment for desktop About and the gallery if they overlay.

### Opening sequence, desktop
- On click, the hover thumbnail slides up from its hover position (ABOUT row, cols 4–5) to the WILLIAM_WALLACE_DYACK line and grows to its full hero size and position, with an ease-in-out motion.
- **While** the image is sliding up, the rest of the content (other images, ESC, SECTION_LABEL) fades in — simultaneously, not after the slide finishes.
- (Mobile uses a different sequence; see mobile section 5.)
- **As built (step 4, 2026-11-25):** pressing a line (or a number) turns it blue **immediately and it stays unravelled** while the project is open (William 2026-11-25). The thumbnail slides from the ABOUT row to the banner line and grows into the hero in **500ms on `--ease-snap`**, while ESC, SECTION_LABEL, the glass bands and the rest of the content fade in over the same 500ms. Opening via a shared link shows the project directly (no slide). Implementation values not in the brief, to confirm by eye:
  - Closing (ESC / Escape key / back button / **a click on any empty space outside the content column** — William 2026-11-25): content, ESC, label and glass fade out in 300ms; the line returns to grey/closed. Clicks on links/buttons (index lines, group headers, nav, clock) and anywhere inside the content column (cols 4–5) don't close it.
  - The hover thumbnail is disabled while a project is open (the content occupies cols 4–5).
  - BACK TO TOP: smooth scroll on an ease-in-out curve, 300–900ms depending on distance (instant with reduced motion).
  - SECTION_LABEL swap: 150ms fade out, then 150ms fade in.

## Content pages (every *_CONTENT_STRUCTURED frame)
- Width 818px = landing-page grid columns 3–5.
- Each section is a row: SECTION_HEADER in col 1 (right-aligned) + SECTION_BODY in cols 2–3 (auto layout stack).
- First row is `SECTION / INTRO (no label)` (hero); last row is `FOOTER (no label)` with BACK_TO_TOP (link, smooth-scrolls back to the hero).
- Naming: HERO_IMAGE, FIGURE / name (image + CAPTION), ROW / name (side-by-side images), IMAGE / name, VIDEO / name, ANIMATION / name.
- GIFs and videos: build as looping, muted, autoplaying video (playsinline), no controls.
- Pages done (11): HUNTINGTON_TABLE, REIGER_LAMP, CANTILEVER_CHAIR, WORKMANS_SHELF, VESSEL, TEKNION_SEATING_JIG, UPCYCLE, MY_OCADU, CASTINGS, SKETCHES, TAPE_DISPENSER.
  - CASTINGS_CONTENT_STRUCTURED: hero + caption, then two more castings, each its own section (120px apart), no headers.
  - SKETCHES_CONTENT_STRUCTURED: hero, then 24 sketchbook images in one section (24px apart, like any stacked images), no headers.
  - TAPE_DISPENSER_CONTENT_STRUCTURED (215-283): hero + caption, then IN_USE, COLLAPSED, FLAT_PARTS, each its own section (120px apart), no headers.
- **These desktop content frames are the single source of content for both desktop and mobile.** Mobile project pages are generated from them using the mobile rules below; there is one designed mobile example (IPHONE / HUNTINGTON_TABLE).

### Spacing system (all content pages, desktop)
- 120px between sections (bottom padding of each SECTION_BODY)
- 24px between stacked items in a section
- 12px between an image and its caption
- 66px from the last item to BACK_TO_TOP, 64px below it
- (All bound to the Figma "Spacing" variables space/12 … space/120.)

## Motion curve (site-wide)
Confirmed by William 2026-11-25: every movement should feel **snappy and natural**, with an easy ease in **and** out.
- Use one shared curve for all slides, zips and swaps: **`--ease-snap: cubic-bezier(0.65, 0, 0.35, 1)`** (ease-in-out cubic: gentle start, quick middle, soft landing).
- Apply it to **each leg** of a two-part move (the "out" and the "in" each ease in and out), not one curve across the whole sequence.
- Exceptions: scroll-linked effects (mobile top bar fade, glass fade) follow the scroll, not a curve; hover colour uses ~150–200ms with the same curve. The EMAIL blink is a hard cut (no curve).
- If the motion ever feels sluggish when tuning, try the slightly sharper `cubic-bezier(0.76, 0, 0.24, 1)` (ease-in-out quart) — keep it consistent site-wide.

## Switching projects while one is open (desktop and tablet)
Confirmed by William 2026-11-25. Example: HUNTINGTON_TABLE is open and the visitor clicks (001) REIGER_LAMP_2026 in the index.
- **The "wall":** an invisible vertical line at the **right edge of the content area**, i.e. the inner edge of the right page margin (x 1408 at 1440 = 32px page margin). Content moving right past it is hidden (clip the content panel at that edge). Direction confirmed by William 2026-11-25: project content **moves right** to leave. (Not to be confused with the List ↔ Gallery barrier, which is at the left edge of column 2 and moves things left.)
- **Sequence:**
  1. The open project's content (the scrolling content in cols 4–5: hero, sections, footer) slides **right** and disappears behind the wall.
  2. Once it's gone, the new project's content appears **from behind the wall**, sliding left into its natural position (hero on the banner line, scrolled to the top).
  3. The index updates on click: the old line returns to grey, the new line turns blue.
- **ESC does not move.** It's in the same place on every content page, so it stays put the whole time (no slide, no fade).
- **SECTION_LABEL** (EMAIL line, col 3): fades out with the old content and fades in with the new project's first label (empty for CASTINGS, SKETCHES, TAPE_DISPENSER).
- **Glass strips** (DIFFUSE_TOP/BOTTOM) stay in place.
- Timing and curve: same as the List ↔ Gallery switch (~0.3 s out + ~0.4 s in, `--ease-snap` on each leg).
- Clicking the line of the project that's already open does nothing.
- Reduced motion: crossfade between the two projects.
- Mobile: not applicable (projects open from the landing; ESC returns there first).

## Switching between List and Gallery (desktop and tablet)
Confirmed by William 2026-11-25. Frames: list = LANDING_PAGE_GRID (92-2); gallery = GALLERY VIEW_GRID (213-171).
- **The "barrier":** an invisible vertical line at the **left edge of column 2** (x 311 at 1440, x 120 at the 834 tablet minimum), the line the banner, index and gallery grid all align to. Anything moving left past it is hidden (clip the column 2–5 area with `overflow: hidden` / `clip-path` at that edge). The left column (clock, ABOUT, EMAIL, ENGLISH, GALLERY/LIST) is outside the clip and never moves. WILLIAM_WALLACE_DYACK stays put.
- **Open the gallery (press GALLERY):**
  1. The whole list section (PROJECT_INDEX, with all its groups, expanded or not) slides **left** and disappears behind the barrier (accelerating, ease-in).
  2. **Only once it's fully gone**, the GALLERY_GRID **shoots out from behind the barrier**, moving right into its proper position (24px below the banner, left edge on column 2) — fast start, smooth settle (ease-out).
  3. The **GALLERY link in the bottom-left changes to "LIST"** (same position, same grey `muted` style, same hover/press colours). Swap the label when GALLERY is pressed.
- **Close the gallery (press LIST):** the reverse: the gallery grid slides left behind the barrier, then the list shoots back out into place, and LIST changes back to GALLERY. Any group that was expanded before stays expanded.
- Timing (tune in browser): ~0.3 s out + ~0.4 s in, no pause in between, each leg with `--ease-snap` (see Motion curve); quick and snappy like the mobile close. (Assumptions confirmed by William 2026-11-25.)
- Reduced motion: simple crossfade between list and grid.
- Mobile is unchanged: the gallery is opened from the menu as its own overlay page (see mobile section 6).

## About (desktop and tablet) — reference DESKTOP / ABOUT (224-489)
Confirmed by William 2026-11-25.
- Clicking ABOUT **fades in** the About content on top of whatever is currently showing (landing, open project, gallery), with everything underneath obscured by the same **frosted glass** (tracing-paper overlay).
- Content (as in the frame): IMAGE / PORTRAIT (cols 2, ABOUT line), "Industrial Designer based in Toronto" (col 3), the About text and the downloads "Portfolio Download", "CV Download" (cols 4–5).
- **ESC** (amended 2026-11-25): left edge on column 2, in line with WILLIAM_WALLACE_DYACK and the portrait, and **vertically centred between the bottom of the name and the top of the portrait** (equal ~96px gaps at 1440 × 1117; y ≈ 351). It fades in and out with the About content. Clicking it fades About out. In code: position it at the midpoint between the banner line and the ABOUT row so it stays equidistant at any window height.
- **Clicking anywhere except the text, image or links** also hides About (fade out) — **including the left column's empty space** (William 2026-11-26). Over an open project, that click closes About only. Mobile: tapping empty space closes About back to the index (see "Dead space" in the mobile layout system; William 2026-11-26, replaces "back to the Menu").
- ABOUT in the left column turns blue (`active`) while About is open (assumed; same as other pressed links).
- Downloads: `Portfolio Download` → `/files/william-dyack-portfolio.pdf`, `CV Download` → `/files/william-dyack-cv.pdf` (open in a new tab; `download` attribute optional).
- Reduced motion: same fades.

### As built (step 5, 2026-11-25) — values not in the brief, to confirm by eye
- **About:** fades in 300ms / out 200ms (`--ease-snap`). Frosted glass covers cols 2–5; the left column stays clear and usable. Opened from the landing or gallery it has its own URL (`/about`); opened over a project it doesn't change the URL (the project's link stays). Escape closes About first, before any project underneath. Downloads use the site link colours (grey → black → blue, per "Link states"), not black as drawn in Figma.
- **List ⇄ gallery:** list out 300ms, grid in 400ms (and back), both `--ease-snap`, clipped at the barrier; open groups stay open. `/gallery` has its own URL; opening a project from the gallery keeps the gallery beside it, and closing returns to `/gallery`. Gallery cells follow the window height (137.7px at 1440 × 1117) and are capped so the grid never runs into cols 4–5. Hover label/thumbnail swap is instant; on touch screens the whole tile is the link.
- **EMAIL:** one hard blink, on for 280ms (reduced motion: 900ms soft fade). If the clipboard isn't available, EMAIL opens a `mailto:` link instead.
- **Language picker:** choosing a language turns it blue, slides the list off (400ms) and switches locale (see "Language / translation"; originally UI-only in step 5, working since the next-intl commit). 日本語 uses the `ppg2ylf` kit on `ja` pages.

## Gallery view (GALLERY VIEW_GRID frame, 213-171)
- GALLERY_GRID: starts 24px below the bottom of WILLIAM_WALLACE_DYACK and ends level with the top of ENGLISH (does not sit on the page grid rows). Left edge on grid col 2.
- 3 columns × 4 rows, 20px gaps, **square cells** (decided 2026-11-25; 137.7 × 137.7 at 1440, grid 453px wide), images fill their cells (object-fit: cover). 11 tiles in project-number order.
- **Hover:** the hovered thumbnail is replaced by that project's number and name from the project index, in the same type, e.g. "(002) HUNTINGTON_TABLE_2025" top-left in the cell (reference frame 215-219; its image order differs slightly, GALLERY_GRID order is correct).
- **Click:** only the project label (the number + name that appears on hover) is the link; clicking it opens that project's content view. When the cursor leaves the tile, the label disappears and the thumbnail returns (confirmed 2026-11-25).

## Clock (desktop and mobile)
Confirmed by William 2026-11-25.
- Live, ticking every second, 24-hour **HH:MM:SS** (e.g. 19:12:02).
- **Colour (changed by William 2026-11-25):** the clock/date is grey `muted` like the other left-column links (not black as in Figma), with the same states: `muted` → `Ink` on hover → `active` on press.
- **Press/tap the clock:** it switches to today's date written out in words, e.g. "NOVEMBER 25 2026" (Serifs style is uppercase; month name in full, no comma). Press again to return to the time. Swap with a quick fade.
- Use the **visitor's own time zone** (confirmed 2026-11-25). Render on the client only, to avoid a server/client time mismatch on load.
- In other languages, the month name follows the selected language (`Intl.DateTimeFormat`).

## URLs and routing
Confirmed by William 2026-11-25: **every project has its own link**, e.g. `/projects/huntington-table` (slugs listed in `docs/figma-audit.md`), plus `/about` and `/gallery`.
- Opening a project updates the address bar; the browser back button closes it (or returns to the previous project); a shared link opens the site with that project already open over the landing.
- Each project page gets its own page title and share preview (Open Graph image = its hero).

## Reduced motion (site-wide)
Confirmed by William 2026-11-25: when the visitor has "reduce motion" turned on (`prefers-reduced-motion: reduce`), **every** animation becomes a simple fade: project open/close, list ↔ gallery, project switching, mobile zip close, menu +/×, underline bulge (static underline), EMAIL blink (soft fade).

- **As built (step 7, 2026-11-26):** audited every animation; all already fall back to fades except the mobile project → landing close, which now fades the project out and the landing in (250ms each) instead of cutting. The loader is skipped; the +/× swaps instantly (as specified above).

## 404 page (step 7, as built 2026-11-26) — reference 404 NOT FOUND (274:377)
- "page / not found" in the EMAIL-flash style (Unica Bold 400/321 at 1440, −7%), centred, 32px from the top; the email address (12/18 Unica, uppercase, black) centred 39px above the bottom (y 1060 in the frame). No mobile frame: the same layout scales with the width.
- Translated (`notFound` in the messages). Longer translations step the size down until they fit the screen (and stay above the email line); Japanese uses line-height 1 and no negative tracking so the glyphs don't overlap.
- Shown with a real 404 status for any unknown URL, including unknown project slugs (`/projects/<unknown>`, routed to the 404 by `src/proxy.ts`).
- The email address is a `mailto:` link. **The big "page not found" is the link back to the landing** (William 2026-11-26 asked for a way home; no new element added). Its accessible name says where it goes ("page not found — back to the home page").

## Page titles and share previews (step 7, as built 2026-11-26)
- Titles: "William Wallace Dyack" on the landing; "About — William Wallace Dyack", "Gallery — …", "(001) REIGER_LAMP_2026 — …" (project index line), "Page not found — …"; translated where the label is.
- Description everywhere: the About tagline ("Industrial Designer based in Toronto", translated).
- Share image per project = its hero, generated as a 1200 × 630 JPEG in `public/images/og/<slug>.jpg` by `npm run make:og` (Figma crop and flips applied; REIGER's pair side by side). Re-run it when a hero changes.
- Each page lists its other-language versions (hreflang) and its canonical URL.
- **Domain (William 2026-11-26): `https://wwd.design`** (GitHub + Vercel). It is the default `metadataBase` in `src/lib/metadata.ts`; a `SITE_URL` env var overrides it.
- **Default share image (William 2026-11-26: "name on white"):** `public/images/og/default.jpg`, 1200 × 630. WILLIAM / WALLACE / DYACK stacked in the loader's type (Unica Bold, drawn from the loader's outlined words), ink on white, left-aligned on a 32px margin. Used by the landing, About, Gallery and 404. Generated by `npm run make:og` with the project images.

## Language / translation (whole site)
Decided by William 2026-11-25.
- **Languages (5):** English (default), French, German, Spanish, Japanese. Locale codes `en`, `fr`, `de`, `es`, `ja`. (Arabic dropped.)
- **Approach:** URL-based routing with local JSON translation dictionaries, using **next-intl**: `app/[locale]/…` routes (e.g. `/fr/projects/huntington-table`); all UI text extracted from components into `messages/en.json`, with natural, design-accurate translations in `messages/fr.json`, `de.json`, `es.json`, `ja.json` (generated by Claude Code, reviewed; no runtime translation API, no browser-translate dependency).
- **Build order:** get the site working in English first, then install next-intl, configure `[locale]` routing for the 5 locales, extract hardcoded text, generate the translations.
- **Never translate** (`translate="no"`): WILLIAM_WALLACE_DYACK, project names/numbers (e.g. "(002) HUNTINGTON_TABLE_2025"), ESC, the "EMAIL / COPIED" graphic (unless William decides otherwise).
- **Translate:** nav (ABOUT, EMAIL, GALLERY/LIST, and the language item, which shows the current language's own name), group headers (DOMESTICS…), section headers, captions, About text, downloads, BACK TO TOP, the clock date (`Intl.DateTimeFormat`).
- **As built (2026-11-25, brought forward from step 8 at William's request):**
  - `next-intl` 4 with `src/app/[locale]/…` routes; English is unprefixed (`/projects/vessel`), the others prefixed (`/fr/projects/vessel`); `/en/…` redirects to the unprefixed URL. Locale read via `next/root-params` (keeps pages static with Cache Components). First visit: browser language if supported (else English), remembered in the `NEXT_LOCALE` cookie (`src/proxy.ts`).
  - Dictionaries: `messages/<locale>.json` — `ui` (interface text, incl. `languageName` = the language's own name shown in place of ENGLISH) and `content`, a list of `[English, translation]` pairs for section headers, captions and text blocks (keyed by the English text in `projects.ts`; missing → English). Source of all translations: `scripts/make-messages.py` (edit there, re-run to regenerate). **Translations are first drafts by Claude Code — to review.**
  - Choosing a language: it turns blue, the list slides off (400ms), then the same page loads in that language (switch happens just after the list leaves, so the slide isn't cut off by the page change).
  - Clock date per language via `Intl`: "NOVEMBER 25 2026", "25 NOVEMBRE 2026", "25. NOVEMBER 2026", "25 DE NOVIEMBRE DE 2026", "2026年11月25日".
  - Japanese: JS kit `ppg2ylf` loads on `ja` pages only; it registers the face as `"meiryo"`, which is put first in both font stacks for `html:lang(ja)`.
- **Language picker (desktop/tablet) — reference frame DESKTOP / LANGUAGE_OPEN (274-312), layer `LANGUAGE_PICKER`.** Redesigned by William 2026-11-25 (replaces the earlier small two-column stack, now archived).
  - Pressing ENGLISH (the language item) brings up a **full-screen list of giant language names** over the page, in the style of the EMAIL COPIED graphic: **ENGLISH, FRANÇAIS, DEUTSCH, ESPAÑOL, 日本語**, one per line, stacked from the top.
  - Text style **"Language picker"**: Neue Haas Unica W1G **Bold**, **202px**, line height 211px, letter spacing −4%, UPPERCASE, left-aligned, colour `Ink`. Japanese uses William's Japanese font at the same size.
  - Position: left edge on the page's left edge (x 0, flush like the left column), first line starting at the top padding (y 32). No background: the page stays visible behind and between the letters.
  - Build each language as **its own line and its own link** (the Figma layer is one wrapped paragraph; don't rely on wrapping). Choosing one switches to the same page at that locale's URL and closes the list; the ENGLISH label then shows that language's own name.
  - **Sizing never changes:** the names stay 202px at every screen width. On narrower windows (tablet) words that are wider than the screen are simply cut off at the right edge (no scaling, no wrapping, no horizontal scroll). On shorter screens, where the five lines (~1055px) don't fit, the list **scrolls vertically** so every option can be reached.
  - While open, it sits above everything and takes clicks (unlike the EMAIL graphic, which ignores clicks).
  - **Appearing (confirmed 2026-11-25):** it **jumps onto the screen instantly** when ENGLISH is pressed: no animation, a hard cut on.
  - **Choosing a language (confirmed 2026-11-25):** the chosen name turns **blue** (`active`) on press, then the **whole list slides off the screen to the left** (`--ease-snap`, ~0.4 s, moving left past the page's left edge). The locale switch happens as the list leaves, so the page underneath is already in the new language when it's uncovered.
  - **Colours (confirmed 2026-11-25):** the **current language is blue** (`active`); the others are black (`Ink`) and turn **grey (`muted`) on hover**; pressing one turns it blue (then the slide-off above). Hovering the current (blue) language does nothing; clicking it just closes the list.
  - **Closing without choosing (confirmed 2026-11-25):** clicking/tapping an empty area hides it (same slide off to the left). Assumed also: pressing ENGLISH again and the Esc key.
  - Reduced motion: appears instantly as designed; leaves with a fade instead of the slide.
  - **Mobile — reference frame IPHONE / LANGUAGE_OPEN (274-361), layer `LANGUAGE_PICKER`** (William 2026-11-25): tapping LANGUAGE in the menu brings up the same giant list over the menu, same behaviour (instant on, current language blue, others grey on tap-down, chosen one blue then the list slides off to the left; tap empty space to close).
    - Type: Neue Haas Unica W1G **Bold 83px**, line height 89px, letter spacing −4%, UPPERCASE, left-aligned, `Ink` / current `active`. (Set directly on the layer, not a saved style; suggest saving it as "Iphone Language picker".)
    - Position: flush with the screen's left edge (x 0, no 20pt margin — like the desktop version), first line starting at y 228, just above the divider (y 234), covering the menu items. Widest word (FRANÇAIS) nearly fills 393pt; on narrower phones it's cut off at the right edge (no scaling), and the list scrolls if the screen is too short.
    - Touch: no hover; the grey state isn't used on phones.
- First visit: use the browser's language if it's one of the five, else English; remember the choice in a cookie.
- **Things the build must handle:**
  - **Japanese font:** Times New Roman and Neue Haas Unica have no Japanese characters. The Japanese font comes from its own Adobe Fonts JS kit `ppg2ylf` (see "Font loading" under Typography); use it for `ja` (or as a fallback in the font stack), matched in size and weight. UPPERCASE styling has no effect in Japanese.
  - **Longer words:** French/German/Spanish labels are longer (e.g. GALERIE, ÜBER MICH, À PROPOS). The 64px left-column rule and the 834px tablet breakpoint were measured with "GALLERY" (56px); base them on the widest left-column label in the current language, and check the index and nav for overflow in every locale.

## Mobile (iPhone)
Frames are 393pt wide (iPhone 14 Pro / 15 Pro); designed frames are taller than 852pt because the page scrolls. All mobile text is centred on the screen unless noted. Figma frames are a visual reference, not final symbols.

### Mobile frames (current, cleaned 2026-11-25)
| State | Frame | Node |
|---|---|---|
| Landing, at top | IPHONE / LANDING | 225-2 |
| Landing, scrolled | IPHONE / LANDING_SCROLLED | 224-618 |
| Menu (+ pressed) | IPHONE / MENU | 224-666 |
| About | IPHONE / ABOUT | 224-719 |
| Gallery | IPHONE / GALLERY | 234-53 |
| Project page template (HUNTINGTON_TABLE) | IPHONE / HUNTINGTON_TABLE | 234-97 |
Older drafts "iPhone 14 & 15 Pro - 1 … 4" (224-559, 224-564, 224-579, 224-603) are superseded; ignore or delete.

### Mobile layout system (applies to every mobile page)
- **Side margins: 20pt** left and right. Content width 353pt.
- **Top: 59pt** (iPhone safe area). Clock (CLOCK) top-left at x 20, y 59; menu toggle (MENU_TOGGLE, +/×) top-right, right edge 20pt from the screen edge, y 59.
- **Vertical rhythm (all pages):**
  - Banner text (WILLIAM_WALLACE_DYACK, or the blue PROJECT_LABEL on project pages): y 156, centred.
  - **ESC (on every page that has one — project pages, About, Gallery):** in the top bar, centred, midway between the banner and the divider (y ≈ 195). It is part of the pinned bar and never scrolls.
  - DIVIDER (grey line, ~201pt wide, centred): y 234.
  - First content line: y 298 (64pt below the divider) on every page.
- **Dead space (William 2026-11-26):** on every overlay page (menu, About, gallery, project), a tap anywhere that isn't content closes it and goes back to the contents page. The menu springs up; About and the gallery close to the index; a project closes like ESC (to the index, or to the gallery it was opened from). Content never closes it: links, buttons, images/videos, text, the language picker. A tap only counts if it starts and ends on empty space without moving, so scrolling never closes anything. Built on pointer events, because iOS Safari doesn't fire `click` for taps on empty areas.
- **No sideways movement (William 2026-11-26):** below 834px the page clips horizontal overflow (`overflow-x: clip` on html and body), so nothing can pan or shift a mobile page sideways. The scrollbar's space is reserved (`scrollbar-gutter: stable`), so on computers with classic scrollbars, tall and short pages don't shift the centred column.
- **Tap targets:** every tappable text is a full-width (or content-width) row 44pt tall with its text centred vertically (layers named TAP / …). Index rows sit edge to edge; menu rows have 14pt between them (58pt rhythm); About download rows 15pt apart. ESC also needs a ≥44pt tap area in code.
- **Project page content (mobile spacing system):**
  - 96pt between sections (bottom padding of each section).
  - Section header (CAPS, left-aligned, above its content) → content: 12pt.
  - 24pt between stacked images; 12pt image → caption.
  - Wide images span the full 353pt; narrow/portrait images keep their own width and are left-aligned (e.g. the surfer, 204pt).
  - **Side-by-side images stack on mobile:** any ROW / … in a desktop frame (e.g. the REIGER_LAMP hero pair, MY_OCADU's three phone screens, UPCYCLE's pedal pair and prototype pair) becomes a vertical stack on mobile, one image above the other, 24pt apart, each at full width (or its own width if narrower, left-aligned). A row's shared caption goes below the last image (12pt).
  - Last section → BACK_TO_TOP: 66pt; 64pt below BACK_TO_TOP (same as desktop).
- **Generating the other mobile project pages:** use the desktop *_CONTENT_STRUCTURED frame for each project as the content source and apply the rules above (single column, header above each section, desktop section order, same images/captions/videos, rows stacked). No extra mobile frames are needed per project.

### Navigation map (mobile)
- Landing (project index) → tap **+** → Menu (+ rotates to ×).
- Menu → tap **×** or empty space → back to Landing (× rotates back to +; the menu springs up, the frost fades off).
- Menu → tap **ABOUT** → About page. The top-right stays **×**.
- About → tap **ESC** → back to Menu. About → tap **×** → back to Landing.
- Menu → tap **EMAIL** → copies address + "EMAIL COPIED" flash (see EMAIL section).
- Menu → tap **LANGUAGE** → language picker (IPHONE / LANGUAGE_OPEN, 274-361; see "Language / translation").
- Menu → tap **GALLERY** → mobile gallery (IPHONE / GALLERY).
- Gallery → tap a **thumbnail** → that project opens (see section 6).
- Landing → scroll the wheel; the project in the focal slot is active (blue) → tap it → that project's content page (see 5). Tapping any other line first scrolls it into the slot (see 1). No hover thumbnails on mobile.
- Project page → tap **+** → the normal Menu.
- Project page → tap **ESC** → back to Landing, with the closing animation (see 5).

### Frosted "tracing paper" overlay (all mobile pages over the landing, and the feel site-wide)
- Pages that open on top of the landing (menu, About, gallery, project pages) are **frosted-glass overlays, not solid white pages**. The landing page stays underneath, and its shapes/shadows show faintly through the white space, as if seen through tracing paper.
- Build: keep the landing page rendered underneath; the overlay is a translucent white layer with backdrop blur (same frosted treatment as desktop DIFFUSE; start around ~60–80% white + blur ~8–12px and tune so the landing is a soft, unreadable shadow).
- This means project pages, About, gallery and the menu must be overlays on the landing (not separate full-page loads that replace it).

### 1. Landing — project index as a scroll wheel (redesigned by William 2026-11-26)
**Supersedes the IPHONE / LANDING frame's collapsed, tap-to-unravel list.** The mobile index is a vertical scroll wheel like Apple's timer picker. Desktop/tablet (≥ 834px) is unchanged.
- **Always on screen:** the clock, `+`, the name (WILLIAM_WALLACE_DYACK, centred, y 156), and the top bar glass + divider (y 234). The bar no longer fades in with scrolling on the landing (see §2).
- **The wheel** fills the visible screen (`100dvh`) and scrolls on its own; the page itself doesn't scroll on the landing. It uses native CSS scroll snapping (`scroll-snap-type: y mandatory`) and scrolls continuously: a flick can travel across several lines, then settles on one.
- **Focal slot (moved up by William 2026-11-26 — the gap under the name was too large):** a fixed line **115pt below the divider (y ≈ 349)**. At rest the DOMESTICS header's text sits on the first-content line (y 298) with (001) right under it in the slot; scrolled mid-list, the upper half of the drum tucks up behind the bar glass. It is the snap point (rows `scroll-snap-align: start`, `scroll-padding-top` = slot − half a row). Top/bottom padding on the wheel lets (001) and (011) reach the slot. *(Superseded: slot centred between the divider and the bottom of the screen.)*
- **Only the line in the slot shows its name** (amended by William 2026-11-26). Every other line shows just its number, e.g. "(002)". When a project reaches the slot (turns blue), its name **unravels out of the number** with the same interaction as the earlier mobile index: the name grows from width 0 to its own width (300ms `--ease-spring`, opacity 300ms `--ease-out`), sliding out from −0.75em, and the centred line re-centres as it widens. When the line leaves the slot, the name ravels back in (200ms `--ease-out`). Reduced motion: the name fades only. Centred 44pt tap rows; Serifs style.
- **Group headers** (DOMESTICS, SOLUTIONS, EXPLORATION) stay as black labels between their projects, with 50pt between groups. They **don't snap**: they scroll past the slot. Tapping a header scrolls its group's first project into the slot.
- **Active state:** the project in the slot is the active one: **blue (`active`)**, the same as the desktop active line. It is active the moment it lands, with no tap needed. The other lines are grey (`muted`). The colour changes over 200ms on `--ease-snap`.
- **3D drum (William 2026-11-26):** the lines sit on a large rotating cylinder, as on Apple's timer picker. A line's flat distance from the slot is treated as arc length on the drum (angle θ = distance / radius). It is drawn at radius × sin θ from the slot, pushed back by radius × (1 − cos θ) in perspective, and tilted by θ (`rotateX`). So lines bunch together, shrink and tilt away towards the top and bottom edges. Opacity follows how much a line faces the viewer (1 in the slot → 0.2 edge-on). Lines past 90° are hidden. Radius = **2.75 rows (121pt)**, a small, tight wheel (reduced by William 2026-11-26 so it feels like turning a wheel, not scrolling a page): about 3–4 lines visible on each side of the slot. Perspective = 2.2 × the radius. This follows the scroll (no curve, like the other scroll-linked effects). Lines that pass above the divider disappear behind the bar glass.
- **Tapping:** an inactive line → it scrolls into the slot (eased on `--ease-snap`, 300–900ms by distance, the same rule as BACK TO TOP; snapping pauses during the move). The **active line → its project opens** (overlay, §5). Keyboard / assistive-tech activation opens the project straight away.
- **Start position:** (001) in the slot; on a shared project link, that project. Pressing the name resets the wheel to (001). Returning from a project (ESC) leaves the wheel where it was, with that project still in the slot.
- **Reduced motion:** tapping a line jumps it into the slot instantly (no eased scroll); the wheel is flat (no drum rotation, fade by distance only); the name fades in instead of unravelling.
- **Vertical only (William 2026-11-26):** the wheel can never pan sideways (`overflow-x: hidden`, `touch-action: pan-y`).
- **Performance (William 2026-11-26: "feels laggy"):** row positions are measured once (on load, resize and font load), never per frame. Each scroll event only reads the scroll position and writes transforms, in the same frame, with no extra `requestAnimationFrame` step and no forced layout.

### 2. Fixed top bar
- **Landing (wheel, 2026-11-26):** the bar glass and divider are **always shown**. The scroll-linked fade-in and the "stays once scrolling has begun" rule below no longer apply to the landing, because the wheel always has lines passing under the divider. They still describe how content passes under the bar on overlay pages.
- The top bar contains: CLOCK, MENU_TOGGLE (+), the name, and the DIVIDER (positions per the layout system above).
- **Fade-in is scroll-linked:** when the visitor starts scrolling down from the top, the bar's opacity follows scroll distance rather than a fixed-time animation. A slow scroll fades it in slowly; a quick flick makes it appear almost instantly. (Fade-in distance to be tuned in the browser; start around 60–100pt of scroll to reach full opacity.)
- **RULE — the bar stays once scrolling has begun:** after the bar has appeared, it stays fully visible at every scroll position, including when the visitor scrolls back up part-way. It only disappears when the visitor returns **all the way to the top** of the page (scroll position 0), where it fades out. It never fades out mid-page.
- **Content passing under the bar ("glass"):** the bar area above the divider is frosted glass (same frosted treatment as desktop DIFFUSE). Content starts to fade/diffuse the moment it passes up behind the glass at the divider, and is completely invisible by 10pt below the bottom of the banner text (≈ y 180). So the fade runs over roughly the 54pt between the divider (y 234) and that point. Build as a gradient mask on the scrolling content plus backdrop blur on the bar.

### 3. Menu (IPHONE / MENU)
- "+" **rotates 45° into an ×** when pressed (animated). The × means "tap again to close": tapping × rotates back to + and returns to the Landing (project index).
- **Opening the menu (revised by William 2026-11-26):** on tapping "+", the "+" turns to "×" straight away and the index wheel **goes behind the frosted glass**: the frost overlay fades in over it (250ms `--ease-snap`). **Then** the menu **drops down from the divider line** into place with **the same spring as the name unravel** (300ms `--ease-spring`, opacity 300ms `--ease-out`; it overshoots slightly and settles). The menu stays invisible until the frost is in, so the wheel never flashes. From a project or the gallery (already frosted), their content and ESC fade out first (200ms), then the menu drops. Reduced motion: frost fades in, then the menu fades in (200ms). *(Replaces the earlier "zip into the divider" version, which glitched.)*
- **Closing the menu (William 2026-11-26):** by tapping **×** or **any empty space** (links, buttons and the language picker don't close it). It is the opening in reverse: the "×" turns back to "+" straight away, the menu **springs back up into the divider line** (same spring, 300ms `--ease-spring`, fading out on `--ease-snap`), **then** the frost fades off the wheel (250ms). Over a project or the gallery the menu closes to the landing. Reduced motion: the menu fades out, then the frost fades out (200ms each).
- While open, the project index is replaced by the site menu (MENU), centred, black: ABOUT, EMAIL, LANGUAGE, GALLERY — 44pt tap rows, 14pt apart, first text at y 298. Same top bar (clock, ×, name, divider). No ESC on the menu (× closes it).
- On desktop the third item reads ENGLISH; on mobile it reads LANGUAGE.
- EMAIL, LANGUAGE: see the site-wide rules above.

### 4. About (IPHONE / ABOUT)
- Same top bar (clock, **×**, name, ESC, divider). The × stays on this page and closes back to the Landing.
- **ESC** in the top bar, centred between the name and the divider (y ≈ 195), grey and underlined. Tapping ESC returns to the Menu.
- Content (ABOUT_CONTENT) starts at y 298, centred: FIGURE / PORTRAIT (photo 158 × 195 + CAPTION "Industrial Designer based in Toronto", Unica Body Paragraphs 10pt), then DOWNLOADS: 44pt tap rows "Portfolio Download", "CV Download" (underlined), 64pt visual gap from the caption to the first link.

### 5. Project content page (IPHONE / HUNTINGTON_TABLE — template for all projects)
- **Opening sequence from the index wheel (William 2026-11-26; replaces the hard jump):** tapping the active (blue) line:
  1. **The line rises** from the focal slot into the header (y 156), **replacing WILLIAM_WALLACE_DYACK**, which fades up 8px and out (200ms `--ease-out`). The rise is 400ms on `--ease-snap` (an on-screen move). The wheel's own copy of the line stays hidden while it travels.
  2. **The landing goes behind the frosted glass**: the frost fades in (250ms `--ease-snap`).
  3. **The content fades downwards into view**: each on-screen item (hero, section headers, figures) drops 8px while fading in, 300ms `--ease-out`, starting at 150ms with a 50ms stagger. ESC fades in once the rising line has passed its row (from 320ms), so they never overlap.
  - All of it uses the Web Animations API, so it stays smooth while the page loads. Reduced motion: no rise and no drop; the label, frost, content and ESC fade only.
  - Other ways in keep their own openings: a gallery tile grows into the hero (§6); a shared link shows the project directly. *(Superseded for the wheel: "the hero image appears first; all other images fade in 0.75 s later".)*
- **Top bar:** CLOCK top-left, MENU_TOGGLE "+" top-right (opens the normal menu); PROJECT_LABEL in place of the name (the project's line in blue, centred, "(002) HUNTINGTON_TABLE_2025", Times New Roman 12, #0000EE, y 156); ESC centred between the label and the divider (y ≈ 195), grey and underlined; DIVIDER at y 234. Same glass/fade behaviour as the landing top bar for content scrolling under it.
- **Content (CONTENT, x 20, 353 wide, from y 298):** SECTION / INTRO (hero, full width) → SECTION / ORIGINS → SECTION / PROCESS → SECTION / FINAL → FOOTER (BACK_TO_TOP, centred). Spacing per the mobile spacing system above.
- **Section headers scroll with the content** like everything else. There is no pinned, swapping section label on mobile (that effect is desktop only).

#### Closing sequence (ESC → Landing), mobile
- **Total duration ≈ 0.5 s**, quick and snappy, with **ease-in-out** on every movement.
1. The project's blue label (and ESC) above the grey divider and the hero image below it "zip" towards the divider line and disappear into it, as if the line were a slot. The rest of the project content fades out at the same time.
2. The landing content then emerges *out of* the divider line: WILLIAM_WALLACE_DYACK pops up above it into its place, and the project index pops out below it into its place.
3. The Landing returns to **the exact scroll position the visitor was at before tapping the project**. With the wheel (2026-11-26), that project is still in the focal slot: the wheel stays mounted under the overlay and keeps its own scroll position. The wheel unfolds out of the divider line (scaleY from the line).
4. ~~After the transition, the top bar follows the "bar stays once scrolling has begun" rule.~~ Superseded by the wheel: the bar and divider are always shown on the landing.

### 6. Gallery (IPHONE / GALLERY)
- Same top bar as About (name, ESC between name and divider, divider).
- GALLERY_GRID from y 298, spanning the full 20pt margins (353pt wide): 2 columns, 20pt gaps, **square cells** (166.5 × 166.5pt), images fill their cells (object-fit: cover). Ends 64pt above the bottom of the page.
- Thumbnails (in project-number order, 11 tiles, 6 rows): THUMB / REIGER_LAMP, HUNTINGTON_TABLE, CANTILEVER_CHAIR, WORKMANS_SHELF, VESSEL, TEKNION_SEATING_JIG, UPCYCLE, MY_OCADU, TAPE_DISPENSER, CASTINGS, SKETCHES. Same order on desktop (3 columns, 4 rows, last row 2 tiles).
- **Tap a thumbnail (confirmed 2026-11-25):** the tapped image grows to fill the width between the 20pt margins (353pt) and becomes that project's hero at the top of the content area; then the rest of the project content fades in below it (same 0.75 s delay as the normal mobile opening). The gallery stays underneath, behind the frosted glass (tracing-paper overlay). ESC returns to the gallery (reverse: content fades, image shrinks back into its tile).

### Mobile — as built (step 6, 2026-11-25); values not in the brief, to confirm on a phone
- Below 834px a separate mobile tree renders (both are in the server HTML and CSS shows the right one; after load only the matching one stays mounted). Positions are the iPhone-frame coordinates measured from `max(59px, env(safe-area-inset-top))`.
- ~~Top bar on the landing fades in over the first **80px** of scroll and stays until scroll position 0.~~ Superseded 2026-11-26: always shown on the landing (wheel).
- Overlay pages (menu, About, gallery, project) frost the landing with **80% white + 10px blur**; the landing stays pinned at its scroll position underneath and is restored on return.
- `+` ⇄ `×`: 300ms rotation (`--ease-snap`); reduced motion swaps instantly. **The clock and `+` are always visible on the mobile landing, including at the very top (William 2026-11-26 — overrides IPHONE / LANDING, which shows neither).** (The glass and divider are always shown too since the wheel, 2026-11-26.)
- Project opening: ~~hero immediately; everything else fades in over 400ms after 0.75 s~~ — from the wheel it is now the rise-into-header sequence (§5); the 0.75 s reveal remains for other entry points. Closing zip: 250ms into the divider + 250ms out of it (≈0.5 s total).
- Gallery tile → hero: 450ms growth, then the content's 0.75 s reveal; ESC fades the content (250ms) and shrinks the hero back into its tile (450ms).
- Mobile grids (REIGER steps, TEKNION affordances) keep their columns, scaled to the 353pt column; rows stack. Mobile BACK TO TOP uses the IPHONE frame style (Content Body, underlined, black).
- Mobile index: ~~tapping a number opens that project directly; group headers unravel names in place~~. Replaced 2026-11-26 by the scroll wheel (§1). Values chosen by Claude Code, to confirm on a phone: drum radius 2.75 rows (121pt), perspective 2.2 × radius, edge opacity 0.2, colour change 200ms; tap-to-slot 300–900ms on `--ease-snap`. Constants `RADIUS_ROWS`, `PERSPECTIVE`, `EDGE_OPACITY`. Built as `MobileWheel` in `src/components/mobile/MobileSite.tsx`, with `.m-wheel` CSS in `globals.css`.

### Mobile: still to confirm
- Nothing outstanding in the design. Both earlier items are done: the mobile language picker (IPHONE / LANGUAGE_OPEN, 274-361) and the gallery tap behaviour (§6). The "as built" values above still need checking on a real phone.

### Critical: safe areas and browser bars (do not let content hide behind them)
- **iPhone safe areas (14 Pro / 15 Pro):** top 59pt (status bar + Dynamic Island), bottom 34pt (home indicator). Older notched iPhones: top 44–47pt.
- **In a browser:** the page starts below the status bar and the browser's own bar, so the top of the page is not covered at scroll position 0. The risk is the **bottom**: Safari's address bar sits at the bottom by default (~50–80pt plus the 34pt home bar); Chrome on iPhone has a top bar and a bottom toolbar. These bars expand and collapse while scrolling.
- Visible web viewport on an iPhone 15 Pro is roughly **393 × 650–750pt** (not 852), depending on browser and bar state. Approximate; verify on device.
- **Implementation requirements:**
  - Use `env(safe-area-inset-top)` / `env(safe-area-inset-bottom)` (and left/right) for padding on pinned/fixed elements and page edges; include `viewport-fit=cover` in the viewport meta only if designing edge to edge.
  - Use `100svh` / `100dvh` (not `100vh`) for any full-height layout, so content isn't hidden behind Safari's bottom toolbar.
  - Treat the bottom ~100pt of the screen as unsafe for anything pinned.
  - The fixed top bar (clock, +, name, ESC, divider) must respect the top safe-area inset.
- Tap targets everywhere on mobile ≥ 44pt; text 12pt (Apple's list text is ~17pt; consider 15–17pt).

## Typography
- Figma text styles (applied file-wide): **Serifs** (Times New Roman 12/14, caps — landing, nav, index, ESC), **Content Headers** (Neue Haas Unica W1G Regular 12/18, caps), **Content Body** (Neue Haas Unica W1G Light 10/14), **Email pressed** (Unica Bold 400/321, −7% — desktop EMAIL COPIED), **Iphone Email Pressed** (Unica Bold 115/96, −4% — mobile EMAIL COPIED), **Language picker** (Unica Bold 202/211, −4%, caps — desktop), mobile picker Unica Bold 83/89, −4%, caps. Details in `docs/figma-audit.md`.

### Font loading (provided by William 2026-11-25; kits split 2026-11-25) — supersedes the licensing warnings in the audit
- **Two Adobe Fonts web projects** (licensing covered by William's Adobe Fonts subscription; nothing is self-hosted):
  - **`bne1rsi` — Latin, CSS kit:** Neue Haas Unica (Light, Regular, Bold) + Times New Roman. Used on every page.
  - Kit history: replaced the original kit `ygh0onp` (which returned 412 while it contained the Japanese font) on 2026-11-25. Family names in the kit CSS: `"neue-haas-unica"` and `"times-new-roman"` (mapped to `--font-sans` / `--font-serif`). The kit serves Unica 300/400/700 (Light added by William 2026-11-25; italics at 400/700) and Times New Roman 400/700 (+ italics) — every weight the text styles use.
  - **`ppg2ylf` — Japanese, JS kit:** the Japanese font only. Used on `ja` pages only.
  - Why two: Adobe won't serve a kit that contains Japanese, Chinese or Korean fonts as CSS (the CSS link returns **412 Precondition Failed**). CJK fonts are dynamic subsets and need the JavaScript embed, so they live in their own kit. Never add a CJK font back into `bne1rsi`.
- **Latin fonts (Unica + Times New Roman):** one stylesheet covers all of them:
  `<link rel="stylesheet" href="https://use.typekit.net/bne1rsi.css">`
  In Next.js App Router, add it once in the root layout (`src/app/layout.tsx` now; `src/app/[locale]/layout.tsx` after step 8), in `<head>`, with `<link rel="preconnect" href="https://use.typekit.net" crossOrigin="anonymous">` before it. Read the exact `font-family` names from that CSS file (Adobe uses its own names, e.g. lowercase-hyphenated) and map them to the Tailwind font tokens (`serif` = Times New Roman, `sans` = Unica).
- **Japanese font (step 8):** load kit **`ppg2ylf`** only on `ja` pages with `next/script` (`strategy="afterInteractive"`), using the kit loader William supplied:
  ```js
  (function(d) {
    var config = { kitId: 'ppg2ylf', scriptTimeout: 3000, async: true },
    h=d.documentElement,t=setTimeout(function(){h.className=h.className.replace(/\bwf-loading\b/g,"")+" wf-inactive";},config.scriptTimeout),tk=d.createElement("script"),f=false,s=d.getElementsByTagName("script")[0],a;h.className+=" wf-loading";tk.src='https://use.typekit.net/'+config.kitId+'.js';tk.async=true;tk.onload=tk.onreadystatechange=function(){a=this.readyState;if(f||a&&a!="complete"&&a!="loaded")return;f=true;clearTimeout(t);try{Typekit.load(config)}catch(e){}};s.parentNode.insertBefore(tk,s)
  })(document);
  ```
  (The originally pasted version had a markdown link inside the `tk.src` line; the line above is the corrected form: `'https://use.typekit.net/' + config.kitId + '.js'`.) Read the Japanese `font-family` name from the loaded kit and put it first in the font stacks for `ja`. Japanese text has no uppercase.
- **Domains:** in **both** Adobe Fonts web projects' settings, add the production domain (and any preview domains, e.g. the Vercel preview URL) so the kit serves fonts there; check `localhost` works during development.
- Fallback stacks while loading / if the kit fails: Unica → `"Helvetica Neue", Helvetica, Arial, sans-serif`; Times New Roman → `"Times New Roman", Tinos, "Liberation Serif", Times, serif`. Use `font-display: swap` behaviour (Adobe's default) and avoid layout jumps on the giant EMAIL/Language text.

## Before handoff: review every page
Check each page for correct labelling and layout:
- Layer names follow the naming above (no "Frame 23", no file names like "IMG_1234 1").
- Section headers in CAPS and right-aligned to col 1 (desktop) / left-aligned above content (mobile); header top aligned with the first item of its section.
- Spacing matches the system; images on columns or centred in cols 2–3.
- ESC and SECTION_LABEL present on every desktop content view; ESC in the top bar on every mobile overlay page except the menu.
- Each project has: pressed state and content frame; hover follows the hover thumbnail rule (frame optional).
- Heroes and thumbnails stay inside their grid columns (no spill-over).
- Mobile frames: 20pt side margins, 59pt top, content inside the safe-area guides; tap targets ≥ 44pt.

## Open fixes
- CASTINGS caption: fixed in Figma ("Miscellaneous Castings. Aluminium and bronze").
- "DOMESTCS" typo is still in the visible text of 24 text layers (landing frames incl. 92-2, old hover/pressed frames, UPCYCLE frames). Layer names are already fixed; the text itself must be retyped by hand: in Figma use Find and replace (Cmd/Ctrl+F) for DOMESTCS → DOMESTICS.
- DESKTOP / PRESSED / TAPE_DISPENSER (215-263): name, image name and hero position are fixed; the blue (active) line text still reads "(007) UPCYCLE_2025 +" instead of the tape dispenser's own line (retype by hand; build from the rule, not this text).
- Section headers on UPCYCLE and MY_OCADU are in Title Case in Figma; in code all headers are stored in CAPS (trailing spaces trimmed, e.g. UPCYCLE "Final " → FINAL; "Mockups/Ideation" → MOCKUPS/IDEATION).
- **Copy fixes in code (decided by William 2026-11-25; Figma text not yet retyped).** `src/content/projects.ts` uses the corrected wording:
  - Headers: **ORIGINS everywhere** — TEKNION_SEATING_JIG and UPCYCLE "ORIGIN" → ORIGINS; MY_OCADU's first section stays ORIGINS (the old "Begingings"/"Beginnings" header is gone).
  - UPCYCLE (crampon caption): "my fist instinct" → "my **first** instinct".
  - TEKNION_SEATING_JIG (FINAL text): "necessary affrodances" → "necessary **affordances**"; "allowed me better specify" → "allowed me **to** better specify".
  - TEKNION_SEATING_JIG (DEFINING SCOPE): "This list very quickly I ballooned" → "This list very quickly ballooned".
  - CANTILEVER_CHAIR (found-seat caption): "manufacturing processed" → "manufacturing **processes**".
  - TAPE_DISPENSER (hero caption): "Collapsable" → "**Collapsible**".
  - Double spaces removed ("take it  and" → "take it and" in CANTILEVER_CHAIR; "let  materials" → "let materials" in WORKMANS_SHELF).
- UPCYCLE FABRICATION (fixed 2026-11-25): one section, three figures in order — disassembly images + "Disassembling a worn out cycling cleat better informed necessary affordances"; kraft-paper skin prototypes + "Using these learnings, I developed a skin using 3D modelling and a last, translating the form into kraft paper to mimic folding pattern for the final material"; on-foot photos + "Final prototype on-foot". Use this wording in code (Figma still reads "I developing" until William retypes it). The old draft section was removed. In Figma the header box shows "FABRICAT / ION" (font can't reflow via plugin) — the header is one line: FABRICATION.
- Hero heights differ by project (195–491px); fine if intentional.

## Reminders before handoff (resolve these before sending to Claude Code)
- [x] Mobile gallery tap interaction described (image grows to the margins, content fades in, gallery under frosted glass).
- [x] Languages chosen: English, French, German, Spanish, Japanese (Arabic dropped); picker has no search bar.
- [x] Fonts supplied: Adobe Fonts CSS kit `bne1rsi` (Unica, Times New Roman) + JS kit `ppg2ylf` (Japanese).
- [x] Translation approach decided: next-intl, `[locale]` URL routing, local JSON dictionaries (after the English site works).
- [x] Clock uses the visitor's local time.
- [x] EMAIL → EMAIL COPIED transition: now the full-screen strobe (desktop 280-2, mobile 258-257); old label swap scrapped.
- [x] Photosensitivity option for the EMAIL strobe: one hard blink (decided 2026-11-25).
- [x] Desktop language picker designed (DESKTOP / LANGUAGE_OPEN, 274-312): giant full-screen list.
- [x] Mobile language picker designed (IPHONE / LANGUAGE_OPEN, 274-361).
- [ ] Work through "Before handoff: review every page" and the Open fixes list above.
