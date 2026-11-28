import Link from "next/link";
import { site } from "@/lib/site";
import SiteNav from "./SiteNav";
import ThemeToggle from "./ThemeToggle";
import { PaletteButton } from "./CommandPalette";

interface SiteHeaderProps {
  /** Tailwind max-width class for the bar's content, matching the page below it. */
  width?: string;
}

/** Sticky header shared by every page. */
export default function SiteHeader({ width = "max-w-7xl" }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 bg-background border-b-3 border-border">
      <div
        className={`relative ${width} mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-3`}
      >
        <Link
          href="/"
          className="group flex items-center gap-2.5 min-w-0"
          aria-label={`${site.name} home`}
        >
          <span className="w-8 h-8 shrink-0 bg-primary text-white border-2 border-border shadow-nb-sm flex items-center justify-center font-mono text-[13px] font-bold transition-transform group-hover:-rotate-6">
            {">_"}
          </span>
          <span className="text-foreground font-bold truncate">
            {site.name}
          </span>
        </Link>
        <SiteNav />
        <div className="flex items-center gap-2">
          <PaletteButton />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
