/**
 * All project content. Single source for every component and every screen size.
 * Source: Figma Handoff page, the 11 *_CONTENT_STRUCTURED frames + docs/design-brief.md index table.
 * Box sizes are Figma px at the 1440 reference (content column 538.67 wide); components scale them.
 * Alt text marked "alt: draft" was written from captions/layer names and needs William's review.
 */
import { mediaSize, type MediaKey } from "./media-sizes.generated";
import type {
  Align,
  Box,
  Crop,
  FigureItem,
  Group,
  GridItem,
  Item,
  Media,
  Project,
  RowItem,
  Section,
  TextCell,
  TextItem,
  Transform,
} from "./types";

export type * from "./types";

// ---------- helpers ----------

type MediaOpts = { crop?: Crop; transform?: Transform; line?: boolean; cell?: Box };

function img(key: MediaKey, box: Box, alt: string, o: MediaOpts = {}): Media {
  const [width, height] = mediaSize[key];
  const src = key.startsWith("about/") ? `/images/${key}.webp` : `/images/projects/${key}.webp`;
  return { kind: "image", key, src, width, height, box, alt, ...o };
}

function vid(key: MediaKey, box: Box, alt: string, o: MediaOpts = {}): Media {
  const [width, height] = mediaSize[key];
  const base = `/videos/projects/${key}`;
  // VESSEL videos were supplied as MP4 + JPG poster (no WebM).
  const supplied = key.startsWith("vessel/");
  return {
    kind: "video",
    key,
    src: `${base}.mp4`,
    webm: supplied ? undefined : `${base}.webm`,
    poster: supplied ? `${base}-poster.jpg` : `${base}-poster.webp`,
    width,
    height,
    box,
    alt,
    ...o,
  };
}

/** Figma image-fill CROP transform [[sx,_,tx],[_,sy,ty]] → visible window. */
const tr = (sx: number, tx: number, sy: number, ty: number): Crop => ({ x: tx, y: ty, w: sx, h: sy });

/** Image positioned inside a clipping frame (HERO_IMAGE → HERO_IMAGE_SOURCE): frame size, source offset and size. */
const frameCrop = (fw: number, fh: number, sx: number, sy: number, sw: number, sh: number): Crop => ({
  x: -sx / sw,
  y: -sy / sh,
  w: fw / sw,
  h: fh / sh,
});

const fig = (media: Media, o: { caption?: string; captionWidth?: number; align?: Align } = {}): FigureItem => ({
  kind: "figure",
  media,
  align: "start",
  ...o,
});

const row = (
  cells: (Media | TextCell)[],
  o: { gap?: number; valign?: RowItem["valign"]; caption?: string; captionWidth?: number; align?: Align } = {},
): RowItem => ({ kind: "row", cells, gap: 20, valign: "start", align: "start", ...o });

const grid = (columns: number, media: Media[], rowGap: number, columnGap: number, align: Align = "start"): GridItem => ({
  kind: "grid",
  columns,
  rowGap,
  columnGap,
  media,
  align,
});

const text = (paragraphs: string[], width = 259): TextItem => ({ kind: "text", paragraphs, width });
const textCell = (t: string, width: number): TextCell => ({ kind: "text", text: t, width });

const section = (id: string, header: string | null, items: Item[], headerOffset?: number): Section =>
  headerOffset ? { id, header, items, headerOffset } : { id, header, items };

// ---------- projects ----------

