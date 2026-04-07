"use client";

import { useEffect, useState, useRef } from "react";

interface ForecastDay {
  date: string;
  dayName: string;
  maxTempF: number;
  vulnMultiplier: number;
  riskLevel: "Normal" | "Elevated" | "High" | "Extreme";
  precipProbability: number;
}

interface ForecastData {
  forecast: ForecastDay[];
  peakDay: ForecastDay;
  location: { lat: number; lon: number };
}

const RISK_COLORS: Record<string, { bg: string; border: string; dot: string }> = {
  Normal:   { bg: "rgba(16,185,129,0.08)",  border: "rgba(16,185,129,0.2)",  dot: "#10b981" },
  Elevated: { bg: "rgba(234,179,8,0.08)",   border: "rgba(234,179,8,0.2)",   dot: "#eab308" },
  High:     { bg: "rgba(249,115,22,0.08)",  border: "rgba(249,115,22,0.2)",  dot: "#f97316" },
  Extreme:  { bg: "rgba(239,68,68,0.08)",   border: "rgba(239,68,68,0.2)",   dot: "#ef4444" },
};

export function ForecastPanel({ lat, lon }: { lat: number; lon: number }) {
  const [data, setData] = useState<ForecastData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setLoading(true);
      setError(false);
      fetch(`/api/forecast?lat=${lat}&lon=${lon}`)
        .then(r => {
          if (!r.ok) throw new Error("fetch failed");
          return r.json();
        })
        .then((d: ForecastData) => {
          setData(d);
          setLoading(false);
        })
        .catch(() => {
          setError(true);
          setLoading(false);
        });
    }, 500);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [lat, lon]);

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
        }}
      >
        7-Day Vulnerability Forecast
      </h3>

      {loading && (
        <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 4 }}>
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              style={{
                width: 54,
                flexShrink: 0,
                height: 78,
                borderRadius: 10,
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.07)",
                animation: "pulse 1.4s ease-in-out infinite",
                animationDelay: `${i * 0.1}s`,
              }}
            />
          ))}
          <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }`}</style>
        </div>
      )}

      {error && !loading && (
        <div style={{ fontSize: 12, color: "#4b5563", fontStyle: "italic" }}>
          Forecast unavailable
        </div>
      )}

      {data && !loading && (
        <>
          {/* Peak risk callout */}
          {(data.peakDay.riskLevel === "High" || data.peakDay.riskLevel === "Extreme") && (
            <div
              style={{
                background:
                  data.peakDay.riskLevel === "Extreme"
                    ? "rgba(239,68,68,0.10)"
                    : "rgba(249,115,22,0.10)",
                border:
                  data.peakDay.riskLevel === "Extreme"
                    ? "1px solid rgba(239,68,68,0.35)"
                    : "1px solid rgba(249,115,22,0.35)",
                borderRadius: 10,
                padding: "9px 12px",
                marginBottom: 12,
                fontSize: 11,
                color:
                  data.peakDay.riskLevel === "Extreme" ? "#ef4444" : "#f97316",
                lineHeight: 1.5,
                fontWeight: 600,
              }}
            >
              ⚠ {data.peakDay.riskLevel} risk expected {data.peakDay.dayName} —{" "}
              {data.peakDay.maxTempF.toFixed(0)}°F
            </div>
          )}

          {/* 7-day cards */}
          <div
            style={{
              display: "flex",
              gap: 6,
              overflowX: "auto",
              paddingBottom: 4,
            }}
          >
            {data.forecast.map(day => {
              const style = RISK_COLORS[day.riskLevel] ?? RISK_COLORS.Normal;
              return (
                <div
                  key={day.date}
                  style={{
                    width: 54,
                    flexShrink: 0,
                    background: style.bg,
                    border: `1px solid ${style.border}`,
                    borderRadius: 10,
                    padding: "8px 4px",
                    textAlign: "center",
                  }}
                >
                  {/* Day name */}
                  <div
                    style={{
                      fontSize: 10,
                      color: "#9ca3af",
                      marginBottom: 4,
                      fontWeight: 600,
                    }}
                  >
                    {day.dayName}
                  </div>

                  {/* Max temp */}
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 700,
                      color: "#fff",
                      marginBottom: 5,
                      lineHeight: 1,
                    }}
                  >
                    {day.maxTempF.toFixed(0)}°
                  </div>

                  {/* Risk dot */}
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      background: style.dot,
                      margin: "0 auto",
                      marginBottom: day.precipProbability > 10 ? 3 : 0,
                    }}
                  />

                  {/* Precip probability — only show if > 10% */}
                  {day.precipProbability > 10 && (
                    <div
                      style={{
                        fontSize: 9,
                        color: "#64748b",
                        marginTop: 3,
                      }}
                    >
                      {day.precipProbability}%
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Risk level legend */}
          <div
            style={{
              marginTop: 10,
              display: "flex",
              gap: 8,
              flexWrap: "wrap",
            }}
          >
            {(["Normal", "Elevated", "High", "Extreme"] as const).map(level => (
              <div
                key={level}
                style={{ display: "flex", alignItems: "center", gap: 4 }}
              >
                <div
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: RISK_COLORS[level].dot,
                    flexShrink: 0,
                  }}
                />
                <span style={{ fontSize: 9, color: "#4b5563" }}>{level}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
