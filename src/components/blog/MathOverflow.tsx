"use client";

import { useEffect } from "react";

const BLOCKS = "p, li, td, th, dd, figcaption, div";

/** Width available to inline content inside a block. */
function contentWidth(block: Element): number {
  const style = getComputedStyle(block);
  return (
    block.clientWidth -
    parseFloat(style.paddingLeft) -
    parseFloat(style.paddingRight)
  );
}

/**
 * KaTeX can only break an inline formula at top-level operators, so a long
 * bracketed expression may be wider than a phone screen and stretch the whole
 * page. This finds such formulas and lets each scroll sideways by itself
 * (`.math-scroll` in globals.css). Formulas that fit are never touched.
 */
export default function MathOverflow({ targetId }: { targetId: string }) {
  useEffect(() => {
    const root = document.getElementById(targetId);
    if (!root) return;

    const update = () => {
      // Measure everything first, then write, to avoid repeated layout.
      const changes: Array<[holder: Element, tooWide: boolean]> = [];
      for (const formula of root.querySelectorAll(".katex")) {
        if (formula.closest(".katex-display")) continue;
        const holder = formula.parentElement;
        const block = holder?.closest(BLOCKS);
        if (!holder || !block) continue;
        const limit = contentWidth(block);
        const tooWide = Array.from(formula.querySelectorAll(".base")).some(
          (segment) => segment.getBoundingClientRect().width > limit,
        );
        if (tooWide !== holder.classList.contains("math-scroll"))
          changes.push([holder, tooWide]);
      }
      for (const [holder, tooWide] of changes)
        holder.classList.toggle("math-scroll", tooWide);
    };

    // Re-check when the column width changes (rotation, resize), not on height changes.
    let lastWidth = -1;
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width);
      if (width === lastWidth) return;
      lastWidth = width;
      update();
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, [targetId]);

  return null;
}
