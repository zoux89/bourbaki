# bourbaki.blog

Personal site: writing on theoretical computer science and logic, a reading
list, projects pulled from GitHub, and a terminal you can browse it all from.

Built with Next.js 16 (App Router), React 19, Tailwind CSS v4 and KaTeX.
Pages are rendered on the server; the interactive parts (terminal, command
palette, filters, dialogs, the automata toy) are small client components.

## Getting started

```bash
npm install
cp .env.example .env.local   # optional, see below
npm run dev                  # http://localhost:3000
```

Node 20.9 or newer is required (`.nvmrc` pins the version used for
development).

| Script              | What it does                              |
| ------------------- | ----------------------------------------- |
| `npm run dev`       | Development server                        |
| `npm run build`     | Production build                          |
| `npm run start`     | Serve the production build                |
| `npm run lint`      | ESLint                                    |
| `npm run typecheck` | Generate route types, then `tsc --noEmit` |
| `npm run format`    | Format everything with Prettier           |
| `npm run check`     | Lint, typecheck and formatting check      |

CI (`.github/workflows/ci.yml`) runs lint, typecheck, the formatting check and
a build on every push and pull request.

## Configuration

Everything is optional; the site builds and runs with no environment
variables at all. `.env.example` documents each one.

| Variable                       | Purpose                                                             |
| ------------------------------ | ------------------------------------------------------------------- |
| `GITHUB_TOKEN`                 | Lets the site read your pinned repositories (GitHub's GraphQL API). |
| `GITHUB_USERNAME`              | Account to read. Defaults to `site.github` in `src/lib/site.ts`.    |
| `NEXT_PUBLIC_SITE_URL`         | Canonical origin for metadata, sitemap and feed.                    |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Turns analytics on (see below).                                     |
| `NEXT_PUBLIC_UMAMI_DOMAINS`    | Hostnames to count. Defaults to the site URL's hostname.            |
| `UMAMI_SCRIPT_URL`             | Tracker script location, for a self-hosted Umami.                   |
| `UMAMI_COLLECT_URL`            | Collection endpoint, for a self-hosted Umami.                       |

GitHub data is fetched on the server and cached for an hour. Without a token,
or if GitHub rejects it, the site shows your most-starred public repositories
instead of your pins; if GitHub cannot be reached at all, the projects views
show an empty state.

Site name, author, contact details and navigation live in `src/lib/site.ts`.

## Project layout

```
src/
  app/                  Routes, metadata files (sitemap, robots, feed, OG images)
    blog/[slug]/        One route for every post
  components/
    layout/             Header, footer, navigation, command palette, analytics
    home/               The cards on the home page
    blog/               Post layout, math, diagrams, table of contents
    terminal/           Shell engine and its two UIs
    projects/ readings/ Listing pages' interactive parts
    ui/                 Shared primitives (Modal)
  content/
    posts/              Post registry (index.ts) and post bodies
    readings.ts         Reading list
    books.ts            "Currently reading" shelf
  lib/                  Site config, GitHub client, analytics, metadata helpers
```

Styling uses Tailwind tokens defined in `src/app/globals.css`: `bg-card`,
`text-muted`, `text-link`, `border-border`, `shadow-nb` and friends map to CSS
variables that switch with the theme.

## Writing a post

1. Create `src/content/posts/<slug>.tsx` exporting the body as its default
   component. Use `InlineMath` / `BlockMath` from `@/components/blog/Math` for
   TeX and the blocks in `@/components/blog/blocks` (`SectionHeading`,
   `Statement`, `Proof`, `Figure`, ...). Give each `SectionHeading` an `id`;
   the table of contents is built from them.
2. Register the import in `src/content/posts/bodies.ts`.
3. Add its metadata to the top of the list in `src/content/posts/index.ts`.

The blog index, home page card, terminal, sitemap, RSS feed, link-preview
image and page metadata all read from that registry, so there is nothing else
to update. Math is rendered to HTML at build time; posts ship no math
JavaScript.

The reading list and bookshelf work the same way: edit
`src/content/readings.ts` or `src/content/books.ts`.

## Analytics (Umami)

Analytics is off until `NEXT_PUBLIC_UMAMI_WEBSITE_ID` is set.

1. Create a website in [Umami Cloud](https://cloud.umami.is) (or your own
   Umami) and copy its Website ID.
2. Set `NEXT_PUBLIC_UMAMI_WEBSITE_ID` in your host's environment and redeploy.
   It is read at build time.
3. Self-hosting? Also set `UMAMI_SCRIPT_URL` and `UMAMI_COLLECT_URL`.

How it is wired:

- The tracker is served from this site's own `/stats/script.js` and reports to
  `/stats/api/send`; `next.config.ts` rewrites both to Umami. Visitors'
  browsers only ever talk to this domain.
- It is cookieless, honours Do Not Track, and only counts the production
  hostname, so local and preview builds stay out of the numbers.
- Page views are automatic, including client-side navigation.
- Custom events are typed in `src/lib/analytics.ts`: outbound and contact
  clicks, theme toggle, command palette use, terminal commands (the command
  name only, never what was typed after it), project / reading / book opens,
  blog tag filters, post scroll depth (25/50/75/100%), table-of-contents
  clicks, RSS clicks and 404 paths. Use `track()` in client code and
  `trackAttrs()` on server-rendered buttons and new-tab links.

To keep your own visits out of the stats, run this once in the browser
console on the live site:

```js
localStorage.setItem("umami.disabled", 1);
```

## Deployment

Any host that runs Next.js works (the site uses server rendering, incremental
revalidation, image optimisation and rewrites, so a static export is not
enough). Set the environment variables above in the host's settings.

## Credits

Link-preview images use [Lexend](https://github.com/googlefonts/lexend),
licensed under the SIL Open Font License (`src/assets/fonts/`).
