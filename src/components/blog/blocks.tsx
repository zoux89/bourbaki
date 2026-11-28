import type { ReactNode } from "react";

/** Building blocks shared by the post bodies in `src/content/posts`. */

/** Section title. The id is the anchor used by the table of contents. */
export function SectionHeading({
  id,
  plain = false,
  children,
}: {
  id: string;
  /** Omit the rule under the title (used for reference lists). */
  plain?: boolean;
  children: ReactNode;
}) {
  return (
    <h2
      id={id}
      className={`group scroll-anchor text-2xl md:text-[1.75rem] font-semibold tracking-tight text-foreground mt-14 mb-5 ${
        plain ? "" : ""
      }`}
    >
      <span data-toc-title>{children}</span>
      <a
        href={`#${id}`}
        aria-label="Link to this section"
        className="ml-2 font-mono text-lg text-muted opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 hover:text-link"
      >
        #
      </a>
    </h2>
  );
}

/** Numbered statement: lemma, theorem, proposition, corollary, example. */
export function Statement({
  label,
  name,
  children,
}: {
  label: string;
  name?: string;
  children: ReactNode;
}) {
  return (
    <div className="bg-card border-2 border-border px-5 py-4 mb-4">
      <p className="mb-2">
        <strong>{label}</strong>
        {name && <span className="text-muted"> ({name})</span>}
      </p>
      {children}
    </div>
  );
}

export function TheoremCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="bg-card border-2 border-border rounded-2xl shadow-nb mb-6 overflow-hidden">
      <strong className="block bg-surface border-b border-border px-5 py-2.5 text-sm font-semibold">
        {title}
      </strong>
      <div className="p-5">{children}</div>
    </div>
  );
}

export function DefinitionCard({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border-2 border-border px-5 py-4 mb-6">
      <p className="font-semibold mb-2">{title}</p>
      {children}
    </div>
  );
}

/** Proof block, placed directly after its statement. */
export function Proof({ children }: { children: ReactNode }) {
  return (
    <div className="border-l-2 border-border pl-4 py-1 mb-6">
      <p className="italic mb-2">Proof.</p>
      {children}
    </div>
  );
}

export function Remark({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border p-4 mb-6">
      <p className="mb-2">
        <strong>Remark</strong>
        {title && <span className="text-muted"> ({title})</span>}
      </p>
      {children}
    </div>
  );
}

export function Figure({
  children,
  caption,
}: {
  children: ReactNode;
  caption?: ReactNode;
}) {
  return (
    <figure className="bg-card border-2 border-border p-4 md:p-6 mb-6 overflow-x-auto">
      <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-10">
        {children}
      </div>
      {caption && (
        <figcaption className="mt-4 text-sm text-center text-muted">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/** Explanatory text placed beside a diagram inside a Figure. */
export function Side({ children }: { children: ReactNode }) {
  return <div className="text-sm leading-7 md:max-w-xs">{children}</div>;
}

export function DataTable({
  head,
  rows,
}: {
  head: ReactNode[];
  rows: ReactNode[][];
}) {
  return (
    <div className="overflow-x-auto mb-6 rounded-2xl border-2 border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-surface">
            {head.map((cell, i) => (
              <th
                key={i}
                scope="col"
                className="text-left px-3 py-2 font-semibold"
              >
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-border">
              {row.map((cell, j) => (
                <td key={j} className="px-3 py-2 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
