'use client';

import React from 'react';

// ── Layout constants ──────────────────────────────────────────────────────────

const CELL = 18;
const ROWS = 14;
const COLS = 14;
const GRID_W = COLS * CELL;   // 252
const GRID_H = ROWS * CELL;   // 252

const PAD_L = 8;
const PAD_T = 8;
const PAD_R = 8;
const PAD_B = 8;
const TITLE_H = 24;
const Y_AXIS_W = 50;   // space for lat labels
const X_AXIS_H = 60;   // space for rotated lon labels
const CB_GAP = 12;
const CB_W = 16;
const CB_TICK_W = 36;

const GRID_X = PAD_L + Y_AXIS_W;
const GRID_Y = PAD_T + TITLE_H;

const SVG_W = PAD_L + Y_AXIS_W + GRID_W + CB_GAP + CB_W + CB_TICK_W + PAD_R;
const SVG_H = PAD_T + TITLE_H + GRID_H + X_AXIS_H + PAD_B;

// ── Color helpers ─────────────────────────────────────────────────────────────

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }

type RGB = [number, number, number];
type ColorStop = [number, RGB];

function getColor(stops: ColorStop[], value: number): string {
  if (value <= stops[0][0]) { const c = stops[0][1]; return `rgb(${c[0]},${c[1]},${c[2]})`; }
  if (value >= stops[stops.length - 1][0]) { const c = stops[stops.length - 1][1]; return `rgb(${c[0]},${c[1]},${c[2]})`; }
  for (let i = 0; i < stops.length - 1; i++) {
    const [v0, c0] = stops[i];
    const [v1, c1] = stops[i + 1];
    if (value >= v0 && value <= v1) {
      const t = (value - v0) / (v1 - v0);
      return `rgb(${Math.round(lerp(c0[0], c1[0], t))},${Math.round(lerp(c0[1], c1[1], t))},${Math.round(lerp(c0[2], c1[2], t))})`;
    }
  }
  return '#fff';
}

// Matplotlib "Greens" colormap
const GREEN_STOPS: ColorStop[] = [
  [0.000, [247, 252, 245]],
  [0.001, [229, 245, 224]],
  [0.002, [199, 233, 192]],
  [0.003, [116, 196, 118]],
  [0.004, [65,  171, 93 ]],
  [0.005, [35,  139, 69 ]],
  [0.006, [0,   68,  27 ]],
];

// Matplotlib "OrRd" colormap
const RED_STOPS: ColorStop[] = [
  [0,   [255, 247, 236]],
  [50,  [254, 232, 200]],
  [100, [253, 187, 132]],
  [150, [252, 141, 89 ]],
  [200, [215, 48,  31 ]],
  [250, [153, 0,   13 ]],
  [300, [103, 0,   13 ]],
];

// ── Component ─────────────────────────────────────────────────────────────────

interface HeatmapChartProps {
  title: string;
  data: number[][];
  type: 'tree' | 'building';
}

