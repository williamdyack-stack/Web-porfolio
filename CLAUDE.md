# William Wallace Dyack — portfolio site

Next.js (App Router) + TypeScript + Tailwind. Built from a Figma design; all decisions are written down — read before building, don't guess.

Also follow @AGENTS.md (Next.js version rules: read the bundled docs in `node_modules/next/dist/docs/` before writing code).

## Source of truth (read these first)
1. `docs/design-brief.md` — **authoritative**: layout grid, every interaction and animation, responsive rules, mobile, fonts, i18n, project index table, open fixes.
2. `docs/figma-audit.md` — design tokens, text styles, Figma layer → component map.
3. `docs/asset-manifest.md` — every image/video: Figma layer → `public/` path and export format.
4. Figma file `wBXRXVeidpnCyt6UiJszqh` (Website-Upodate), via the Figma MCP. **Use only the `Handoff` page** (and `Components` for states). Ignore `Archive`. Red row labels on Handoff are notes, not UI.

Where Figma text and the brief disagree (typos, stray "+", old labels), **the brief wins**.

## Build order
1. Scaffold: Next.js App Router, TypeScript, Tailwind. Tokens from the audit (colours `ink/muted/active/paper/diffuse`, spacing, `--ease-snap: cubic-bezier(0.65,0,0.35,1)`). Adobe Fonts kit `ygh0onp` per "Font loading" in the brief.
2. Data: one typed file (`src/content/projects.ts`) with the 11 projects (number, group, index line, slug, sections, figures, captions) taken from the `*_CONTENT_STRUCTURED` frames + the index table in the brief. Components render from this data, never hard-code project content.
3. Desktop landing: 5×5 grid, left column, clock, project index (one group open at a time, bulging underline, hover lift on index lines, hover preview).
4. Project panel: `/projects/[slug]` routes, opening sequence, pinned ESC + section label, glass bands, back to top, project switching, closing.
5. About, Gallery (list ↔ gallery switch), EMAIL copied blink, language picker (UI only at first).
6. Responsive: desktop compressing down to 834px, then mobile layout (centred 393pt column) with all mobile interactions.
7. Reduced motion, accessibility, metadata/Open Graph, 404.
8. **Only after the English site works:** next-intl, `[locale]` routing for `en, fr, de, es, ja`, extract text to `messages/en.json`, write the translations.

Work one step at a time; show the result (screenshot or running page) before moving on.

## Rules
- Never invent spacing, colours, timings or copy: take them from the brief/Figma. If something is genuinely unspecified, ask.
- Images: `next/image` with the manifest paths; crops via `object-fit: cover`. Videos/GIFs: muted, looping, autoplay, playsInline `<video>`.
- All motion uses `--ease-snap` and respects `prefers-reduced-motion` (fades only).
- Files: `public/files/william-dyack-portfolio.pdf`, `public/files/william-dyack-cv.pdf`. EMAIL copies `williamdyack@gmail.com`.
