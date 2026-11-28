/** Shared checks for the decorative effects in this folder. */

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** True on devices with a mouse or trackpad (no hover effects on touch). */
export const hasFinePointer = () =>
  window.matchMedia("(hover: hover) and (pointer: fine)").matches;
