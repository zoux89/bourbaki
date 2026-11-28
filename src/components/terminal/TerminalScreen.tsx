"use client";

import { useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Terminal } from "lucide-react";
import type { TerminalData } from "./engine";
import { useTerminal } from "./useTerminal";

const ASCII_ART = `
    __                     __          __   _
   / /_  ____  __  _______/ /_  ____ _/ /__(_)
  / __ \\/ __ \\/ / / / ___/ __ \\/ __ \`/ //_/ /
 / /_/ / /_/ / /_/ / /  / /_/ / /_/ / ,< / /
/_.___/\\____/\\__,_/_/  /_.___/\\__,_/_/|_/_/

  Welcome to my terminal. Type 'help' to get started.
`;

const INTRO = [ASCII_ART];

/** The full-page terminal at /terminal. Always dark, whatever the site theme. */
export default function TerminalScreen({ data }: { data: TerminalData }) {
  const {
    lines,
    prompt,
    input,
    setInput,
    onKeyDown,
    inputRef,
    scrollRef,
    focusInput,
  } = useTerminal({ data, compact: false, intro: INTRO });

  // Focus the prompt on arrival, but not on touch devices where that would
  // pop the on-screen keyboard over the welcome text.
  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
  }, [inputRef]);

  return (
    <div className="h-dvh bg-terminal flex flex-col">
      <header className="border-b border-white bg-[#1a1a1a] px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            aria-label="Back to the main site"
            className="w-8 h-8 border border-white flex items-center justify-center hover:bg-primary transition-colors text-white"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden />
          </Link>
          <h1 className="flex items-center gap-2 text-white font-mono font-semibold">
            <Terminal className="w-5 h-5 text-terminal-text" aria-hidden />
            {data.site.handle}@web:~
          </h1>
        </div>
        <div className="flex items-center gap-2" aria-hidden>
          <div className="w-3 h-3 border border-white" />
          <div className="w-3 h-3 border border-white" />
          <div className="w-3 h-3 bg-white border border-white" />
        </div>
      </header>

      <main
        id="main"
        ref={scrollRef}
        onClick={focusInput}
        className="flex-1 min-h-0 p-4 md:p-6 font-mono text-sm md:text-base overflow-auto cursor-text"
      >
        <div role="log" aria-live="polite" aria-label="Terminal output">
          {lines.map((line, index) => (
            <div
              key={index}
              className="text-terminal-text whitespace-pre-wrap leading-relaxed"
            >
              {line}
            </div>
          ))}
        </div>
        <div className="flex items-center text-terminal-text">
          <span className="text-terminal-prompt font-semibold">{prompt}</span>
          <span className="mx-2 text-white">$</span>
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
            className="w-2.5 h-5 bg-terminal-text animate-blink"
            aria-hidden
          />
        </div>
      </main>

      <footer className="border-t border-white/20 px-4 py-2 text-center shrink-0">
        <span className="text-white/70 text-xs font-mono">
          Type &apos;help&apos; for commands · &apos;exit&apos; to return · ↑↓
          for history · Tab for autocomplete
        </span>
      </footer>
    </div>
  );
}
