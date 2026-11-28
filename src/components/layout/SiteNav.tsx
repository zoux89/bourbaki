"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { navItems } from "@/lib/site";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Primary navigation: inline links from `md` up, a menu button below that. */
export default function SiteNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <>
      <nav
        aria-label="Primary"
        className="hidden md:flex items-center gap-1 absolute left-1/2 -translate-x-1/2"
      >
        {navItems.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={` px-3 py-1.5 text-sm font-semibold border-2 transition-colors ${
                active
                  ? "bg-foreground text-background border-border"
                  : "border-transparent text-foreground hover:border-border hover:bg-card"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div ref={containerRef} className="md:hidden">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          className="press w-9 h-9 shrink-0 border-2 border-border bg-card text-foreground shadow-nb-sm flex items-center justify-center hover:bg-primary hover:text-white"
        >
          {open ? (
            <X className="w-5 h-5" aria-hidden />
          ) : (
            <Menu className="w-5 h-5" aria-hidden />
          )}
        </button>
        {open && (
          <nav
            id="mobile-nav"
            aria-label="Primary"
            className="absolute right-4 top-full z-50 mt-2 w-56 rounded-2xl bg-card border-2 border-border shadow-nb-lg p-1.5"
          >
            <ul>
              {navItems.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`block px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-primary hover:text-white ${
                        active
                          ? "bg-foreground text-background"
                          : "text-foreground"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </div>
    </>
  );
}
