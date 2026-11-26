import type { MediaKey } from "./media-sizes.generated";

export type Group = "DOMESTICS" | "SOLUTIONS" | "EXPLORATION";

/** Visible window of the source, as fractions of the source (Figma image crop / clipping frame). */
export type Crop = { x: number; y: number; w: number; h: number };

/** Figma flips that must be re-applied in CSS (sources are exported unflipped). */
export type Transform = "flipX" | "rotate180";

/** Display box in Figma px at the 1440 reference (content column = 538.67 wide). */
export type Box = readonly [width: number, height: number];

type MediaBase = {
  key: MediaKey;
  /** Intrinsic pixel size of the exported file. */
  width: number;
  height: number;
  box: Box;
  alt: string;
  crop?: Crop;
  transform?: Transform;
  /** Line drawing (exported lossless). */
  line?: boolean;
  /** When the media sits centred inside a fixed cell (e.g. UPCYCLE CLEAT_PARTS), the cell box. */
  cell?: Box;
};

export type ImageMedia = MediaBase & { kind: "image"; src: string };
export type VideoMedia = MediaBase & { kind: "video"; src: string; webm?: string; poster: string };
export type Media = ImageMedia | VideoMedia;

export type Align = "start" | "center" | "end";

/** IMAGE / … or FIGURE / … (image + optional caption). */
export type FigureItem = {
  kind: "figure";
  media: Media;
  caption?: string;
  /** Caption text-box width in Figma px (captions wrap at this width). */
  captionWidth?: number;
  align: Align;
};

/** A text cell inside a row (TEKNION DEFINING TYPOLOGY). */
export type TextCell = { kind: "text"; text: string; width: number };

/** ROW / … — side by side on desktop, stacked on mobile. */
export type RowItem = {
  kind: "row";
  cells: (Media | TextCell)[];
  gap: number;
  /** Cross-axis alignment of the cells. */
  valign: "start" | "center";
  caption?: string;
  captionWidth?: number;
  align: Align;
};

/** STEP_GRID / GIF_GRID — fixed column grid. */
export type GridItem = {
  kind: "grid";
  columns: number;
  rowGap: number;
  columnGap: number;
  media: Media[];
  align: Align;
};

/** TEXT_BLOCK — body paragraphs (24px apart). */
export type TextItem = { kind: "text"; paragraphs: string[]; width: number };

export type Item = FigureItem | RowItem | GridItem | TextItem;

export type Section = {
  id: string;
  /** null for the intro and for header-less pages (CASTINGS, SKETCHES, TAPE_DISPENSER). Stored in CAPS. */
  header: string | null;
  /** Extra top offset of the header (CANTILEVER PROCESS: 40, deliberate per audit). */
  headerOffset?: number;
  items: Item[];
};

export type ProjectNumber = "001" | "002" | "003" | "004" | "005" | "006" | "007" | "008" | "009" | "010" | "011";

export type Project = {
  number: ProjectNumber;
  slug: string;
  group: Group;
  /** e.g. "REIGER_LAMP" */
  name: string;
  /** null for SKETCHES (intentional). */
  year: number | null;
  /** sections[0] is the intro; its first item is the hero (also used for hover preview). */
  sections: Section[];
  /** Gallery tile (square, cover; crop where Figma positions the image inside the tile). */
  thumb: Media;
  /** object-position of the hero in the desktop hover preview (default centred). */
  previewPosition?: string;
  figmaNode: string;
};
