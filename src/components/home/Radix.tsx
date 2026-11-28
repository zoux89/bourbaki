"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";

/** Balanced ternary digits (most significant first) using −, 0 and +. */
function balancedTernary(n: number): string {
  if (n === 0) return "0";
  const digits: string[] = [];
  let value = n;
  while (value !== 0) {
    let r = value % 3;
    value = Math.floor(value / 3);
    if (r === 2) {
      r = -1;
      value += 1;
    }
    digits.push(r === 1 ? "+" : r === -1 ? "−" : "0");
  }
  return digits.reverse().join("");
}

/** One number written in a few bases; ties in with the ternary-logic post. */
export default function Radix() {
  const [n, setN] = useState(42);
  const rows = [
    { label: "Binary", value: n.toString(2) },
    { label: "Ternary", value: n.toString(3) },
    { label: "Balanced", value: balancedTernary(n) },
    { label: "Hex", value: n.toString(16).toUpperCase() },
  ];

  const step = (delta: number) =>
    setN((value) => Math.min(999, Math.max(0, value + delta)));

  return (
    <div className="w-full">
      <div className="flex items-stretch gap-3">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Decrease"
          className="press w-11 h-11 shrink-0 bg-card border-2 border-border shadow-nb-sm flex items-center justify-center hover:bg-primary hover:text-white"
        >
          <Minus className="w-4 h-4" aria-hidden />
        </button>
        <output
          aria-live="polite"
          className="flex-1 h-11 flex items-center justify-center bg-primary text-white border-2 border-border shadow-nb-sm font-mono text-2xl font-bold tabular-nums"
        >
          {n}
        </output>
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Increase"
          className="press w-11 h-11 shrink-0 bg-card border-2 border-border shadow-nb-sm flex items-center justify-center hover:bg-primary hover:text-white"
        >
          <Plus className="w-4 h-4" aria-hidden />
        </button>
      </div>
      <dl className="mt-4 border-2 border-border divide-y-2 divide-border text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex items-stretch">
            <dt className="w-24 shrink-0 border-r-2 border-border bg-surface px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-wide">
              {row.label}
            </dt>
            <dd className="flex-1 min-w-0 truncate px-3 py-2 text-right font-mono font-semibold tabular-nums">
              {row.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
