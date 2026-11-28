import { feedPath, githubProfileUrl, site } from "@/lib/site";
import { trackAttrs } from "@/lib/analytics";

const linkClass = "text-muted hover:text-foreground transition-colors";

export default function SiteFooter({
  width = "max-w-6xl",
  className = "",
}: {
  width?: string;
  className?: string;
}) {
  return (
    <footer className={`${width} mx-auto w-full shrink-0 ${className}`}>
      <div className="border-t border-border py-6 flex flex-col md:flex-row items-center justify-between gap-3 text-sm">
        <p className="text-muted">
          © {new Date().getFullYear()}{" "}
          <span className="text-foreground font-medium">{site.name}</span> ·
          Built with curiosity
        </p>
        <nav aria-label="Elsewhere" className="flex items-center gap-5">
          <a
            href={feedPath}
            className={linkClass}
            {...trackAttrs("feed-click", { location: "footer" })}
          >
            RSS
          </a>
          <a
            href={githubProfileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
            {...trackAttrs("contact-click", { method: "github" })}
          >
            GitHub
          </a>
          <a
            href={`mailto:${site.email}`}
            className={linkClass}
            {...trackAttrs("contact-click", { method: "email" })}
          >
            Email
          </a>
        </nav>
      </div>
    </footer>
  );
}