export const projects: Project[] = [
  // (001) REIGER_LAMP_2026 — 130:2
  {
    number: "001",
    slug: "reiger-lamp",
    group: "DOMESTICS",
    name: "REIGER_LAMP",
    year: 2026,
    figmaNode: "130:2",
    thumb: img("reiger-lamp/lamp-base-detail", [137.7, 137.7], "Reiger lamp base detail"), // alt: draft
    sections: [
      section("intro", null, [
        row(
          [
            img("reiger-lamp/hero-image-01", [259.33, 391], "Reiger lamp, view one"), // alt: draft
            img("reiger-lamp/hero-image-02", [259.33, 391], "Reiger lamp, view two"), // alt: draft
          ],
          { caption: "Presented @ ICFF New York 2026", captionWidth: 147 },
        ),
        fig(img("reiger-lamp/lamp-base-detail", [359, 538.43], "Detail of the Reiger lamp base"), { align: "center" }), // alt: draft
        fig(img("reiger-lamp/lamp-shade-detail", [359, 530], "Detail of the Reiger lamp shade"), { align: "center" }), // alt: draft
      ]),
      section("origins", "ORIGINS", [
        fig(
          img("reiger-lamp/heron-sketches", [538.67, 425], "Sketches of herons", { line: true }), // alt: draft
          { caption: "Watching herons scavenge from fish markets inspired a lamp to mimic their profile and action.", captionWidth: 260 },
        ),
      ]),
      section("process", "PROCESS", [
        fig(
          img("reiger-lamp/rotation-diagram", [538.67, 254], "Diagram of the lamp head’s rotation", {
            line: true,
            crop: tr(1, 0, 0.89, 0),
          }), // alt: draft
          {
            caption:
              "The guiding problem was the development of a hinge that hides the point of articulation without compromising the visual integrity of the object",
            captionWidth: 176,
          },
        ),
        fig(img("reiger-lamp/cardboard-model", [303, 403], "Cardboard model of the lamp"), { align: "center" }), // alt: draft
        fig(img("reiger-lamp/cut-templates", [302, 403], "Cut templates for the lamp parts"), { align: "center" }), // alt: draft
        fig(
          vid("reiger-lamp/hinge", [361, 417], "Animation of the hidden hinge in motion", {
            crop: tr(1, 0, 0.65, 0.08),
            transform: "flipX",
          }), // alt: draft
          { align: "center" },
        ),
      ]),
      section("mechanism", "MECHANISM", [
        grid(
          2,
          [
            img("reiger-lamp/step-01", [247.33, 247.33], "Mechanism step 1", { line: true }), // alt: draft
            img("reiger-lamp/step-02", [247.33, 247.33], "Mechanism step 2", { line: true }), // alt: draft
            img("reiger-lamp/step-03", [247.33, 247.33], "Mechanism step 3", { line: true }), // alt: draft
            img("reiger-lamp/step-04", [247.33, 248.01], "Mechanism step 4", { line: true }), // alt: draft
          ],
          54,
          44,
        ),
        fig(img("reiger-lamp/exploded-view", [538.67, 696], "Exploded view of the lamp", { line: true })), // alt: draft
      ]),
      section("final", "FINAL", [
        fig(vid("reiger-lamp/lamp-final", [404, 718], "Animation of the finished Reiger lamp moving"), { align: "center" }), // alt: draft
        fig(img("reiger-lamp/lamp-in-room", [395.92, 648.93], "The Reiger lamp in a room"), { align: "center" }), // alt: draft
      ]),
    ],
  },

  // (002) HUNTINGTON_TABLE_2025 — 110:27
  {
    number: "002",
    slug: "huntington-table",
    group: "DOMESTICS",
    name: "HUNTINGTON_TABLE",
    year: 2025,
    figmaNode: "110:27",
    thumb: img("huntington-table/hero-image", [137.7, 137.7], "Huntington table"), // alt: draft
    // The table sits low in the photo: in the short laptop preview a centred crop cut it off (William 2026-11-26).
    previewPosition: "50% 85%",
    sections: [
      section("intro", null, [
        fig(img("huntington-table/hero-image", [538, 278], "Huntington table", { crop: tr(1, 0, 0.78, 0.22) })), // alt: draft
      ]),
      section("origins", "ORIGINS", [
        fig(img("huntington-table/surfer", [204, 255.72], "Vintage photograph of a surfer", { crop: tr(0.81, 0.09, 0.85, 0.06) }), {
          // alt: draft
          caption:
            "The object is my reaction to a fabled mid-century paradise. The final product evokes this sedative nostalgia through ubiquitous MCM design language, hardwood glow, and form to ground it as unmistakably surf.",
          captionWidth: 204,
        }),
      ]),
      section("process", "PROCESS", [
        fig(img("huntington-table/side-elevation", [394, 104], "Side elevation drawing of the table", { line: true }), {
          align: "center",
        }), // alt: draft
      ]),
      section("final", "FINAL", [
        fig(img("huntington-table/table-angle", [507, 338], "Huntington table from an angle"), { align: "center" }), // alt: draft
        fig(img("huntington-table/table-side", [507, 338], "Huntington table from the side"), { align: "center" }), // alt: draft
      ]),
    ],
  },

  // (003) CANTILEVER_CHAIR_2025 — 139:2
  {
    number: "003",
    slug: "cantilever-chair",
    group: "DOMESTICS",
    name: "CANTILEVER_CHAIR",
    year: 2025,
    figmaNode: "139:2",
    thumb: img("cantilever-chair/hero-image", [137.7, 137.7], "Cantilever chair"), // alt: draft
    sections: [
      section("intro", null, [
        fig(img("cantilever-chair/hero-image", [538.67, 491], "Cantilever chair", { crop: tr(1, 0, 0.68, 0.17) })), // alt: draft
      ]),
      section("origins", "ORIGINS", [
        fig(img("cantilever-chair/found-seat", [259.33, 390], "Moulded plywood seat found by the roadside"), {
          // alt: draft
          caption:
            "Finding a moulded plywood seat on the side of the road, I was inspired to take it and reimagine where the lifecycle of an object ends. I took the opportunity to explore the forms and manufacturing processes of iconic 20th century furniture design.",
          captionWidth: 179,
        }),
      ]),
      section(
        "process",
        "PROCESS",
        [
          fig(img("cantilever-chair/form-studies", [538.67, 376.5], "Form study drawings", { line: true })), // alt: draft
          fig(img("cantilever-chair/bent-tubes", [356, 475], "Bent steel tubes for the frame"), { align: "center" }), // alt: draft
        ],
        40,
      ),
      section("final", "FINAL", [
        fig(img("cantilever-chair/chair-front", [356, 474], "Cantilever chair from the front"), { align: "center" }), // alt: draft
        fig(img("cantilever-chair/chair-side", [356, 474], "Cantilever chair from the side"), { align: "center" }), // alt: draft
        fig(img("cantilever-chair/seat-detail", [356, 474], "Detail of the seat"), { align: "center" }), // alt: draft
      ]),
    ],
  },

  // (004) WORKMANS_SHELF_2025 — 142:2
  {
    number: "004",
    slug: "workmans-shelf",
    group: "DOMESTICS",
    name: "WORKMANS_SHELF",
    year: 2025,
    figmaNode: "142:2",
    thumb: img("workmans-shelf/hero-image", [137.7, 137.7], "Workman’s shelf"), // alt: draft
    sections: [
      section("intro", null, [fig(img("workmans-shelf/hero-image", [334, 408], "Workman’s shelf"), { align: "end" })]), // alt: draft
      section("origins", "ORIGINS", [
        fig(img("workmans-shelf/found-ladder", [179, 522], "Retired painter’s ladder", { crop: tr(0.39, 0.29, 0.86, 0.02) }), {
          // alt: draft
          caption:
            "The object explores the necessity of control within the design process. How much of an object should be predetermined, and how can we let materials and processes dictate its form?\n\nDisassembling a retired painter’s ladder allowed me to question this, by fusing the object’s uncontrollable patina with the intentionality of a designer.",
          captionWidth: 179,
        }),
      ]),
      section("process", "PROCESS", [
        fig(img("workmans-shelf/shelf-sketch", [311, 396], "Sketch of the shelf", { line: true })), // alt: draft
      ]),
      section("final", "FINAL", [
        fig(img("workmans-shelf/shelf-detail-top", [401, 602], "Top detail of the shelf"), { align: "center" }), // alt: draft
        fig(img("workmans-shelf/shelf-detail-patina", [401, 401], "Patina detail on the reclaimed wood"), { align: "center" }), // alt: draft
        fig(img("workmans-shelf/shelf-full", [401, 603], "The full shelf"), { align: "center" }), // alt: draft
      ]),
    ],
  },

  // (005) VESSEL_2025 — 144:2
  {
    number: "005",
    slug: "vessel",
    group: "DOMESTICS",
    name: "VESSEL",
    year: 2025,
    figmaNode: "144:2",
    thumb: img("vessel/hero-image", [137.7, 137.7], "Turned vessel", { crop: frameCrop(137.7, 137.7, -111, -307.667, 612, 718) }), // alt: draft
    sections: [
      section("intro", null, [
        fig(img("vessel/hero-image", [538.67, 195], "Turned vessel", { crop: frameCrop(538.67, 195, -27, -261, 612, 718) })), // alt: draft
      ]),
      section("process", "PROCESS", [
        fig(vid("vessel/turning-01", [230, 409], "Turning the vessel on the lathe"), { align: "center" }), // alt: draft
        fig(vid("vessel/turning-02", [230, 408], "Turning the vessel on the lathe"), { align: "center" }), // alt: draft
        fig(vid("vessel/turning-03", [230, 409], "Turning the vessel on the lathe"), { align: "center" }), // alt: draft
      ]),
      section("final", "FINAL", [
        fig(img("vessel/vessel-01", [326, 393], "Finished vessel, view one"), { align: "center" }), // alt: draft
        fig(img("vessel/vessel-02", [326, 423], "Finished vessel, view two"), { align: "center" }), // alt: draft
        fig(img("vessel/vessel-03", [326, 335], "Finished vessel, view three"), { align: "center" }), // alt: draft
      ]),
    ],
  },

  // (006) TEKNION_SEATING_JIG_2026 — 189:2
  {
    number: "006",
    slug: "teknion-seating-jig",
    group: "SOLUTIONS",
    name: "TEKNION_SEATING_JIG",
    year: 2026,
    figmaNode: "189:2",
    thumb: img("teknion-seating-jig/hero-image", [137.7, 137.7], "Teknion seating jig", {
      crop: frameCrop(137.7, 137.7, -248.5, -189.667, 547, 559),
    }), // alt: draft
    sections: [
      section("intro", null, [
        fig(
          img("teknion-seating-jig/hero-image", [539, 409], "Teknion seating jig", { crop: frameCrop(539, 409, -5, -150, 547, 559) }), // alt: draft
          { caption: "Independent design project during 2026 internship with Teknion", captionWidth: 261 },
        ),
      ]),
      section("origins", "ORIGINS", [
        fig(img("teknion-seating-jig/corbusier-modulor", [200, 304], "Le Corbusier’s Modulor figure", { crop: tr(1, 0, 0.97, 0.03) })), // alt: draft
        text(["Brief:\n“Develop a jig for us to better measure comfort during prototyping for new seating products”"]),
      ]),
      section("defining-scope", "DEFINING SCOPE", [
        text([
          "To start off, I determined the most necessary physical attributes designers would need to manipulate when prototyping a seating product.",
          "This list very quickly ballooned past my project’s 4 month scope, so I pushed pause and narrowed my scope through selected constraints.",
        ]),
      ]),
      section("defining-typology", "DEFINING TYPOLOGY", [
        row(
          [
            textCell(
              "My first constraint narrowed the scope of the seating-jig to a single typology: conference seating\n\nIts variety in styles and prevalence in modern office environments provided a valuable case study for this project.",
              259,
            ),
            img("teknion-seating-jig/chair-sketch", [116, 209], "Sketch of a conference chair", { cell: [260, 209] }), // alt: draft
          ],
          { gap: 20 },
        ),
      ]),
      section("approach", "APPROACH", [
        fig(img("teknion-seating-jig/approach-diagram", [539, 212], "Diagram of the fundamental movements of conference seating", { line: true }), {
          // alt: draft
          caption:
            "By breaking down conference seating to its most fundamental movements, I set a list of universal movements the seating-jig must afford. These affordances would be baked into the frame.\n\nI could then design additive tools to go atop the frame and help with finer adjustment.",
          captionWidth: 208,
        }),
      ]),
      section("frame", "FRAME", [
        row(
          [
            img("teknion-seating-jig/frame-render-01", [170, 169], "Render of the jig frame", { crop: tr(0.72, 0.13, 1, 0), transform: "flipX" }), // alt: draft
            img("teknion-seating-jig/frame-render-02", [151, 145], "Render of the jig frame", { transform: "flipX" }), // alt: draft
            img("teknion-seating-jig/frame-render-03", [149, 145], "Render of the jig frame", { transform: "flipX" }), // alt: draft
          ],
          { valign: "center" },
        ),
        row(
          [
            img("teknion-seating-jig/frame-render-04", [262.32, 199.82], "Render of the jig frame", { transform: "flipX" }), // alt: draft
            img("teknion-seating-jig/frame-profile", [164, 168], "Profile drawing of the frame", {
              line: true,
              crop: tr(0.55, 0.2, 0.58, 0.2),
              transform: "flipX",
            }), // alt: draft
          ],
          { valign: "center" },
        ),
        fig(img("teknion-seating-jig/frame-prototype", [326, 434], "Prototype of the jig frame", { transform: "flipX" })), // alt: draft
      ]),
      section("tools", "TOOLS", [
        fig(img("teknion-seating-jig/tools-01", [369, 492], "Adjustment tool on the jig")), // alt: draft
        fig(img("teknion-seating-jig/tools-03", [366, 239], "Adjustment tool detail", { crop: tr(0.77, 0.15, 0.38, 0.3) })), // alt: draft
        fig(img("teknion-seating-jig/tools-02", [364, 485], "Adjustment tool on the jig")), // alt: draft
        row(
          [
            img("teknion-seating-jig/tools-04", [163, 233], "Adjustment tool", { crop: tr(0.93, 0, 1, 0) }), // alt: draft
            img("teknion-seating-jig/tools-05", [161, 233], "Adjustment tool", { crop: tr(0.92, 0, 1, 0) }), // alt: draft
            img("teknion-seating-jig/tools-06", [174, 233], "Adjustment tool"), // alt: draft
          ],
          { valign: "center" },
        ),
      ]),
      section("fabrication", "FABRICATION", [
        row(
          [
            img("teknion-seating-jig/shop-drawings", [254.86, 377.68], "Shop drawings", { line: true }), // alt: draft
            img("teknion-seating-jig/component-breakdown", [259, 323], "Component breakdown drawing", { line: true }), // alt: draft
          ],
          { align: "center" },
        ),
        fig(img("teknion-seating-jig/buck-expanded", [533, 545], "The seating buck, expanded"), { align: "center" }), // alt: draft
      ]),
      section("affordances", "AFFORDANCES", [
        grid(
          3,
          [
            vid("teknion-seating-jig/affordance-01", [164, 292], "Animation of a jig affordance"), // alt: draft
            vid("teknion-seating-jig/affordance-02", [165, 292], "Animation of a jig affordance"), // alt: draft
            vid("teknion-seating-jig/affordance-03", [164, 292], "Animation of a jig affordance"), // alt: draft
            vid("teknion-seating-jig/affordance-04", [164, 292], "Animation of a jig affordance"), // alt: draft
            vid("teknion-seating-jig/affordance-05", [165, 292], "Animation of a jig affordance"), // alt: draft
            vid("teknion-seating-jig/affordance-06", [164, 292], "Animation of a jig affordance"), // alt: draft
          ],
          20,
          20,
          "center",
        ),
      ]),
      section("final", "FINAL", [
        fig(img("teknion-seating-jig/mid-presentation", [434, 519], "Mid-project presentation of the jig")), // alt: draft
        text([
          "Breaking the greater issue into manageable categories allowed me to better specify and solve for factors that influence comfort across conference seating.",
          "This decomposition allowed me to create a product that properly addresses necessary affordances while, providing users freedom to manipulate it for their specific needs.",
        ]),
      ]),
    ],
  },

  // (007) UPCYCLE_2025 — 210:2
  {
    number: "007",
    slug: "upcycle",
    group: "SOLUTIONS",
    name: "UPCYCLE",
    year: 2025,
    figmaNode: "210:2",
    thumb: img("upcycle/hero-image", [137.7, 137.7], "Upcycled cycling cleat"), // alt: draft
    sections: [
      section("intro", null, [
        fig(img("upcycle/hero-image", [538.67, 410], "Upcycled cycling cleat worn over a shoe"), {
          // alt: draft
          caption:
            "Design of an adaptable cycling cleat to be worn over everyday footwear.\n\nBrief:\n“Design a product which solves an everyday issue using a recycled material”",
          captionWidth: 260,
        }),
      ]),
      section("origins", "ORIGINS", [
        row(
          [
            img("upcycle/pedal-exploded", [230, 229], "Exploded clipless pedal", { transform: "rotate180", cell: [259.33, 229] }), // alt: draft
            img("upcycle/shimano-pedal", [158, 131], "Shimano clipless pedal", { cell: [259.33, 229] }), // alt: draft
          ],
          {
            caption:
              "As a cyclist, I choose to ride with clipless pedals for the increased connection, power, and confidence they provide.\n\nProblem: Clipless pedals require specialized footwear.\n\nIn order to combat this, I sought to develop a product that allows commuters to access clipless pedals without the need for specialized footwear.",
            captionWidth: 260,
          },
        ),
      ]),
      section("reference", "REFERENCE", [
        fig(img("upcycle/crampon", [417, 435], "Mountaineering crampon"), {
          // alt: draft
          caption:
            "From my time growing up in the Rocky Mountains, my first instinct pointed to a “microspike” or “crampon” style construction. Compact, lightweight, and able to be formed over any footwear.\n\nIf these tools can be trusted for mountaineering, how can we adapt them to cycling?",
          captionWidth: 260,
        }),
        fig(img("upcycle/firehose", [293, 228], "Retired firehose", { crop: tr(0.95, 0.05, 0.55, 0) }), {
          // alt: draft
          caption:
            "Turns out: firehoses have an expiration date.\nThe rubberized weave afforded a strong and durable material and allowed me to divert waste from landfills.",
          captionWidth: 260,
        }),
      ]),
      section("fabrication", "FABRICATION", [
        row(
          [
            img("upcycle/spd-annotated", [247, 245], "Annotated SPD cleat"), // alt: draft
            img("upcycle/cleat-disassembly", [228, 221], "Disassembled cycling cleat"), // alt: draft
          ],
          {
            valign: "center",
            caption: "Disassembling a worn out cycling cleat better informed necessary affordances",
            captionWidth: 260,
          },
        ),
        row(
          [
            img("upcycle/skin-prototype-01", [241, 321], "Kraft-paper skin prototype"), // alt: draft
            img("upcycle/skin-prototype-02", [244, 325.33], "Kraft-paper skin prototype"), // alt: draft
          ],
          {
            // Wording per docs/design-brief.md (Figma still reads "I developing").
            caption:
              "Using these learnings, I developed a skin using 3D modelling and a last, translating the form into kraft paper to mimic folding pattern for the final material",
            captionWidth: 260,
          },
        ),
        row(
          [
            img("upcycle/on-foot-01", [259.33, 347], "Final prototype worn on foot"), // alt: draft
            img("upcycle/on-foot-02", [259.33, 347], "Final prototype worn on foot"), // alt: draft
          ],
          { caption: "Final prototype on-foot", captionWidth: 99 },
        ),
      ]),
      section("final", "FINAL", [
        fig(img("upcycle/shoe-final-01", [538.67, 359], "Final cleat on a shoe")), // alt: draft
        fig(img("upcycle/shoe-final-02", [538.67, 359], "Final cleat on a shoe")), // alt: draft
      ]),
      section("testing", "TESTING", [
        fig(img("upcycle/riding-01", [538.67, 564], "Testing the cleat while riding")), // alt: draft
        fig(img("upcycle/riding-02", [538.67, 1038.4], "Testing the cleat while riding")), // alt: draft
      ]),
    ],
  },

  // (008) MY_OCADU_2026 — 210:56
  {
    number: "008",
    slug: "my-ocadu",
    group: "SOLUTIONS",
    name: "MY_OCADU",
    year: 2026,
    figmaNode: "210:56",
    thumb: img("my-ocadu/hero-image", [137.7, 137.7], "MyOCADU app redesign"), // alt: draft
    sections: [
      section("intro", null, [
        fig(img("my-ocadu/hero-image", [538.67, 409], "MyOCADU app redesign", { crop: frameCrop(538.67, 409, -50, 0, 588, 409) }), {
          // alt: draft
          caption: "Proposed redesign to OCAD University’s student portal as part of: Intro to UX/UI",
          captionWidth: 260,
        }),
      ]),
      section("origins", "ORIGINS", [
        fig(img("my-ocadu/current-portal", [228, 494], "Current OCADU portal screen"), {
          // alt: draft
          caption: "The official OCADU opening page feels cluttered by an overabundance of options and a seeming lack of hierarchy.",
          captionWidth: 260,
        }),
        fig(img("my-ocadu/wireframe", [305, 402], "Wireframe of the portal"), {
          // alt: draft
          caption: "Wireframes block out the noise, allowing for better identification of specific flaws in the app’s structure.",
          captionWidth: 260,
        }),
      ]),
      section("reference", "REFERENCE", [
        fig(img("my-ocadu/ny-subway-guide", [267, 349], "New York subway signage guide"), {
          // alt: draft
          caption:
            "I then looked to the pinnacle of communicative infrastructure: Metro Signage. Drawing on their success allowed me to create a highly intuitive user experience.",
          captionWidth: 260,
        }),
      ]),
      section("mockups-ideation", "MOCKUPS/IDEATION", [
        row([
          img("my-ocadu/mockup-01", [179, 338], "App mockup screen"), // alt: draft
          img("my-ocadu/mockup-02", [162, 338], "App mockup screen"), // alt: draft
          img("my-ocadu/mockup-03", [156.76, 338], "App mockup screen"), // alt: draft
        ]),
      ]),
      section("final", "FINAL", [
        fig(img("my-ocadu/final-render", [538.67, 357.1], "Final app render", { crop: tr(1, 0, 0.86, 0) })), // alt: draft
        fig(img("my-ocadu/final-render-02", [538, 359], "Final app render")), // alt: draft
      ]),
    ],
  },

  // (009) TAPE_DISPENSER_2026 — 215:283
  {
    number: "009",
    slug: "tape-dispenser",
    group: "EXPLORATION",
    name: "TAPE_DISPENSER",
    year: 2026,
    figmaNode: "215:283",
    thumb: img("tape-dispenser/thumb", [137.7, 137.7], "Collapsible tape dispenser", {
      crop: frameCrop(137.7, 137.7, -25.143, -24.756, 244, 163),
    }), // alt: draft
    sections: [
      section("intro", null, [
        fig(img("tape-dispenser/hero-image", [538.67, 359], "Collapsible tape dispenser"), {
          // alt: draft
          caption: "Collapsible tape dispenser with @subjectobject_to",
          captionWidth: 259,
        }),
      ]),
      section("in-use", null, [fig(img("tape-dispenser/dispenser-in-use", [538.67, 359], "Tape dispenser in use"))]), // alt: draft
      section("collapsed", null, [fig(img("tape-dispenser/collapsed", [538.67, 359], "Tape dispenser collapsed flat"))]), // alt: draft
      section("flat-parts", null, [
        fig(img("tape-dispenser/flat-parts", [538.67, 259], "Flat-packed parts of the dispenser", { crop: tr(0.98, 0.02, 0.9, 0.1) })), // alt: draft
      ]),
    ],
  },

  // (010) CASTINGS_2025 — 253:2
  {
    number: "010",
    slug: "castings",
    group: "EXPLORATION",
    name: "CASTINGS",
    year: 2025,
    figmaNode: "253:2",
    thumb: img("castings/screw-cap-casting", [137.7, 137.7], "Cast screw cap"), // alt: draft
    sections: [
      section("intro", null, [
        fig(img("castings/hero-image", [538.67, 409.2], "Aluminium and bronze castings", { crop: tr(0.99, 0, 0.56, 0.2) }), {
          // alt: draft
          caption: "Miscellaneous Castings. Aluminium and bronze",
          captionWidth: 207,
        }),
      ]),
      section("casting-02", null, [fig(img("castings/screw-cap-casting", [538.67, 615], "Cast screw cap"))]), // alt: draft
      section("casting-03", null, [
        fig(img("castings/castings-in-hand", [538.67, 672], "Castings held in a hand", { crop: tr(0.55, 0.23, 0.51, 0.24) })), // alt: draft
      ]),
    ],
  },

  // (011) SKETCHES — 253:27
  {
    number: "011",
    slug: "sketches",
    group: "EXPLORATION",
    name: "SKETCHES",
    year: null,
    figmaNode: "253:27",
    thumb: img("sketches/sketch-09", [137.7, 137.7], "Sketchbook page"), // alt: draft
    sections: [
      section("intro", null, [fig(img("sketches/hero-image", [538.67, 635.3], "Sketchbook page"))]), // alt: draft
      section(
        "sketches",
        null,
        (
          [
            ["sketches/sketch-01", 635.3],
            ["sketches/sketch-02", 357.2, tr(0.63, 0.18, 0.63, 0.18)],
            ["sketches/sketch-03", 357.2, tr(0.81, 0.1, 0.81, 0.1)],
            ["sketches/sketch-04", 635.3],
            ["sketches/sketch-05", 635.3],
            ["sketches/sketch-06", 635.3],
            ["sketches/sketch-07", 635.3],
            ["sketches/sketch-08", 635.3],
            ["sketches/sketch-09", 635.3],
            ["sketches/sketch-10", 357.3],
            ["sketches/sketch-11", 635.3],
            ["sketches/sketch-12", 635.3],
            ["sketches/sketch-13", 635.3],
            ["sketches/sketch-14", 635.3],
            ["sketches/sketch-15", 635.3],
            ["sketches/sketch-16", 635.3],
            ["sketches/sketch-17", 635.3],
            ["sketches/sketch-18", 635.3],
            ["sketches/sketch-19", 635.3],
            ["sketches/sketch-20", 596.4],
            ["sketches/sketch-21", 635.3],
            ["sketches/sketch-22", 635.3],
            ["sketches/sketch-23", 635.3],
            ["sketches/sketch-24", 327.4],
          ] as [MediaKey, number, Crop?][]
        ).map(([key, h, crop], i) => fig(img(key, [538.67, h], `Sketchbook page ${i + 1}`, crop ? { crop } : {}))), // alt: draft
      ),
    ],
  },
];

