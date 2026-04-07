"use client";

// ExportTools — lets municipal planners export hotspot data as:
//   • GeoJSON  (raw feature collection)
//   • CSV      (flat table, one row per point)
//   • PDF      (browser print dialog with map context)
// Also provides a shareable URL by encoding view state in the hash.

import { useState } from "react";
import { Download, Share2, FileText, Map, FileJson, Check } from "lucide-react";

interface PointData {
  position: [number, number];
  weight: number;
  ndvi?: number;
  bldDensity?: number;
  vulnerability?: number;
}

interface ExportToolsProps {
  data: PointData[];
  viewState: {
    latitude: number;
    longitude: number;
    zoom: number;
    pitch?: number;
    bearing?: number;
  };
}

function buildGeoJSON(data: PointData[]) {
  return {
    type: "FeatureCollection",
    features: data.map((p, i) => ({
      type: "Feature",
      id: i,
      geometry: { type: "Point", coordinates: p.position },
      properties: {
        vulnerability: p.vulnerability ?? p.weight,
        ndvi: p.ndvi ?? null,
        buildingDensity: p.bldDensity ?? null,
      },
    })),
  };
}

function buildCSV(data: PointData[]) {
  const header = "longitude,latitude,vulnerability,ndvi,buildingDensity\n";
  const rows = data
    .map(
      (p) =>
        `${p.position[0]},${p.position[1]},${(p.vulnerability ?? p.weight).toFixed(4)},${(p.ndvi ?? "").toString()},${(p.bldDensity ?? "").toString()}`
    )
    .join("\n");
  return header + rows;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ExportTools({ data, viewState }: ExportToolsProps) {
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState<string | null>(null);

  const handleGeoJSON = () => {
    setLoading("geojson");
    try {
      const json = JSON.stringify(buildGeoJSON(data), null, 2);
      downloadBlob(new Blob([json], { type: "application/geo+json" }), "calspots-hotspots.geojson");
    } finally {
      setLoading(null);
    }
  };

  const handleCSV = () => {
    setLoading("csv");
    try {
      const csv = buildCSV(data);
      downloadBlob(new Blob([csv], { type: "text/csv" }), "calspots-hotspots.csv");
    } finally {
      setLoading(null);
    }
  };

  const handlePDF = () => {
    // Opens browser print dialog — user can "Save as PDF"
    setLoading("pdf");
    // Build a simple print-friendly page in a popup
    const stats = {
      total: data.length,
      maxVuln: data.length > 0 ? Math.max(...data.map((d) => d.weight)).toFixed(3) : "N/A",
      avgVuln:
        data.length > 0
          ? (data.reduce((s, d) => s + d.weight, 0) / data.length).toFixed(3)
          : "N/A",
    };
    const html = `
<!DOCTYPE html>
<html>
<head>
  <title>CalSpots Heat Vulnerability Report</title>
  <style>
    body { font-family: Arial, sans-serif; color: #111; padding: 32px; max-width: 800px; margin: 0 auto; }
    h1 { color: #c2410c; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; font-size: 13px; }
    th { background: #fef3c7; color: #92400e; padding: 8px; text-align: left; border-bottom: 2px solid #f59e0b; }
    td { padding: 6px 8px; border-bottom: 1px solid #e5e7eb; }
    tr:nth-child(even) { background: #fafafa; }
    .summary { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; margin: 24px 0; }
    .stat { background: #fff7ed; border: 1px solid #fed7aa; border-radius: 8px; padding: 12px; text-align: center; }
    .stat-value { font-size: 24px; font-weight: 800; color: #c2410c; }
    .stat-label { font-size: 12px; color: #92400e; }
    @media print { button { display: none; } }
  </style>
</head>
<body>
  <h1>🔥 CalSpots — Heat Vulnerability Report</h1>
  <p>Generated: ${new Date().toLocaleString()}</p>
  <p>Map center: ${viewState.latitude.toFixed(4)}°N, ${viewState.longitude.toFixed(4)}°W · Zoom: ${viewState.zoom.toFixed(1)}</p>
  <div class="summary">
    <div class="stat"><div class="stat-value">${stats.total.toLocaleString()}</div><div class="stat-label">Total Points</div></div>
    <div class="stat"><div class="stat-value">${stats.maxVuln}</div><div class="stat-label">Max Vulnerability</div></div>
    <div class="stat"><div class="stat-value">${stats.avgVuln}</div><div class="stat-label">Avg Vulnerability</div></div>
  </div>
  <h2>Top 100 Hotspots</h2>
  <table>
    <thead><tr><th>#</th><th>Longitude</th><th>Latitude</th><th>Vulnerability</th><th>NDVI</th><th>Bldg Density</th></tr></thead>
    <tbody>
      ${[...data]
        .sort((a, b) => b.weight - a.weight)
        .slice(0, 100)
        .map(
          (p, i) =>
            `<tr><td>${i + 1}</td><td>${p.position[0].toFixed(4)}</td><td>${p.position[1].toFixed(4)}</td><td><strong>${(p.vulnerability ?? p.weight).toFixed(4)}</strong></td><td>${p.ndvi?.toFixed(3) ?? "—"}</td><td>${p.bldDensity?.toFixed(3) ?? "—"}</td></tr>`
        )
        .join("")}
    </tbody>
  </table>
  <p style="font-size:11px;color:#9ca3af;margin-top:24px">CalSpots · ML-powered heat vulnerability analysis for California · Data sources: Google Earth Engine NDVI/LST, Random Forest model</p>
  <script>window.onload = () => window.print();</script>
</body>
</html>`;
    const win = window.open("", "_blank");
    if (win) {
      win.document.write(html);
      win.document.close();
    }
    setLoading(null);
  };

  const handleShare = () => {
    // Encode view state in URL hash for shareability
    const params = new URLSearchParams({
      lat: viewState.latitude.toFixed(4),
      lon: viewState.longitude.toFixed(4),
      z: viewState.zoom.toFixed(1),
      p: (viewState.pitch ?? 60).toString(),
    });
    const shareUrl = `${window.location.origin}/visualize#${params.toString()}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const btnBase: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    width: "100%",
    padding: "9px 12px",
    borderRadius: "10px",
    border: "1px solid rgba(255,255,255,0.08)",
    background: "rgba(255,255,255,0.03)",
    color: "#e2e8f0",
    fontSize: "12px",
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.18s, border-color 0.18s",
    textAlign: "left" as const,
  };

  return (
    <div
      style={{
        background: "rgba(17, 17, 24, 0.95)",
        borderRadius: "16px",
        padding: "18px",
        border: "1px solid rgba(16, 185, 129, 0.2)",
        boxShadow: "0 4px 20px rgba(16, 185, 129, 0.06)",
      }}
    >
      <h3
        style={{
          margin: "0 0 14px 0",
          fontSize: "14px",
          fontWeight: 700,
          background: "linear-gradient(90deg, #10b981, #34d399)",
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
        <Download size={13} color="#10b981" />
        Export & Share
      </h3>

      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {/* GeoJSON */}
        <button
          style={{ ...btnBase, borderColor: "rgba(16,185,129,0.3)" }}
          onClick={handleGeoJSON}
          disabled={loading === "geojson" || data.length === 0}
          title="Download as GeoJSON (compatible with GIS tools)"
        >
          <FileJson size={14} color="#10b981" />
          <div>
            <div>Download GeoJSON</div>
            <div style={{ fontSize: "10px", color: "#64748b", fontWeight: 400 }}>GIS-ready feature collection</div>
          </div>
        </button>

        {/* CSV */}
        <button
          style={{ ...btnBase, borderColor: "rgba(16,185,129,0.3)" }}
          onClick={handleCSV}
          disabled={loading === "csv" || data.length === 0}
          title="Download as CSV for spreadsheet analysis"
        >
          <FileText size={14} color="#10b981" />
          <div>
            <div>Download CSV</div>
            <div style={{ fontSize: "10px", color: "#64748b", fontWeight: 400 }}>Flat table — {data.length.toLocaleString()} rows</div>
          </div>
        </button>

        {/* PDF Report */}
        <button
          style={{ ...btnBase, borderColor: "rgba(16,185,129,0.3)" }}
          onClick={handlePDF}
          disabled={loading === "pdf" || data.length === 0}
          title="Generate PDF planning report"
        >
          <Map size={14} color="#10b981" />
          <div>
            <div>PDF Planning Report</div>
            <div style={{ fontSize: "10px", color: "#64748b", fontWeight: 400 }}>Print-ready city planning doc</div>
          </div>
        </button>

        {/* Share link */}
        <button
          style={{
            ...btnBase,
            borderColor: copied ? "rgba(16,185,129,0.6)" : "rgba(255,255,255,0.08)",
            background: copied ? "rgba(16,185,129,0.08)" : "rgba(255,255,255,0.03)",
          }}
          onClick={handleShare}
          title="Copy shareable link to current map view"
        >
          {copied ? (
            <Check size={14} color="#10b981" />
          ) : (
            <Share2 size={14} color="#64748b" />
          )}
          <div>
            <div style={{ color: copied ? "#10b981" : "#e2e8f0" }}>
              {copied ? "Link copied!" : "Copy share link"}
            </div>
            <div style={{ fontSize: "10px", color: "#64748b", fontWeight: 400 }}>Embeddable map view URL</div>
          </div>
        </button>
      </div>
    </div>
  );
}
