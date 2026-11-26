# Asset manifest (Figma layer → public path)

Figma file wBXRXVeidpnCyt6UiJszqh, page **Handoff**. Generated 2026-11-25 from the `*_CONTENT_STRUCTURED` frames (one entry per unique image; reused images are exported once).
Companion to `docs/design-brief.md` and `docs/figma-audit.md`.

## Rules
- Photos/renders/scans → **WebP**, quality ~80, exported at **2× the largest display width** (content column 538.67 → ~1080px wide; narrower images 2× their own width). `next/image` makes the smaller sizes.
- Line drawings (side-elevation, rotation-diagram, exploded-view, step-01–04, heron-sketches, shelf-sketch, form-studies, approach-diagram, shop-drawings, component-breakdown, frame-profile): lossless WebP/PNG at 2×, or SVG if William has vector originals.
- `ANIMATION / …` (GIFs) and `VIDEO / …` → **MP4 (H.264) + WebM** + WebP poster (`<name>-poster.webp`); muted, looping, autoplay, playsinline, no controls.
- Export the **full source image**; crops in hover thumbnails, gallery tiles and cropped heroes are done in CSS (`object-fit: cover` + `object-position`).
- Hover thumbnails (`HOVER_THUMB / …`, cols 4–5 ABOUT row) **reuse the project's hero file**. Gallery tiles (`THUMB / …`) reuse the file noted below.
- Path pattern: `public/images/projects/<project-slug>/<asset>.webp`, `public/videos/projects/<project-slug>/<asset>.mp4`.

## Project slugs and URLs
huntington-table, reiger-lamp, cantilever-chair, workmans-shelf, vessel, teknion-seating-jig, upcycle, my-ocadu, tape-dispenser, castings, sketches → `/projects/<slug>`.

## Images and video by project
Format: `Figma layer` (node id) → file. Sizes are display size at 1440.

### huntington-table (110:27)
- HERO_IMAGE (110:28) 538×278 → hero-image.webp — also gallery tile
- IMAGE / SURFER (110:30) → surfer.webp
- IMAGE / SIDE_ELEVATION (110:32) → side-elevation.webp (line drawing)
- IMAGE / TABLE_ANGLE (110:33), TABLE_SIDE (110:34) → table-angle.webp, table-side.webp

