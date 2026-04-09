"use client";

interface CaliforniaLogoProps {
  size?: number;
  className?: string;
}

// Pixelated 3D orange/yellow/red ball logo
export function CaliforniaLogo({ size = 36, className = "" }: CaliforniaLogoProps) {
  const GRID = 10;
  const CELL = 10;
  const CX = 4.5;
  const CY = 4.5;
  const R = 4.8;
  const R2 = R * R;
  const INV_SQRT6 = 1 / Math.sqrt(6);

  const colorFor = (b: number) => {
    if (b > 0.85) return '#FFF9C4';
    if (b > 0.65) return '#FFD700';
    if (b > 0.42) return '#FF8C00';
    if (b > 0.18) return '#E65100';
    return '#8B1A00';
  };

  const rects = [];
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      const dx = c - CX;
      const dy = r - CY;
      if (dx * dx + dy * dy >= R2) continue;

      const nx = dx / R;
      const ny = dy / R;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      const brightness = Math.max(0, (-nx - ny) * INV_SQRT6 + 2 * nz * INV_SQRT6);

      rects.push(
        <rect
          key={`${r}-${c}`}
          x={c * CELL}
          y={r * CELL}
          width={CELL}
          height={CELL}
          fill={colorFor(brightness)}
        />
      );
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      style={{ imageRendering: 'pixelated' as const }}
    >
      {rects}
    </svg>
  );
}

// Compact inline wordmark — "Sol" with gradient text
export function CalSpotsWordmark({ size = "2xl" }: { size?: string }) {
  return (
    <span
      style={{
        background: "linear-gradient(90deg, #FFD700 0%, #FF8C00 55%, #FF4500 100%)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        backgroundClip: "text",
        fontWeight: 800,
        letterSpacing: "-0.03em",
      }}
    >
      Sol
    </span>
  );
}
