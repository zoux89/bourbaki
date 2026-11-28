"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "./motion";

interface Automaton1DProps {
  /** Wolfram rule number, 0-255. */
  rule?: number;
  /** Cell size in CSS pixels. */
  cell?: number;
  /** Milliseconds between generations. */
  interval?: number;
  className?: string;
}

/**
 * An elementary cellular automaton drawn as a texture: each row is the next
 * generation, and the picture scrolls upwards as new rows arrive. Cells are
 * painted in the canvas's CSS `color`.
 */
export default function Automaton1D({
  rule = 30,
  cell = 5,
  interval = 110,
  className = "",
}: Automaton1DProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let cols = 0;
    let rows = 0;
    let grid: Uint8Array[] = [];

    const next = (row: Uint8Array) => {
      const out = new Uint8Array(cols);
      for (let i = 0; i < cols; i++) {
        const left = row[(i - 1 + cols) % cols];
        const right = row[(i + 1) % cols];
        out[i] = (rule >> ((left << 2) | (row[i] << 1) | right)) & 1;
      }
      return out;
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = getComputedStyle(canvas).color;
      grid.forEach((row, y) => {
        for (let x = 0; x < cols; x++) {
          if (row[x]) ctx.fillRect(x * cell, y * cell, cell - 1, cell - 1);
        }
      });
    };

    // Start from a single live cell and run until the screen is full, so the
    // first frame already shows the familiar triangle pattern.
    const reset = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.round(rect.width * ratio);
      canvas.height = Math.round(rect.height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      cols = Math.max(1, Math.ceil(rect.width / cell));
      rows = Math.max(1, Math.ceil(rect.height / cell));
      let row = new Uint8Array(cols);
      row[Math.floor(cols * 0.72)] = 1;
      grid = [];
      for (let y = 0; y < rows; y++) {
        grid.push(row);
        row = next(row);
      }
      draw();
    };
    reset();

    const resizeObserver = new ResizeObserver(reset);
    resizeObserver.observe(canvas);
    if (prefersReducedMotion()) return () => resizeObserver.disconnect();

    let visible = true;
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    intersection.observe(canvas);

    const timer = setInterval(() => {
      if (!visible || document.hidden || grid.length === 0) return;
      grid.push(next(grid[grid.length - 1]));
      grid.shift();
      draw();
    }, interval);

    return () => {
      clearInterval(timer);
      resizeObserver.disconnect();
      intersection.disconnect();
    };
  }, [rule, cell, interval]);

  return <canvas ref={ref} aria-hidden className={className} />;
}