### reiger-lamp (130:2)
- HERO_IMAGE_01 / _02 (130:18, 130:19) → hero-image-01.webp, hero-image-02.webp — hover thumb uses both, one per column
- IMAGE / LAMP_BASE_DETAIL (130:21) → lamp-base-detail.webp — also gallery tile
- IMAGE / LAMP_SHADE_DETAIL (130:23) → lamp-shade-detail.webp
- IMAGE / HERON_SKETCHES (130:30) → heron-sketches.webp (line drawing)
- IMAGE / ROTATION_DIAGRAM (130:35) → rotation-diagram.webp (line drawing)
- IMAGE / CARDBOARD_MODEL (130:6), CUT_TEMPLATES (130:7) → cardboard-model.webp, cut-templates.webp
- ANIMATION / HINGE (130:24) → videos/…/hinge.mp4 (shown mirrored: flip in CSS, don't export twice)
- STEP_01–04 (130:10–13) → step-01.webp … step-04.webp (line drawings)
- IMAGE / EXPLODED_VIEW (130:14) → exploded-view.webp (line drawing)
- ANIMATION / LAMP_FINAL (130:39) → videos/…/lamp-final.mp4
- IMAGE / LAMP_IN_ROOM (130:15) → lamp-in-room.webp

### cantilever-chair (139:2)
- HERO_IMAGE (139:14) → hero-image.webp — also gallery tile
- IMAGE / FOUND_SEAT (139:8) → found-seat.webp
- IMAGE / FORM_STUDIES (139:9) → form-studies.webp (line drawing)
- IMAGE / BENT_TUBES (139:10) → bent-tubes.webp
- IMAGE / CHAIR_FRONT (139:11), CHAIR_SIDE (139:12), SEAT_DETAIL (139:13) → chair-front.webp, chair-side.webp, seat-detail.webp

### workmans-shelf (142:2)
- HERO_IMAGE (142:16) → hero-image.webp — also gallery tile (added 2026-11-25)
- IMAGE / FOUND_LADDER (142:6) → found-ladder.webp
- IMAGE / SHELF_SKETCH (142:10) → shelf-sketch.webp (line drawing)
- IMAGE / SHELF_DETAIL_TOP (142:8), SHELF_DETAIL_PATINA (142:7), SHELF_FULL (142:9) → shelf-detail-top.webp, shelf-detail-patina.webp, shelf-full.webp

### vessel (144:2)
- HERO_IMAGE_SOURCE (144:13) → hero-image.webp (cropped by its frame: export full, crop in CSS) — also gallery tile
- VIDEO / TURNING_01–03 (144:6–8) → videos/…/turning-01.mp4 … turning-03.mp4
- IMAGE / VESSEL_01–03 (144:9–11) → vessel-01.webp … vessel-03.webp

### teknion-seating-jig (189:2)
- HERO_IMAGE_SOURCE (189:8) → hero-image.webp — also gallery tile
- IMAGE / CORBUSIER_MODULOR (189:14) → corbusier-modulor.webp
- IMAGE / CHAIR_SKETCH (189:32) → chair-sketch.webp
- IMAGE / APPROACH_DIAGRAM (189:38) → approach-diagram.webp (line drawing)
- IMAGE / FRAME_RENDER_01–04 (189:45, 46, 47, 49) → frame-render-01.webp … 04
- IMAGE / FRAME_PROFILE (189:50), FRAME_PROTOTYPE (189:51) → frame-profile.webp, frame-prototype.webp
- IMAGE / TOOLS_01–06 (189:57, 58, 59, 61, 62, 63) → tools-01.webp … tools-06.webp
- IMAGE / SHOP_DRAWINGS (189:69), COMPONENT_BREAKDOWN (189:70) → shop-drawings.webp, component-breakdown.webp (line drawings)
- IMAGE / BUCK_EXPANDED (189:71) → buck-expanded.webp
- ANIMATION / AFFORDANCE_01–06 (189:78–84) → videos/…/affordance-01.mp4 … 06
- IMAGE / MID_PRESENTATION (189:89) → mid-presentation.webp

### upcycle (210:2)
- HERO_IMAGE (210:22) → hero-image.webp — also gallery tile
- IMAGE / PEDAL_EXPLODED (210:4), SHIMANO_PEDAL (210:5) → pedal-exploded.webp, shimano-pedal.webp
- IMAGE / CRAMPON (210:3), FIREHOSE (210:17) → crampon.webp, firehose.webp
- SECTION / FABRICATION (213:82), three figures:
  - FIGURE / DISASSEMBLY → ROW / DISASSEMBLY: IMAGE / SPD_ANNOTATED (213:93), CLEAT_DISASSEMBLY (213:96) → spd-annotated.webp, cleat-disassembly.webp
  - FIGURE / SKIN_DEVELOPMENT → ROW / SKIN_PROTOTYPES: IMAGE / SKIN_PROTOTYPE_01, _02 (213:95, 213:94) → skin-prototype-01.webp, skin-prototype-02.webp
  - FIGURE / ON_FOOT → ROW / ON_FOOT: IMAGE / ON_FOOT_01, _02 (210:20, 210:21) → on-foot-01.webp, on-foot-02.webp
- IMAGE / SHOE_FINAL_01, _02 (210:23, 210:24) → shoe-final-01.webp, shoe-final-02.webp
- IMAGE / RIDING_01, _02 (210:18, 210:19) → riding-01.webp, riding-02.webp

### my-ocadu (210:56)
- HERO_IMAGE_SOURCE (210:58) → hero-image.webp — also gallery tile
- IMAGE / CURRENT_PORTAL (210:63), WIREFRAME (210:67), NY_SUBWAY_GUIDE (210:68) → current-portal.webp, wireframe.webp, ny-subway-guide.webp
- IMAGE / MOCKUP_01–03 (210:64–66) → mockup-01.webp … 03
- IMAGE / FINAL_RENDER (210:69), FINAL_RENDER_02 (207:57) → final-render.webp, final-render-02.webp

### tape-dispenser (215:283)
- HERO_IMAGE (215:335) → hero-image.webp
- IMAGE / DISPENSER_IN_USE (215:332), COLLAPSED (215:336), FLAT_PARTS (215:338) → dispenser-in-use.webp, collapsed.webp, flat-parts.webp
- Gallery tile THUMB / TAPE_DISPENSER (215:205) uses a **different photo** (not in the content page) → thumb.webp

### castings (253:2)
- HERO_IMAGE (253:5) → hero-image.webp
- IMAGE / SCREW_CAP_CASTING (253:7) → screw-cap-casting.webp — also gallery tile
- IMAGE / CASTINGS_IN_HAND (253:8) → castings-in-hand.webp

### sketches (253:27)
- HERO_IMAGE (253:29) → hero-image.webp
- IMAGE / SKETCH_01–24 (253:30–253:53) → sketch-01.webp … sketch-24.webp (SKETCH_09 is also the gallery tile)

## Site-wide
- IMAGE / PORTRAIT (224:511, DESKTOP / ABOUT) → public/images/about/portrait.webp
- Menu toggle "+" → public/icons/plus.svg (draw in code; rotate 45° for ×)
- Dividers, glass strips → CSS, not assets

## Fonts
- Not files: fonts load from Adobe Fonts kits `bne1rsi` (CSS, Latin) and `ppg2ylf` (JS, Japanese) (see "Font loading" in the main note).

## Files supplied by William (2026-11-25)
- Portfolio_WilliamDyack.pdf (43 pages) → `public/files/william-dyack-portfolio.pdf` — **compressed to 9.8 MB** (from 25.4 MB; photos downsampled to 1400px, JPEG q75; text and drawings untouched). Already in place.
- **CV_For_web.pdf** (1 page, 220 KB; web version supplied 2026-11-25, replaces CV_WilliamDyack.pdf) → `public/files/william-dyack-cv.pdf`.
- Email copied by EMAIL: williamdyack@gmail.com.

## Still needed from William (not in Figma)
- Favicon / app icon, default Open Graph share image (per-project share images = their heroes)

## Export status (2026-11-25, Claude Code)
- All images above exported from Figma (original source files via `download_assets`) to the paths listed: 121 sources → `public/images/**` (WebP q80; line drawings lossless; max 2× display width) and the 8 `ANIMATION / …` GIFs → `public/videos/**` as MP4 (H.264) + WebM + `-poster.webp`. **No files missing.**
- VESSEL videos were supplied by William as MP4 with **`-poster.jpg`** (not `.webp`); used as-is, no WebM.
- Sources smaller than 2× their display width (kept at native size, not upscaled): side-elevation (636px), heron-sketches, rotation-diagram, step-01–04 (365px), exploded-view, shimano-pedal, crampon, screw-cap-casting, sketch-24. Supply larger originals if these look soft on Retina.
- Flips in Figma re-applied in CSS (sources exported unflipped): HINGE, TEKNION FRAME_RENDER_01–04, FRAME_PROFILE, FRAME_PROTOTYPE (mirrored); UPCYCLE PEDAL_EXPLODED (rotated 180°).
- Crops are stored in `src/content/projects.ts` as fractions of the source (from Figma crop transforms / clipping frames); intrinsic sizes in `src/content/media-sizes.generated.ts`.
