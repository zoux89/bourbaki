import type { ReactNode } from "react";

/**
 * A home-page card: ink outline, hard shadow, a bold title on top and the
 * widget filling the rest.
 */
export default function Tile({
  title,
  hint,
  icon,
  labelBelow = false,
  className = "",
  children,
}: {
  title: string;
  /** A short line under the title. */
  hint?: string;
  icon?: ReactNode;
  /** Put the name in a small strip under the content instead of on top. */
  labelBelow?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className={`group h-full bg-card border-3 border-border shadow-nb p-5 flex flex-col ${className}`}
    >
      {!labelBelow && (
        <header className="mb-4">
          <h3 className="flex items-center gap-2 text-lg font-bold text-foreground">
            {icon}
            {title}
          </h3>
          {hint && <p className="text-sm text-muted">{hint}</p>}
        </header>
      )}
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center">
        {children}
      </div>
      {labelBelow && (
        <p className="mt-5 border-t-2 border-border pt-3 font-mono text-xs font-bold uppercase tracking-wider">
          {title}
        </p>
      )}
    </section>
  );
}
