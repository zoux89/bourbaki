"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics";

const MILESTONES = [25, 50, 75, 100] as const;

/**
 * Thin bar showing how far through the post the reader is. Also reports each
 * quarter reached, once per page view, so scroll depth shows up in analytics.
 */
export default function ReadingProgress({
  slug,
  targetId,
}: {
  slug: string;
  targetId: string;
}) {
  const [progress, setProgress] = useState(0);
  const reported = useRef(new Set<number>());

  useEffect(() => {
    reported.current = new Set();
    let frame = 0;

    const update = () => {
      frame = 0;
      const target = document.getElementById(targetId);
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      const value =
        scrollable <= 0
          ? rect.top <= 0
            ? 1
            : 0
          : Math.min(1, Math.max(0, -rect.top / scrollable));
      setProgress(value);

      for (const depth of MILESTONES) {
        if (value * 100 >= depth && !reported.current.has(depth)) {
          reported.current.add(depth);
          track("post-read-depth", { slug, depth });
        }
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [slug, targetId]);

  return (
    <div
      role="progressbar"
      aria-label="Reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      className="fixed inset-x-0 top-0 z-50 h-1.5 pointer-events-none"
    >
      <div
        className="h-full origin-left bg-primary"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}
