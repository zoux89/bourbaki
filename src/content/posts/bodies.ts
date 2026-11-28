import type { ComponentType } from "react";

/**
 * Post bodies, loaded on demand by `app/blog/[slug]/page.tsx`. Kept apart from
 * the metadata in `index.ts` so that importing the registry never pulls a
 * post's content (or KaTeX) into a bundle.
 */
export const postBodies: Record<
  string,
  () => Promise<{ default: ComponentType }>
> = {
  "minimal-dominating-sets-chordal-graphs-part-1": () =>
    import("./minimal-dominating-sets-chordal-graphs-part-1"),
  "distributional-parameters-junta-learning": () =>
    import("./distributional-parameters-junta-learning"),
  "ternary-logic": () => import("./ternary-logic"),
  "category-theory": () => import("./category-theory"),
  "dnf-learning-chebyshev": () => import("./dnf-learning-chebyshev"),
};
