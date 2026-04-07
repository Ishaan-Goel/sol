"use client";

// HeatAlertsPanel — fetches active NWS heat advisories for California
// and renders them as color-coded banners by severity.
// Uses /api/alerts which proxies api.weather.gov (no key required).

import { useEffect, useState } from "react";
import { AlertTriangle, X } from "lucide-react";

interface Alert {
  id: string;
  event: string;
  headline: string;
  severity: string;
  areaDesc: string;
  effective: string;
  expires: string;
  instruction?: string;
}

const SEVERITY_STYLE: Record<string, { bg: string; border: string; icon: string; label: string }> = {
  Extreme: {
    bg: "rgba(185, 28, 28, 0.18)",
    border: "#ef4444",
    icon: "🔴",
    label: "Extreme",
  },
  Severe: {
    bg: "rgba(234, 88, 12, 0.18)",
    border: "#f97316",
    icon: "🟠",
    label: "Severe",
  },
  Moderate: {
    bg: "rgba(202, 138, 4, 0.18)",
    border: "#eab308",
    icon: "🟡",
    label: "Moderate",
  },
  Minor: {
    bg: "rgba(37, 99, 235, 0.15)",
    border: "#3b82f6",
    icon: "🔵",
    label: "Minor",
  },
  Unknown: {
    bg: "rgba(100, 116, 139, 0.15)",
    border: "#64748b",
    icon: "⚪",
    label: "Unknown",
  },
};

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    });
  } catch {
    return iso;
  }
}

interface HeatAlertsPanelProps {
  /** If true, shows as a compact banner strip instead of full panel */
  compact?: boolean;
}

export function HeatAlertsPanel({ compact = false }: HeatAlertsPanelProps) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch("/api/alerts");
        if (!res.ok) throw new Error("fetch failed");
        const json = await res.json();
        if (!cancelled) setAlerts(json.alerts ?? []);
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    // Refresh every 5 minutes
    const iv = setInterval(load, 5 * 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(iv);
    };
  }, []);

  const visible = alerts.filter((a) => !dismissed.has(a.id));

  if (loading) {
    return compact ? null : (
      <div style={{ color: "#64748b", fontSize: "12px", padding: "8px 0" }}>
        Checking for heat alerts…
      </div>
    );
  }

  if (error || visible.length === 0) {
    if (compact) return null;
    return (
      <div
        style={{
          background: "rgba(34, 197, 94, 0.08)",
          border: "1px solid rgba(34, 197, 94, 0.3)",
          borderRadius: "10px",
          padding: "10px 14px",
          fontSize: "12px",
          color: "#22c55e",
          display: "flex",
          alignItems: "center",
          gap: "6px",
        }}
      >
        ✅ No active heat alerts for California
      </div>
    );
  }

  if (compact) {
    // Banner strip with the highest-severity alert
    const top = visible[0];
    const style = SEVERITY_STYLE[top.severity] ?? SEVERITY_STYLE.Unknown;
    return (
      <div
        style={{
          background: style.bg,
          border: `1px solid ${style.border}`,
          borderRadius: "8px",
          padding: "8px 14px",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          fontSize: "12px",
          color: "#e2e8f0",
        }}
      >
        <AlertTriangle size={14} color={style.border} />
        <span style={{ fontWeight: 700, color: style.border }}>{top.event}</span>
        <span style={{ color: "#94a3b8", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {top.areaDesc}
        </span>
        {visible.length > 1 && (
          <span style={{ color: style.border, fontWeight: 700, whiteSpace: "nowrap" }}>
            +{visible.length - 1} more
          </span>
        )}
      </div>
    );
  }

  // Full panel
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
      <h3
        style={{
          margin: 0,
          fontSize: "14px",
          fontWeight: 700,
          color: "#ef4444",
          textTransform: "uppercase",
          letterSpacing: "0.07em",
          display: "flex",
          alignItems: "center",
          gap: "6px",
        }}
      >
        <AlertTriangle size={14} />
        Heat Alerts ({visible.length})
      </h3>

      {visible.map((alert) => {
        const style = SEVERITY_STYLE[alert.severity] ?? SEVERITY_STYLE.Unknown;
        const isExpanded = expanded === alert.id;
        return (
          <div
            key={alert.id}
            style={{
              background: style.bg,
              border: `1px solid ${style.border}`,
              borderRadius: "10px",
              padding: "10px 12px",
              cursor: "pointer",
              transition: "opacity 0.2s",
            }}
            onClick={() => setExpanded(isExpanded ? null : alert.id)}
          >
            <div style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
              <span style={{ fontSize: "14px", flexShrink: 0 }}>{style.icon}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: "13px",
                    fontWeight: 700,
                    color: style.border,
                    marginBottom: "2px",
                  }}
                >
                  {alert.event}
                </div>
                <div
                  style={{
                    fontSize: "11px",
                    color: "#9ca3af",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: isExpanded ? "normal" : "nowrap",
                  }}
                >
                  {alert.areaDesc}
                </div>
                {isExpanded && (
                  <div style={{ marginTop: "8px", fontSize: "11px", color: "#94a3b8", lineHeight: 1.5 }}>
                    <div>
                      <strong style={{ color: "#e2e8f0" }}>Effective:</strong>{" "}
                      {formatDate(alert.effective)}
                    </div>
                    <div>
                      <strong style={{ color: "#e2e8f0" }}>Expires:</strong>{" "}
                      {formatDate(alert.expires)}
                    </div>
                    {alert.instruction && (
                      <div style={{ marginTop: "6px" }}>{alert.instruction.slice(0, 200)}…</div>
                    )}
                  </div>
                )}
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setDismissed((prev) => new Set(prev).add(alert.id));
                }}
                style={{
                  background: "none",
                  border: "none",
                  color: "#64748b",
                  cursor: "pointer",
                  padding: "2px",
                  flexShrink: 0,
                }}
              >
                <X size={12} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
