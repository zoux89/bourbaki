import { Github, Mail, Rss } from "lucide-react";
import { trackAttrs } from "@/lib/analytics";
import { feedPath, githubProfileUrl, site } from "@/lib/site";

const linkClass =
  "press group/link h-11 inline-flex items-center gap-2 bg-white text-[#0a0a0a] border-2 border-[#0a0a0a] shadow-[3px_3px_0_0_#0a0a0a] px-3 text-sm font-bold";

/** Contact strip: a shell prompt inviting a hello, and the ways to send one. */
export default function Connect() {
  return (
    <section
      aria-label="Contact"
      className="bg-primary text-white border-3 border-border shadow-nb px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="min-w-0">
        <p className="font-mono text-lg font-bold">
          <span className="text-white/70">~ $</span> say hello
          <span
            className="ml-1 inline-block w-2.5 h-5 translate-y-0.5 bg-white animate-blink"
            aria-hidden
          />
        </p>
        <p className="text-sm text-white/85">
          Always open to interesting conversations and collaborations.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <a
          href={`mailto:${site.email}`}
          className={linkClass}
          {...trackAttrs("contact-click", { method: "email" })}
        >
          <Mail className="w-4 h-4" aria-hidden />
          Email
        </a>
        <a
          href={githubProfileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
          {...trackAttrs("contact-click", { method: "github" })}
        >
          <Github className="w-4 h-4" aria-hidden />
          GitHub
        </a>
        <a
          href={feedPath}
          className={linkClass}
          {...trackAttrs("contact-click", { method: "rss" })}
        >
          <Rss className="w-4 h-4" aria-hidden />
          RSS
        </a>
      </div>
    </section>
  );
}
