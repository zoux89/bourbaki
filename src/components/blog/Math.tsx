import katex from "katex";

/**
 * KaTeX rendered to static HTML on the server, so pages with math ship no
 * math runtime. The API mirrors the `react-katex` components these replaced.
 * The stylesheet is imported once by PostLayout.
 */

// Short expressions repeat a lot within a post ("n", "G", "k"); render each once.
const cache = new Map<string, string>();

function render(math: string, displayMode: boolean): string {
  const key = `${displayMode ? "D" : "I"}${math}`;
  let html = cache.get(key);
  if (html === undefined) {
    html = katex.renderToString(math, { displayMode, throwOnError: false });
    cache.set(key, html);
  }
  return html;
}

export function InlineMath({ math }: { math: string }) {
  return <span dangerouslySetInnerHTML={{ __html: render(math, false) }} />;
}

export function BlockMath({ math }: { math: string }) {
  return <div dangerouslySetInnerHTML={{ __html: render(math, true) }} />;
}
