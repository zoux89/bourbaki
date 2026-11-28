"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** Heading content; rendered as the dialog's accessible name. */
  title: ReactNode;
  /** Optional line under the title. */
  subtitle?: ReactNode;
  /** Optional element shown to the left of the title, e.g. an icon tile. */
  leading?: ReactNode;
  children: ReactNode;
}

/**
 * Modal built on the native <dialog>: the browser handles the focus trap,
 * Escape, the inert background and returning focus to the opener.
 */
export default function Modal({
  open,
  onClose,
  title,
  subtitle,
  leading,
  children,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="w-[calc(100%-2rem)] max-w-lg bg-card text-foreground border-2 border-border rounded-2xl shadow-nb-xl p-0 backdrop:bg-black/50 open:animate-slide-in"
    >
      {open && (
        <div className="p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div className="flex items-center gap-3 min-w-0">
              {leading}
              <div className="min-w-0">
                <h2 id={titleId} className="text-xl font-bold text-foreground">
                  {title}
                </h2>
                {subtitle && (
                  <div className="mt-1 text-sm text-muted">{subtitle}</div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-8 h-8 shrink-0 flex items-center justify-center border-2 border-border rounded-2xl text-foreground hover:bg-primary hover:text-white transition-colors"
            >
              <X className="w-4 h-4" aria-hidden />
            </button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  );
}
