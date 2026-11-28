/** Site-wide constants. Everything that names the site, its author or its links lives here. */
export const site = {
  name: "bourbaki.blog",
  tagline: "CS, Logic, and Games",
  /** The tagline as separate words, for the chips in the home hero. */
  topics: ["CS", "Logic", "Games"],
  description: "Personal space - developer, reader, thinker",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://bourbaki.blog").replace(
    /\/$/,
    "",
  ),
  author: "Bourbaki",
  handle: "bourbaki",
  email: "hello@bourbaki.blog",
  github: "zoux89",
  locale: "en",
} as const;

export const githubProfileUrl = `https://github.com/${site.github}`;
export const feedPath = "/feed.xml";

export const navItems = [
  { href: "/projects", label: "Projects" },
  { href: "/blog", label: "Blog" },
  { href: "/readings", label: "Readings" },
  { href: "/terminal", label: "Terminal" },
] as const;

export function absoluteUrl(path = "/"): string {
  return `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}
