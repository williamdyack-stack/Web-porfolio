"use client";

import { useEffect, useRef } from "react";

const BASE = 0.25; // natural thickness (px)
const BULGE = 0.75; // extra thickness under the cursor (→ 1px) — more pronounced per William 2026-11-25
const SIGMA = 14; // px — width of the swell; it tapers smoothly back into the 0.25px line
const MID = 1; // centre line of the underline inside the 2px-tall SVG
const EASE = 0.2; // per-frame glide of the bulge towards the pointer
const STEP = 1; // path resolution (px)
// Underline centre sits 14px below the header top (just under the caps; Figma had 18 — moved up per William 2026-11-25).
const UNDERLINE_TOP = 14 - MID;

/**
 * "Bulging" underline for group headers (brief: Link states → Group headers).
 * Full width of the word; thickness t(x) = BASE + BULGE·exp(−(x−cx)²/2σ²) while the cursor is over the header,
 * drawn as a lens centred on the line (swells up and down equally, tapering into the hairline).
 * `visible` fades it in/out; `hoverRef` is the element whose pointer position drives the bulge.
 */
export function BulgeUnderline({
  visible,
  hoverRef,
}: {
  visible: boolean;
  hoverRef: React.RefObject<HTMLElement | null>;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const host = hoverRef.current;
    const svg = svgRef.current;
    const path = pathRef.current;
    if (!host || !svg || !path) return;

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    let target: number | null = null; // pointer x, null when not hovering
    let current: number | null = null; // eased bulge position
    let amp = 0; // eased bulge strength 0 → 1 (so it swells in and settles out instead of popping)
    let raf = 0;

    const draw = () => {
      const w = svg.clientWidth;
      const half = (x: number) =>
        (current === null ? BASE : BASE + amp * BULGE * Math.exp(-((x - current) ** 2) / (2 * SIGMA ** 2))) / 2;
      let top = "";
      let bottom = "";
      for (let x = 0; x <= w; x += STEP) {
        top += `${x === 0 ? "M" : "L"}${x} ${(MID - half(x)).toFixed(4)} `;
      }
      for (let x = w; x >= 0; x -= STEP) {
        bottom += `L${x} ${(MID + half(x)).toFixed(4)} `;
      }
      path.setAttribute("d", top + bottom + "Z");
    };

    const frame = () => {
      raf = 0;
      const goalAmp = target === null ? 0 : 1;
      amp += (goalAmp - amp) * EASE;
      if (target !== null) current = current === null ? target : current + (target - current) * EASE;
      const moving = (target !== null && current !== null && Math.abs(target - current) > 0.1) || Math.abs(goalAmp - amp) > 0.01;
      if (!moving && target === null) {
        amp = 0;
        current = null;
      }
      draw();
      if (moving) raf = requestAnimationFrame(frame);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      if (!fine.matches || reduced.matches) return;
      target = e.clientX - svg.getBoundingClientRect().left;
      schedule();
    };
    const onLeave = () => {
      target = null;
      schedule();
    };

    draw();
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    const ro = new ResizeObserver(draw);
    ro.observe(svg);
    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [hoverRef]);

  return (
    <svg
      ref={svgRef}
      aria-hidden
      className="bulge-underline pointer-events-none absolute left-0 w-full overflow-visible"
      data-visible={visible}
      style={{ top: UNDERLINE_TOP, height: 2 }}
      shapeRendering="geometricPrecision"
    >
      <path ref={pathRef} fill="currentColor" />
    </svg>
  );
}
