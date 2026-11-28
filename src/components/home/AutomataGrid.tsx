"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { Pause, Play, Shuffle, Trash2 } from "lucide-react";

const TICK_MS = 150;

// Alive cells cycle through these for visual interest.
type Grid = boolean[][];

const emptyGrid = (rows: number, cols: number): Grid =>
  Array.from({ length: rows }, () => Array<boolean>(cols).fill(false));

/** One generation of Conway's Game of Life on a wrapping grid. */
function nextGeneration(grid: Grid): Grid {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  return grid.map((row, i) =>
    row.map((alive, j) => {
      let neighbours = 0;
      for (let di = -1; di <= 1; di++) {
        for (let dj = -1; dj <= 1; dj++) {
          if (
            (di !== 0 || dj !== 0) &&
            grid[(i + di + rows) % rows][(j + dj + cols) % cols]
          )
            neighbours++;
        }
      }
      return alive ? neighbours === 2 || neighbours === 3 : neighbours === 3;
    }),
  );
}

const controlClass =
  "press w-9 h-9 bg-card border-2 border-border text-foreground flex items-center justify-center hover:bg-primary hover:text-white transition-colors";

export default function AutomataGrid({
  rows = 12,
  cols = 14,
}: {
  rows?: number;
  cols?: number;
}) {
  const [grid, setGrid] = useState<Grid>(() => emptyGrid(rows, cols));
  const [isRunning, setIsRunning] = useState(false);
  const [generation, setGeneration] = useState(0);
  const [focused, setFocused] = useState<[number, number]>([0, 0]);
  const gridRef = useRef<HTMLDivElement>(null);

  // One interval per run; the cleanup guarantees it stops on pause and unmount.
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setGrid(nextGeneration);
      setGeneration((value) => value + 1);
    }, TICK_MS);
    return () => clearInterval(interval);
  }, [isRunning]);

  const toggleCell = (row: number, col: number) => {
    if (isRunning) return;
    setGrid((current) =>
      current.map((r, i) =>
        r.map((cell, j) => (i === row && j === col ? !cell : cell)),
      ),
    );
  };

  const reset = (next: Grid) => {
    setIsRunning(false);
    setGrid(next);
    setGeneration(0);
  };

  // Arrow keys move between cells, so the grid is a single tab stop instead of 168.
  const onGridKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, [number, number]> = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    const row = (focused[0] + move[0] + rows) % rows;
    const col = (focused[1] + move[1] + cols) % cols;
    setFocused([row, col]);
    gridRef.current
      ?.querySelector<HTMLButtonElement>(`[data-cell="${row}-${col}"]`)
      ?.focus();
  };

  const hasLiveCells = grid.some((row) => row.some(Boolean));
  const canPlay = hasLiveCells || isRunning;

  // Cells are 14px but shrink to fit the card: the wrapper is a size container
  // and the cell size is derived from its height and width.
  const gridStyle = {
    "--cell": `min(15px, calc((100cqh - ${(rows - 1) * 3}px) / ${rows}), calc((100cqw - ${(cols - 1) * 3}px) / ${cols}))`,
    gridTemplateColumns: `repeat(${cols}, var(--cell))`,
    gridAutoRows: "var(--cell)",
  } as CSSProperties;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3 text-xs">
        <span className="font-mono font-bold text-foreground">B3/S23</span>
        <span className="font-mono tabular-nums text-muted" aria-live="off">
          gen {generation}
        </span>
      </div>

      <div className="h-[208px] flex items-center justify-center [container-type:size]">
        <div
          ref={gridRef}
          role="group"
          aria-label="Game of Life grid. Use the arrow keys to move and Space to toggle a cell."
          onKeyDown={onGridKeyDown}
          className="grid gap-[3px]"
          style={gridStyle}
        >
          {grid.map((row, i) =>
            row.map((alive, j) => (
              <button
                key={`${i}-${j}`}
                type="button"
                data-cell={`${i}-${j}`}
                tabIndex={focused[0] === i && focused[1] === j ? 0 : -1}
                onFocus={() => setFocused([i, j])}
                onClick={() => toggleCell(i, j)}
                aria-disabled={isRunning}
                aria-pressed={alive}
                aria-label={`Row ${i + 1}, column ${j + 1}`}
                className={` transition-colors duration-150 ${
                  alive
                    ? "bg-strong"
                    : "bg-surface hover:bg-primary hover:text-white"
                } ${isRunning ? "cursor-default" : "cursor-pointer"}`}
              />
            )),
          )}
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 mt-4">
        <button
          type="button"
          onClick={() => setIsRunning((value) => !value)}
          disabled={!canPlay}
          aria-label={isRunning ? "Pause" : "Play"}
          title={isRunning ? "Pause" : "Play"}
          className={`h-9 px-4 flex items-center gap-1.5 text-sm font-medium transition-opacity ${
            canPlay ? "pill-strong" : "bg-surface text-muted cursor-not-allowed"
          }`}
        >
          {isRunning ? (
            <Pause className="w-3.5 h-3.5" aria-hidden />
          ) : (
            <Play className="w-3.5 h-3.5" aria-hidden />
          )}
          {isRunning ? "Pause" : "Play"}
        </button>
        <button
          type="button"
          onClick={() =>
            reset(
              Array.from({ length: rows }, () =>
                Array.from({ length: cols }, () => Math.random() > 0.7),
              ),
            )
          }
          aria-label="Randomize"
          title="Randomize"
          className={controlClass}
        >
          <Shuffle className="w-4 h-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => reset(emptyGrid(rows, cols))}
          aria-label="Clear"
          title="Clear"
          className={controlClass}
        >
          <Trash2 className="w-4 h-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}