export function HeatmapChart({ title, data, type }: HeatmapChartProps) {
  const stops = type === 'tree' ? GREEN_STOPS : RED_STOPS;
  const cbMin = stops[0][0];
  const cbMax = stops[stops.length - 1][0];
  const gradId = `hm-cb-${type}`;

  // Y-axis: lat 43.650 (top edge) → 43.636 (bottom edge), ticks every 2 cells
  const yTicks = Array.from({ length: 8 }, (_, i) => ({
    y: GRID_Y + i * 2 * CELL,
    label: (43.650 - i * 0.002).toFixed(3),
  }));

  // X-axis: lon -79.3950 (left) → -79.3775 (right), ticks every 2 cells
  const xTicks = Array.from({ length: 8 }, (_, i) => ({
    x: GRID_X + i * 2 * CELL,
    label: (-79.3950 + i * 0.0025).toFixed(4),
  }));

  // Colorbar ticks: 7 evenly spaced from min (bottom) to max (top)
  const cbTicks = Array.from({ length: 7 }, (_, i) => {
    const frac = i / 6;
    const val = cbMin + (cbMax - cbMin) * frac;
    return {
      y: GRID_Y + GRID_H - frac * GRID_H,
      label: type === 'tree' ? val.toFixed(3) : Math.round(val).toString(),
    };
  });

  return (
    <svg
      width={SVG_W}
      height={SVG_H}
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      style={{ display: 'block' }}
    >
      {/* White background */}
      <rect x={0} y={0} width={SVG_W} height={SVG_H} fill="white" rx={8} />

      {/* Title */}
      <text
        x={GRID_X + GRID_W / 2}
        y={PAD_T + 16}
        textAnchor="middle"
        fontSize="12"
        fontWeight="600"
        fontFamily="DejaVu Sans, Arial, sans-serif"
        fill="#222"
      >
        {title}
      </text>

      {/* Grid cells */}
      {data.flatMap((row, ri) =>
        row.map((val, ci) => (
          <rect
            key={`${ri}-${ci}`}
            x={GRID_X + ci * CELL}
            y={GRID_Y + ri * CELL}
            width={CELL}
            height={CELL}
            fill={getColor(stops, val)}
          />
        ))
      )}

      {/* Grid border */}
      <rect
        x={GRID_X} y={GRID_Y}
        width={GRID_W} height={GRID_H}
        fill="none" stroke="#888" strokeWidth={0.8}
      />

      {/* Y-axis ticks + labels */}
      {yTicks.map(({ y, label }) => (
        <g key={label}>
          <line x1={GRID_X - 4} y1={y} x2={GRID_X} y2={y} stroke="#666" strokeWidth={0.8} />
          <text
            x={GRID_X - 6}
            y={y}
            textAnchor="end"
            dominantBaseline="middle"
            fontSize="9"
            fontFamily="monospace"
            fill="#444"
          >
            {label}
          </text>
        </g>
      ))}

      {/* X-axis ticks + labels (rotated −45°) */}
      {xTicks.map(({ x, label }) => (
        <g key={label}>
          <line x1={x} y1={GRID_Y + GRID_H} x2={x} y2={GRID_Y + GRID_H + 4} stroke="#666" strokeWidth={0.8} />
          <text
            x={x - 2}
            y={GRID_Y + GRID_H + 7}
            textAnchor="end"
            fontSize="8"
            fontFamily="monospace"
            fill="#444"
            transform={`rotate(-45, ${x - 2}, ${GRID_Y + GRID_H + 7})`}
          >
            {label}
          </text>
        </g>
      ))}

      {/* Colorbar gradient definition */}
      <defs>
        <linearGradient id={gradId} x1="0" y1="1" x2="0" y2="0">
          {stops.map(([val, [r, g, b]], i) => (
            <stop
              key={i}
              offset={`${((val - cbMin) / (cbMax - cbMin)) * 100}%`}
              stopColor={`rgb(${r},${g},${b})`}
            />
          ))}
        </linearGradient>
      </defs>

      {/* Colorbar rect */}
      <rect
        x={GRID_X + GRID_W + CB_GAP}
        y={GRID_Y}
        width={CB_W}
        height={GRID_H}
        fill={`url(#${gradId})`}
        stroke="#888"
        strokeWidth={0.5}
      />

      {/* Colorbar tick labels */}
      {cbTicks.map(({ y, label }) => (
        <g key={label}>
          <line
            x1={GRID_X + GRID_W + CB_GAP + CB_W}
            y1={y}
            x2={GRID_X + GRID_W + CB_GAP + CB_W + 3}
            y2={y}
            stroke="#666" strokeWidth={0.8}
          />
          <text
            x={GRID_X + GRID_W + CB_GAP + CB_W + 5}
            y={y}
            dominantBaseline="middle"
            fontSize="9"
            fontFamily="monospace"
            fill="#444"
          >
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
}
