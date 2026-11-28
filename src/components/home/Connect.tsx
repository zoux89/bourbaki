import { Github, Mail } from "lucide-react";
import { trackAttrs } from "@/lib/analytics";
import { githubProfileUrl, site } from "@/lib/site";

/** Contact widget. */
export default function Connect() {
  return (
    <div className="w-full text-center">
      <div className="flex justify-center -space-x-2" aria-hidden>
        <span className="w-11 h-11 rounded-full bg-primary text-white flex items-center justify-center ring-4 ring-card">
          <Mail className="w-5 h-5" />
        </span>
        <span className="w-11 h-11 rounded-full bg-strong text-strong-text flex items-center justify-center ring-4 ring-card">
          <Github className="w-5 h-5" />
        </span>
      </div>
      <p className="mt-3 font-semibold tracking-tight">Let&apos;s talk</p>
      <p className="mt-1 text-sm text-muted">
        Always open to interesting conversations and collaborations.
      </p>
      <div className="mt-4 grid gap-2">
        <a
          href={`mailto:${site.email}`}
          className="pill-strong h-10 inline-flex items-center justify-center text-sm"
          {...trackAttrs("contact-click", { method: "email" })}
        >
          Email me
        </a>
        <a
          href={githubProfileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="pill-soft h-10 inline-flex items-center justify-center text-sm"
          {...trackAttrs("contact-click", { method: "github" })}
        >
          GitHub
        </a>
      </div>
    </div>
  );
}
