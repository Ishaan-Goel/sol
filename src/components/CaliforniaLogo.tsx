"use client";

import Image from "next/image";

// CalSpots California state silhouette logo
// Used in both the landing page and visualize page headers

interface CaliforniaLogoProps {
  size?: number;
  className?: string;
}

export function CaliforniaLogo({ size = 36, className = "" }: CaliforniaLogoProps) {
  return (
    <Image
      src="/gradientorangecalifornia.png"
      alt="California state silhouette"
      width={size}
      height={Math.round(size * 1.55)}
      className={className}
    />
  );
}

// Compact inline wordmark — "CalSpots" with gradient text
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
      CalSpots
    </span>
  );
}
