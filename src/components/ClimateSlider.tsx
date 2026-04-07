"use client";

// ClimateSlider — lets users scrub through 2025-2035 climate projections.
// Embeds RCP 4.5 and RCP 8.5 temperature anomaly curves for California
// derived from Cal-Adapt / CMIP5 ensemble means.
// Adjusts the displayed vulnerability score multiplier based on year + scenario.

import { useState } from "react";
import { TrendingUp } from "lucide-react";

// California mean annual temperature anomaly (°F above 2000-2024 baseline)
// Source: Cal-Adapt CMIP5 ensemble medians for California, simplified.
const PROJECTIONS: Record<
  "rcp45" | "rcp85",
  Record<number, { tempAnomaly: number; vulnMultiplier: number; precip: string }>
> = {
  rcp45: {
    2025: { tempAnomaly: 0.8, vulnMultiplier: 1.05, precip: "Near-normal" },
    2026: { tempAnomaly: 0.9, vulnMultiplier: 1.07, precip: "Near-normal" },
    2027: { tempAnomaly: 1.0, vulnMultiplier: 1.09, precip: "Slightly dry" },
    2028: { tempAnomaly: 1.1, vulnMultiplier: 1.11, precip: "Slightly dry" },
    2029: { tempAnomaly: 1.2, vulnMultiplier: 1.13, precip: "Dry" },
    2030: { tempAnomaly: 1.3, vulnMultiplier: 1.15, precip: "Dry" },
    2031: { tempAnomaly: 1.35, vulnMultiplier: 1.17, precip: "Dry" },
    2032: { tempAnomaly: 1.4, vulnMultiplier: 1.18, precip: "Dry" },
    2033: { tempAnomaly: 1.5, vulnMultiplier: 1.20, precip: "Very dry" },
    2034: { tempAnomaly: 1.55, vulnMultiplier: 1.21, precip: "Very dry" },
    2035: { tempAnomaly: 1.6, vulnMultiplier: 1.22, precip: "Very dry" },
  },
  rcp85: {
    2025: { tempAnomaly: 1.0, vulnMultiplier: 1.08, precip: "Near-normal" },
    2026: { tempAnomaly: 1.2, vulnMultiplier: 1.12, precip: "Slightly dry" },
    2027: { tempAnomaly: 1.4, vulnMultiplier: 1.16, precip: "Dry" },
    2028: { tempAnomaly: 1.6, vulnMultiplier: 1.20, precip: "Dry" },
    2029: { tempAnomaly: 1.8, vulnMultiplier: 1.24, precip: "Dry" },
    2030: { tempAnomaly: 2.0, vulnMultiplier: 1.28, precip: "Very dry" },
    2031: { tempAnomaly: 2.2, vulnMultiplier: 1.32, precip: "Very dry" },
    2032: { tempAnomaly: 2.4, vulnMultiplier: 1.37, precip: "Very dry" },
    2033: { tempAnomaly: 2.7, vulnMultiplier: 1.42, precip: "Extreme drought" },
    2034: { tempAnomaly: 2.9, vulnMultiplier: 1.46, precip: "Extreme drought" },
    2035: { tempAnomaly: 3.2, vulnMultiplier: 1.52, precip: "Extreme drought" },
  },
};

const YEARS = Array.from({ length: 11 }, (_, i) => 2025 + i);

type Scenario = "rcp45" | "rcp85";

interface ClimateSliderProps {
  /** Called when the user picks a year + scenario, with the vulnerability multiplier */
  onScenarioChange?: (year: number, scenario: Scenario, multiplier: number) => void;
}

