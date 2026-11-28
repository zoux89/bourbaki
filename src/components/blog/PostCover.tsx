"use client";

import { useEffect, useRef } from "react";
import { hashString, paintCover } from "@/lib/dither";
import { prefersReducedMotion } from "@/components/fx/motion";

/**
 * Generative cover for a post: a dithered noise field seeded by the slug, so
 * every post has its own, stable picture. It drifts while hovered.
 */
export default function PostCover({
  slug,
  className = "",
  cell = 4,
}: {
  slug: string;
  className?: string;
  cell?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const seed = hashString(slug);
    let time = 0;

    const paint = () => {
      const rect = canvas.getBoundingClientRect();
      const image = paintCover(ctx, rect.width, rect.height, seed, time, cell);
      canvas.width = image.width;
      canvas.height = image.height;
      ctx.putImageData(image, 0, 0);
    };
    paint();

    const observer = new ResizeObserver(paint);
    observer.observe(canvas);

    // Animate only while the pointer is over the card that holds the cover.
    const host = canvas.closest("[data-cover-host]") ?? canvas;
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      if (now - last > 50) {
        time += 0.06;
        paint();
        last = now;
      }
      frame = requestAnimationFrame(tick);
    };
    const onEnter = () => {
      if (!frame && !prefersReducedMotion())
        frame = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    host.addEventListener("pointerenter", onEnter);
    host.addEventListener("pointerleave", onLeave);

    return () => {
      onLeave();
      observer.disconnect();
      host.removeEventListener("pointerenter", onEnter);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [slug, cell]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`block w-full h-full [image-rendering:pixelated] ${className}`}
    />
  );
}
