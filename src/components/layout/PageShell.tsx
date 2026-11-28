import type { ReactNode } from "react";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";

interface PageShellProps {
  title: string;
  subtitle?: ReactNode;
  /** Tailwind max-width class shared by header, content and footer. */
  width?: string;
  children: ReactNode;
}

/** Frame for the listing pages: site header, page title, content, footer. */
export default function PageShell({
  title,
  subtitle,
  width = "max-w-6xl",
  children,
}: PageShellProps) {
  return (
    <div className="min-h-dvh flex flex-col">
      <SiteHeader />
      <main id="main" className={`${width} w-full mx-auto px-4 md:px-6 flex-1`}>
        <div className="pt-14 pb-10 md:pt-20 md:pb-14 animate-slide-in">
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight leading-none text-foreground">
            {title}
          </h1>
          {subtitle && <p className="mt-4 text-lg text-muted">{subtitle}</p>}
        </div>
        {children}
      </main>
      <SiteFooter width={width} className="mt-16 px-4 md:px-6" />
    </div>
  );
}
