"use client";

import { useEffect, useState } from "react";
import { track } from "@/lib/analytics";

interface Section {
  id: string;
  title: string;
}

/**
 * "On this page" list built from the post's section headings, with the
 * section currently being read highlighted. Reading the headings from the
 * page means a post never has to maintain a separate outline.
 */
/**
 * The text a reader sees. KaTeX also emits MathML and the TeX source for
 * screen readers, which `textContent` would repeat ("nnn-ary").
 */
function visibleText(element: Element): string {
  const copy = element.cloneNode(true) as Element;
  copy.querySelectorAll(".katex-mathml").forEach((node) => node.remove());
  return copy.textContent?.replace(/\s+/g, " ").trim() ?? "";
}

export default function TableOfContents({
  slug,
  targetId,
}: {
  slug: string;
  targetId: string;
}) {
  const [sections, setSections] = useState<Section[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const headings = Array.from(
      document.querySelectorAll<HTMLElement>(`#${targetId} h2[id]`),
    );
    if (headings.length === 0) return;

    // Read the outline on the next frame, once the server-rendered headings are laid out.
    const frame = requestAnimationFrame(() => {
      setSections(
        headings.map((heading) => ({
          id: heading.id,
          title:
            visibleText(heading.querySelector("[data-toc-title]") ?? heading) ||
            heading.id,
        })),
      );
    });
    // A heading becomes current once it crosses the upper part of the viewport.
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length > 0) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-96px 0px -65% 0px" },
    );
    headings.forEach((heading) => observer.observe(heading));
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [targetId]);

  if (sections.length < 2) return null;

  return (
    <nav
      aria-label="On this page"
      className="sticky top-24 max-h-[calc(100dvh-8rem)] flex flex-col"
    >
      <p className="shrink-0 mb-3 text-xs font-medium text-foreground">
        On this page
      </p>
      <ul className="min-h-0 overflow-y-auto no-scrollbar border-l border-border">
        {sections.map((section) => {
          const active = section.id === activeId;
          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                aria-current={active ? "location" : undefined}
                onClick={() =>
                  track("toc-click", { slug, section: section.id })
                }
                className={`-ml-px block border-l py-1.5 pl-3 text-[13px] leading-snug transition-colors ${
                  active
                    ? "border-foreground text-foreground font-medium"
                    : "border-transparent text-muted hover:text-foreground"
                }`}
              >
                {section.title}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
