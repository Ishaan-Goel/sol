"use client";

// WeatherWidget — shows live weather for the currently viewed map region.
// Fetches from /api/weather which proxies Open-Meteo (free, no key).
// Refreshes every 10 minutes automatically.

import { useEffect, useState } from "react";
import { Thermometer, Droplets, Wind, Sun, Flame } from "lucide-react";

interface WeatherData {
  temperature: number;
  feelsLike: number;
  humidity: number;
  uvIndex: number;
  windSpeed: number;
  description: string;
  heatIndex: number;
}

interface WeatherWidgetProps {
  lat: number;
  lon: number;
}

const UV_LABEL = (uv: number) => {
  if (uv < 3) return { label: "Low", color: "#22c55e" };
  if (uv < 6) return { label: "Moderate", color: "#eab308" };
  if (uv < 8) return { label: "High", color: "#f97316" };
  if (uv < 11) return { label: "Very High", color: "#ef4444" };
  return { label: "Extreme", color: "#a21caf" };
};

const HEAT_COLOR = (hi: number) => {
  if (hi < 80) return "#22c55e";
  if (hi < 90) return "#eab308";
  if (hi < 103) return "#f97316";
  if (hi < 125) return "#ef4444";
  return "#a21caf";
};

export function WeatherWidget({ lat, lon }: WeatherWidgetProps) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fetch_ = async () => {
      setLoading(true);
      setError(false);
      try {
        const res = await fetch(
          `/api/weather?lat=${lat.toFixed(4)}&lon=${lon.toFixed(4)}`
        );
        if (!res.ok) throw new Error("fetch failed");
        const data = await res.json();
        if (!cancelled) setWeather(data);
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetch_();
    // Refresh every 10 minutes
    const interval = setInterval(fetch_, 10 * 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [lat, lon]);

  const uvInfo = weather ? UV_LABEL(weather.uvIndex) : null;
  const heatColor = weather ? HEAT_COLOR(weather.heatIndex) : "#fff";

  return (
    <div
      style={{
        background: "rgba(17, 17, 24, 0.95)",
        borderRadius: "16px",
        padding: "18px",
        border: "1px solid rgba(255, 140, 0, 0.2)",
        boxShadow: "0 4px 20px rgba(255, 100, 0, 0.08)",
      }}
    >
      <h3
        style={{
          margin: "0 0 14px 0",
          fontSize: "14px",
          fontWeight: 700,
          background: "linear-gradient(90deg, #FFD700, #FF8C00)",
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
        <span style={{ WebkitTextFillColor: "#FF8C00" }}>⛅</span>
        Live Weather
      </h3>

      {loading && (
        <div
          style={{
            color: "#64748b",
            fontSize: "13px",
            textAlign: "center",
            padding: "12px 0",
          }}
        >
          Loading weather...
        </div>
      )}

      {error && !loading && (
        <div
          style={{
            color: "#ef4444",
            fontSize: "13px",
            textAlign: "center",
            padding: "12px 0",
          }}
        >
          Weather unavailable
        </div>
      )}

      {weather && !loading && (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {/* Main temperature display */}
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: "8px",
              marginBottom: "4px",
            }}
          >
            <span
              style={{
                fontSize: "36px",
                fontWeight: 800,
                color: "#fff",
                lineHeight: 1,
              }}
            >
              {weather.temperature}°
            </span>
            <span style={{ fontSize: "14px", color: "#64748b", paddingBottom: "5px" }}>
              F · {weather.description}
            </span>
          </div>

          {/* Feels like */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Thermometer size={14} color="#FF8C00" />
              <span style={{ fontSize: "12px", color: "#9ca3af" }}>Feels like</span>
            </div>
            <span style={{ fontSize: "13px", color: "#e2e8f0", fontWeight: 600 }}>
              {weather.feelsLike}°F
            </span>
          </div>

          {/* Humidity */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Droplets size={14} color="#38bdf8" />
              <span style={{ fontSize: "12px", color: "#9ca3af" }}>Humidity</span>
            </div>
            <span style={{ fontSize: "13px", color: "#e2e8f0", fontWeight: 600 }}>
              {weather.humidity}%
            </span>
          </div>

          {/* Wind */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Wind size={14} color="#94a3b8" />
              <span style={{ fontSize: "12px", color: "#9ca3af" }}>Wind</span>
            </div>
            <span style={{ fontSize: "13px", color: "#e2e8f0", fontWeight: 600 }}>
              {weather.windSpeed} mph
            </span>
          </div>

          {/* UV Index */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Sun size={14} color={uvInfo?.color} />
              <span style={{ fontSize: "12px", color: "#9ca3af" }}>UV Index</span>
            </div>
            <span
              style={{ fontSize: "13px", fontWeight: 700, color: uvInfo?.color }}
            >
              {weather.uvIndex} · {uvInfo?.label}
            </span>
          </div>

          {/* Heat Index */}
          <div
            style={{
              marginTop: "4px",
              padding: "10px 12px",
              background: "rgba(255,100,0,0.08)",
              borderRadius: "10px",
              border: `1px solid ${heatColor}33`,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <Flame size={14} color={heatColor} />
              <span style={{ fontSize: "12px", color: "#9ca3af" }}>Heat Index</span>
            </div>
            <span style={{ fontSize: "14px", fontWeight: 800, color: heatColor }}>
              {weather.heatIndex}°F
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
