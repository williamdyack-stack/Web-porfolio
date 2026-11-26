"use client";

import { useEffect, useRef, useSyncExternalStore, type CSSProperties } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * Muted, looping, inline video (brief: GIFs/videos autoplay, no controls).
 * With "reduce motion" on, it stays on its poster frame and does not play.
 * Also pauses while off-screen so a long page of loops doesn't burn CPU/battery.
 */
export function LoopVideo({
  src,
  webm,
  poster,
  label,
  style,
}: {
  src: string;
  webm?: string;
  poster: string;
  label: string;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (reduced) {
      video.pause();
      return;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    io.observe(video);
    return () => io.disconnect();
  }, [reduced]);

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      autoPlay={!reduced}
      preload="metadata"
      poster={poster}
      aria-label={label}
      style={style}
    >
      {webm && <source src={webm} type="video/webm" />}
      <source src={src} type="video/mp4" />
    </video>
  );
}