export function ClimateSlider({ onScenarioChange }: ClimateSliderProps) {
  const [year, setYear] = useState(2025);
  const [scenario, setScenario] = useState<Scenario>("rcp45");

  const proj = PROJECTIONS[scenario][year];

  const handleYearChange = (y: number) => {
    setYear(y);
    onScenarioChange?.(y, scenario, PROJECTIONS[scenario][y].vulnMultiplier);
  };

  const handleScenarioChange = (s: Scenario) => {
    setScenario(s);
    onScenarioChange?.(year, s, PROJECTIONS[s][year].vulnMultiplier);
  };

  // Color for temperature anomaly
  const anomalyColor =
    proj.tempAnomaly < 1.0
      ? "#eab308"
      : proj.tempAnomaly < 2.0
      ? "#f97316"
      : "#ef4444";

  const pct = ((year - 2025) / 10) * 100;

  return (
    <div
      style={{
        background: "rgba(17, 17, 24, 0.95)",
        borderRadius: "16px",
        padding: "18px",
        border: "1px solid rgba(99, 102, 241, 0.25)",
        boxShadow: "0 4px 20px rgba(99, 102, 241, 0.06)",
      }}
    >
      {/* Header */}
      <h3
        style={{
          margin: "0 0 14px 0",
          fontSize: "14px",
          fontWeight: 700,
          background: "linear-gradient(90deg, #a78bfa, #818cf8)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          display: "flex",
          alignItems: "center",
          gap: "6px",
        }}
      >
        <TrendingUp size={13} color="#818cf8" />
        Climate Projections
      </h3>

      {/* Scenario toggle */}
      <div style={{ display: "flex", gap: "6px", marginBottom: "14px" }}>
        {(["rcp45", "rcp85"] as Scenario[]).map((s) => (
          <button
            key={s}
            onClick={() => handleScenarioChange(s)}
            style={{
              flex: 1,
              padding: "6px",
              borderRadius: "8px",
              border: scenario === s ? "1.5px solid #818cf8" : "1.5px solid #2a2a3a",
              background: scenario === s ? "rgba(99,102,241,0.18)" : "transparent",
              color: scenario === s ? "#a78bfa" : "#64748b",
              fontSize: "11px",
              fontWeight: 700,
              cursor: "pointer",
              letterSpacing: "0.04em",
              transition: "all 0.18s",
            }}
          >
            {s === "rcp45" ? "RCP 4.5 (Moderate)" : "RCP 8.5 (High)"}
          </button>
        ))}
      </div>

      {/* Year display */}
      <div
        style={{
          textAlign: "center",
          marginBottom: "10px",
          fontSize: "26px",
          fontWeight: 800,
          color: "#e2e8f0",
          letterSpacing: "-0.02em",
        }}
      >
        {year}
      </div>

      {/* Slider */}
      <div style={{ position: "relative", marginBottom: "20px" }}>
        <div
          style={{
            height: "4px",
            borderRadius: "4px",
            background: "rgba(255,255,255,0.08)",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              height: "100%",
              width: `${pct}%`,
              background: "linear-gradient(90deg, #818cf8, #a78bfa)",
              borderRadius: "4px",
              transition: "width 0.15s",
            }}
          />
        </div>
        <input
          type="range"
          min={2025}
          max={2035}
          step={1}
          value={year}
          onChange={(e) => handleYearChange(parseInt(e.target.value))}
          style={{
            position: "absolute",
            top: "-8px",
            left: 0,
            width: "100%",
            opacity: 0,
            cursor: "pointer",
            height: "24px",
          }}
        />
        {/* Year ticks */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "8px",
            fontSize: "10px",
            color: "#374151",
          }}
        >
          {[2025, 2027, 2029, 2031, 2033, 2035].map((y) => (
            <span key={y} style={{ color: y === year ? "#818cf8" : "#374151" }}>
              {y}
            </span>
          ))}
        </div>
      </div>

      {/* Projection stats */}
      <div style={{ display: "flex", flexDirection: "column", gap: "9px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "12px", color: "#9ca3af" }}>Temp anomaly</span>
          <span style={{ fontSize: "13px", fontWeight: 700, color: anomalyColor }}>
            +{proj.tempAnomaly.toFixed(1)}°F
          </span>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "12px", color: "#9ca3af" }}>Vulnerability ×</span>
          <span style={{ fontSize: "13px", fontWeight: 700, color: anomalyColor }}>
            ×{proj.vulnMultiplier.toFixed(2)}
          </span>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "12px", color: "#9ca3af" }}>Precipitation</span>
          <span style={{ fontSize: "12px", fontWeight: 600, color: "#e2e8f0" }}>
            {proj.precip}
          </span>
        </div>

        {/* Progress bar for vulnerability multiplier */}
        <div style={{ marginTop: "4px" }}>
          <div
            style={{
              height: "6px",
              borderRadius: "4px",
              background: "rgba(255,255,255,0.06)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${Math.min(100, ((proj.vulnMultiplier - 1) / 0.6) * 100)}%`,
                background: `linear-gradient(90deg, #eab308, ${anomalyColor})`,
                borderRadius: "4px",
                transition: "width 0.3s",
              }}
            />
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: "9px",
              color: "#374151",
              marginTop: "3px",
            }}
          >
            <span>Baseline</span>
            <span>+60% risk</span>
          </div>
        </div>

        <div
          style={{
            marginTop: "4px",
            fontSize: "10px",
            color: "#64748b",
            lineHeight: 1.4,
            fontStyle: "italic",
          }}
        >
          Source: Cal-Adapt CMIP5 ensemble — {scenario === "rcp45" ? "moderate" : "high"} emissions
        </div>
      </div>
    </div>
  );
}
