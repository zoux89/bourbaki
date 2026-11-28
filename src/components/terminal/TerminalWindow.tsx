"use client";

import Link from "next/link";
import { Maximize2 } from "lucide-react";
import type { TerminalData } from "./engine";
import { useTerminal } from "./useTerminal";

const INTRO = [
  "Welcome to bourbaki's shell",
  "Type 'help' for available commands",
  "",
];

/** The small terminal card on the home page. */
export default function TerminalWindow({ data }: { data: TerminalData }) {
  const {
    lines,
    prompt,
    input,
    setInput,
    onKeyDown,
    inputRef,
    scrollRef,
    focusInput,
  } = useTerminal({ data, compact: true, intro: INTRO });

  return (
    <div className="w-full h-72 overflow-hidden bg-terminal border-3 border-border shadow-nb flex flex-col transition-transform duration-300 group-hover:-translate-y-1">
      <div className="relative h-9 bg-white/[0.06] border-b border-white/10 flex items-center px-3 shrink-0">
        <span className="flex gap-1.5" aria-hidden>
          <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
        </span>
        <h2 className="absolute inset-x-0 text-center text-xs text-white/60 font-mono pointer-events-none">
          bourbaki — sh
        </h2>
        <Link
          href="/terminal"
          aria-label="Open the full-screen terminal"
          title="Full screen"
          className="ml-auto w-6 h-6 rounded-md flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 transition-colors"
        >
          <Maximize2 className="w-3.5 h-3.5" aria-hidden />
        </Link>
      </div>

      <div
        ref={scrollRef}
        onClick={focusInput}
        className="flex-1 min-h-0 p-4 font-mono text-[13px] leading-relaxed overflow-auto cursor-text no-scrollbar"
      >
        <div role="log" aria-live="polite" aria-label="Terminal output">
          {lines.map((line, index) => (
            <div key={index} className="text-terminal-text whitespace-pre-wrap">
              {line}
            </div>
          ))}
        </div>
        <div className="flex items-center text-terminal-text">
          <span className="text-terminal-prompt">{prompt}</span>
          <span className="mx-1">$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={onKeyDown}
            aria-label="Terminal command"
            className="flex-1 min-w-0 bg-transparent outline-none text-terminal-text caret-terminal-text"
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
          />
          <span
            className="w-2 h-4 bg-terminal-text animate-blink"
            aria-hidden
          />
        </div>
      </div>
    </div>
  );
}
