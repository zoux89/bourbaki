"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import { track } from "@/lib/analytics";
import { setTheme, toggleTheme } from "@/components/layout/ThemeToggle";
import { complete, formatPath, runCommand, type TerminalData } from "./engine";

interface UseTerminalOptions {
  data: TerminalData;
  /** Narrow output for the home page card. */
  compact: boolean;
  /** Lines printed before the first prompt. */
  intro: string[];
}

/** State and key handling for a terminal; the two terminal UIs differ only in markup. */
export function useTerminal({ data, compact, intro }: UseTerminalOptions) {
  const router = useRouter();
  const [lines, setLines] = useState<string[]>(intro);
  const [cwd, setCwd] = useState<string[]>([]);
  const [input, setInput] = useState("");
  const [submitted, setSubmitted] = useState<string[]>([]);
  const [recallIndex, setRecallIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Keep the prompt in view as output grows.
  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [lines]);

  const run = useCallback(
    (line: string) => {
      const result = runCommand(line, cwd, data, compact);
      if (line.trim()) {
        setSubmitted((previous) => [...previous, line]);
        track("terminal-command", {
          command: result.command,
          surface: compact ? "card" : "page",
        });
      }
      setRecallIndex(-1);

      if (result.clear) setLines([]);
      else
        setLines((previous) => [
          ...previous,
          `${formatPath(cwd)} $ ${line}`,
          ...result.output,
        ]);

      if (result.cwd) setCwd(result.cwd);
      if (result.theme === "toggle") toggleTheme();
      else if (result.theme) setTheme(result.theme);
      if (result.openUrl)
        window.open(result.openUrl, "_blank", "noopener,noreferrer");
      if (result.navigate) router.push(result.navigate);
    },
    [compact, cwd, data, router],
  );

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      run(input);
      setInput("");
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (submitted.length === 0) return;
      const next = Math.min(recallIndex + 1, submitted.length - 1);
      setRecallIndex(next);
      setInput(submitted[submitted.length - 1 - next]);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (recallIndex <= 0) {
        setRecallIndex(-1);
        setInput("");
      } else {
        setRecallIndex(recallIndex - 1);
        setInput(submitted[submitted.length - recallIndex]);
      }
    } else if (event.key === "Tab" && input.trim()) {
      // An empty prompt lets Tab move focus on, so the terminal is not a keyboard trap.
      event.preventDefault();
      setInput(complete(input, cwd, data, compact));
    } else if (event.key.toLowerCase() === "l" && event.ctrlKey) {
      event.preventDefault();
      setLines([]);
    }
  };

  return {
    lines,
    prompt: formatPath(cwd),
    input,
    setInput,
    onKeyDown,
    inputRef,
    scrollRef,
    focusInput: () => inputRef.current?.focus(),
  };
}
