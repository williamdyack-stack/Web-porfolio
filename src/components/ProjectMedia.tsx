import Image from "next/image";
import type { CSSProperties } from "react";
import type { Media } from "@/content/types";
import { LoopVideo } from "./LoopVideo";

/**
 * Renders one image or looping video filling its box.
 * - No crop: object-fit cover (Figma FILL).
 * - Crop: the visible window of the source is scaled to the box (Figma CROP / clipping frame).
 * - transform: Figma flips re-applied in CSS.
 * The caller sizes the box (width; height follows box aspect ratio).
 */
export function ProjectMedia({
  media,
  sizes,
  className = "",
  style,
  priority = false,
}: {
  media: Media;
  sizes: string;
  className?: string;
  style?: CSSProperties;
  priority?: boolean;
}) {
  const [bw, bh] = media.box;
  const flip =
    media.transform === "flipX" ? "scaleX(-1)" : media.transform === "rotate180" ? "rotate(180deg)" : undefined;

  const fill: CSSProperties = media.crop
    ? {
        position: "absolute",
        maxWidth: "none",
        width: `${100 / media.crop.w}%`,
        height: `${100 / media.crop.h}%`,
        left: `${(-media.crop.x / media.crop.w) * 100}%`,
        top: `${(-media.crop.y / media.crop.h) * 100}%`,
        objectFit: "cover",
      }
    : { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" };

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ aspectRatio: `${bw} / ${bh}`, transform: flip, ...style }}
    >
      {media.kind === "image" ? (
        <Image
          src={media.src}
          alt={media.alt}
          width={media.width}
          height={media.height}
          sizes={sizes}
          // Next 16: `priority` is deprecated — heroes load eagerly at high priority instead.
          loading={priority ? "eager" : undefined}
          fetchPriority={priority ? "high" : undefined}
          style={fill}
        />
      ) : (
        <LoopVideo src={media.src} webm={media.webm} poster={media.poster} label={media.alt} style={fill} />
      )}
    </div>
  );
}
