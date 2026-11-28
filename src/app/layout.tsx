import type { Metadata, Viewport } from "next";
import { Lexend, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Analytics from "@/components/layout/Analytics";
import CommandPalette, {
  type PaletteItem,
} from "@/components/layout/CommandPalette";
import KonamiCode from "@/components/layout/KonamiCode";
import ScrollbarHandler from "@/components/layout/ScrollbarHandler";
import { posts } from "@/content/posts";
import { pageMetadata } from "@/lib/metadata";
import { feedPath, githubProfileUrl, navItems, site } from "@/lib/site";

// Variable fonts: one file per family covers every weight in use.
const lexend = Lexend({
  variable: "--font-lexend",
  subsets: ["latin"],
  display: "swap",
});
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s · ${site.name}` },
  applicationName: site.name,
  authors: [{ name: site.author, url: site.url }],
  creator: site.author,
  ...pageMetadata({ description: site.description, path: "/" }),
};

export const viewport: Viewport = {
  colorScheme: "dark light",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f5" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

const paletteItems: PaletteItem[] = [
  { id: "page:/", label: "Home", group: "Page", href: "/" },
  ...navItems.map((item) => ({
    id: `page:${item.href}`,
    label: item.label,
    group: "Page",
    href: item.href,
  })),
  ...posts.map((post) => ({
    id: `post:${post.slug}`,
    label: post.title,
    group: "Post",
    keywords: post.tags.join(" "),
    href: `/blog/${post.slug}`,
  })),
  {
    id: "page:/play",
    label: "Arcade",
    group: "Page",
    keywords: "play games graph subway nyc secret",
    href: "/play",
  },
  {
    id: "action:theme",
    label: "Toggle dark / light theme",
    group: "Action",
    keywords: "appearance mode",
    action: "toggle-theme",
  },
  {
    id: "action:copy-link",
    label: "Copy link to this page",
    group: "Action",
    keywords: "share url",
    action: "copy-link",
  },
  {
    id: "link:github",
    label: "GitHub profile",
    group: "Link",
    href: githubProfileUrl,
  },
  {
    id: "link:email",
    label: `Email ${site.email}`,
    group: "Link",
    keywords: "contact mail",
    href: `mailto:${site.email}`,
  },
  {
    id: "link:rss",
    label: "RSS feed",
    group: "Link",
    keywords: "subscribe atom",
    href: `${site.url}${feedPath}`,
  },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        {/* Apply the saved theme before first paint so pages do not flash dark. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");if(t!=="dark"&&t!=="light"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.setAttribute("data-theme",t)}catch(e){}})();`,
          }}
        />
      </head>
      <body
        className={`${lexend.variable} ${jetbrainsMono.variable} font-sans antialiased`}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:bg-primary focus:text-white focus:border focus:border-border focus:px-4 focus:py-2 focus:font-semibold"
        >
          Skip to content
        </a>
        <ScrollbarHandler />
        <KonamiCode />
        {children}
        <CommandPalette items={paletteItems} />
        <Analytics />
      </body>
    </html>
  );
}
