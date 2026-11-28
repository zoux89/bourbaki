/**
 * Post registry: the single source of truth for post metadata.
 *
 * To add a post, write its body in `src/content/posts/<slug>.tsx`, register
 * the import in `bodies.ts`, and add an entry here. Keep the list newest first.
 */
export interface PostMeta {
  slug: string;
  title: string;
  subtitle: string;
  /** One or two sentences; used on the blog index, in feeds and in link previews. */
  description: string;
  /** ISO date. Only the month and year are displayed. */
  date: string;
  readMinutes: number;
  tags: string[];
  kind: "Scribbling" | "Research Note" | "Math Notebook";
  featured?: boolean;
}

export const posts: PostMeta[] = [
  {
    slug: "minimal-dominating-sets-chordal-graphs-part-1",
    title: "Minimal Dominating Sets in Chordal Graphs, Part I",
    subtitle:
      "Domination, chordal graphs, branch and reduce, and measure and conquer",
    description:
      "Domination and private neighbors, bounds on the number of minimal dominating sets, simplicial vertices in chordal graphs, and branch and reduce with measure and conquer.",
    date: "2026-09-01",
    readMinutes: 25,
    tags: ["Graph Theory", "Exact Algorithms", "Combinatorics"],
    kind: "Scribbling",
    featured: true,
  },
  {
    slug: "distributional-parameters-junta-learning",
    title: "Distributional Parameters in Proper Junta Learning",
    subtitle:
      "Tight ETH Bounds and the Limits of Support-Based Parameterizations",
    description:
      "Tight ETH bounds, fixed-parameter tractability from support geometry, and the limits of support-based distributional parameters.",
    date: "2026-08-01",
    readMinutes: 30,
    tags: ["Learning Theory", "Parameterized Complexity", "PAC Learning"],
    kind: "Research Note",
  },
  {
    slug: "ternary-logic",
    title: "Universality in Ternary Logic",
    subtitle: "Optimal Radix Economy and the Enumeration of Universal Gates",
    description:
      "Optimal radix economy and the enumeration of universal gates in 3-valued logic systems.",
    date: "2025-12-01",
    readMinutes: 12,
    tags: ["Logic", "Computer Science"],
    kind: "Scribbling",
  },
  {
    slug: "category-theory",
    title: "Notes on Category Theory",
    subtitle: "A Formal Summary of Core Concepts",
    description:
      "A formal summary of categories, functors, natural transformations, and related concepts.",
    date: "2025-09-01",
    readMinutes: 6,
    tags: ["Category Theory", "Abstract Algebra", "Math"],
    kind: "Math Notebook",
  },
  {
    slug: "dnf-learning-chebyshev",
    title: "Polynomial Approximation of DNF Formulae",
    subtitle: "Investigating Low-Degree Approximations of Boolean Functions",
    description:
      "Investigating low-degree approximations of boolean functions using Chebyshev polynomials and learning theory.",
    date: "2024-12-01",
    readMinutes: 10,
    tags: ["Learning Theory", "Approximation", "Math"],
    kind: "Scribbling",
  },
];

export function getPost(slug: string): PostMeta | undefined {
  return posts.find((post) => post.slug === slug);
}

/** Neighbours in publication order: `newer` is the post published after this one. */
export function getAdjacentPosts(slug: string): {
  newer?: PostMeta;
  older?: PostMeta;
} {
  const index = posts.findIndex((post) => post.slug === slug);
  if (index === -1) return {};
  return { newer: posts[index - 1], older: posts[index + 1] };
}