// ---------- site-wide media ----------

export const portrait = img("about/portrait", [158.2, 194.6], "Portrait of William Wallace Dyack"); // alt: draft

// ---------- lookups ----------

export const groups: { name: Group; projects: Project[] }[] = (["DOMESTICS", "SOLUTIONS", "EXPLORATION"] as const).map((name) => ({
  name,
  projects: projects.filter((p) => p.group === name),
}));

/** "(002) HUNTINGTON_TABLE_2025", "(011) SKETCHES" */
export const indexLine = (p: Project) => `(${p.number}) ${indexName(p)}`;

/** Name part of the index line: "HUNTINGTON_TABLE_2025", "SKETCHES" */
export const indexName = (p: Project) => `${p.name}${p.year ? `_${p.year}` : ""}`;

/** Collapsed index shows numbers only: "(002)" */
export const numberLabel = (p: Project) => `(${p.number})`;

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);

/** The hero item (first item of the intro). */
export const heroOf = (p: Project) => p.sections[0].items[0];

/** Hero media (one, or two for REIGER_LAMP) — used for the hover preview and Open Graph. */
export function heroMedia(p: Project): Media[] {
  const hero = heroOf(p);
  if (hero.kind === "figure") return [hero.media];
  if (hero.kind === "row") return hero.cells.filter((c): c is Media => c.kind !== "text");
  if (hero.kind === "grid") return hero.media;
  return [];
}

/** Section labels in order (desktop pinned SECTION_LABEL). */
export const sectionHeaders = (p: Project) => p.sections.filter((s) => s.header).map((s) => s.header as string);
