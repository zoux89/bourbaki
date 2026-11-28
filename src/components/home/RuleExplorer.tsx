"use client";

import { useState } from "react";
import Automaton1D from "@/components/fx/Automaton1D";

const PRESETS = [30, 90, 110, 184];
const TICKS = 48;

/** Pick any of the 256 elementary cellular automata and watch it grow. */
export default function RuleExplorer() {
  const [rule, setRule] = useState(30);
  const filled = Math.round((rule / 255) * TICKS);

  return (
    <div className="w-full">
      <div className="flex items-baseline justify-between mb-3">
        <span className="text-xs font-medium text-foreground">
          Elementary automaton
        </span>
        <span className="text-2xl font-semibold tabular-nums tracking-tight">
          <span className="text-xs font-medium text-muted mr-1">Rule</span>
          {rule}
        </span>
      </div>

      <div className="h-36 rounded-xl overflow-hidden bg-surface">
        <Automaton1D
          rule={rule}
          cell={4}
          interval={90}
          className="w-full h-full text-foreground"
        />
      </div>

      {/* A native range input sits over the ticks, so keyboard and screen
          readers get a real slider. */}
      <div className="relative mt-4 h-8 flex items-center">
        <div className="flex items-center justify-between w-full" aria-hidden>
          {Array.from({ length: TICKS }, (_, i) => (
            <span
              key={i}
              className={`w-[2px] rounded-full transition-all duration-150 ${
                i < filled ? "h-5 bg-strong" : "h-3.5 bg-border"
              }`}
            />
          ))}
        </div>
        <input
          type="range"
          min={0}
          max={255}
          value={rule}
          onChange={(event) => setRule(Number(event.target.value))}
          aria-label="Rule number"
          className="absolute inset-0 w-full opacity-0 cursor-ew-resize"
        />
      </div>

      <div className="flex gap-1.5 mt-3">
        {PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => setRule(preset)}
            aria-pressed={rule === preset}
            className={`h-7 px-3 text-xs ${rule === preset ? "pill-strong" : "pill-soft"}`}
          >
            {preset}
          </button>
        ))}
      </div>
    </div>
  );
}
