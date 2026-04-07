"use client";

export type TreeZone = {
  position: [number, number];
  plantPriority: number;
  vulnerability: number;
  ndvi: number;
  bldDensity: number;
};

export type PlantedTree = {
  position: [number, number];
  ndviIncrease: number;   // +0.15 per tree
  vulnReduction: number;  // 0.03 per tree
};

export interface TreeSimulatorPanelProps {
  treePriorityData: TreeZone[];
  plantedTrees: PlantedTree[];
  onPlant: (zone: TreeZone) => void;
  onReset: () => void;
  showTreeLayer: boolean;
  onToggleTreeLayer: (v: boolean) => void;
}

const toggleOnStyle: React.CSSProperties = {
  background: "rgba(34,197,94,0.2)",
  border: "1px solid rgba(34,197,94,0.8)",
  color: "rgb(34,197,94)",
  padding: "4px 10px",
  borderRadius: 7,
  cursor: "pointer",
  fontSize: 11,
  fontWeight: 700,
};

const toggleOffStyle: React.CSSProperties = {
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(255,255,255,0.1)",
  color: "#64748b",
  padding: "4px 10px",
  borderRadius: 7,
  cursor: "pointer",
  fontSize: 11,
  fontWeight: 700,
};

export function TreeSimulatorPanel({
  plantedTrees,
  onReset,
  showTreeLayer,
  onToggleTreeLayer,
}: TreeSimulatorPanelProps) {
  const count = plantedTrees.length;
  const vulnReducedPercent =
    count > 0 ? ((count * 0.03) / 0.6 * 100).toFixed(1) : "0";

  return (
    <div
      style={{
        background: "rgba(17,17,24,0.95)",
        borderRadius: 14,
        padding: 14,
        border: "1px solid rgba(34,197,94,0.25)",
      }}
    >
      {/* Header */}
      <h3
        style={{
          margin: "0 0 10px 0",
          fontSize: 13,
          fontWeight: 700,
          background: "linear-gradient(90deg, #22c55e, #16a34a)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundClip: "text",
          textTransform: "uppercase",
          letterSpacing: "0.07em",
        }}
      >
        🌳 Tree Canopy Simulator
      </h3>

      {/* Enable toggle */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: showTreeLayer ? 8 : 0,
        }}
      >
        <span style={{ fontSize: 12, fontWeight: 700, color: "#22c55e" }}>
          Show Priority Zones
        </span>
        <button
          onClick={() => onToggleTreeLayer(!showTreeLayer)}
          style={showTreeLayer ? toggleOnStyle : toggleOffStyle}
        >
          {showTreeLayer ? "ON" : "OFF"}
        </button>
      </div>

      {/* Instructions */}
      {showTreeLayer && (
        <p
          style={{
            margin: "0 0 10px 0",
            fontSize: 11,
            color: "#64748b",
            lineHeight: 1.5,
          }}
        >
          Click any green zone on the map to plant a tree. Each tree increases
          local NDVI by +0.15 and reduces vulnerability by ~0.03.
        </p>
      )}

      {/* Stats row */}
      {count > 0 && (
        <>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 6,
              marginBottom: 8,
              background: "rgba(34,197,94,0.06)",
              borderRadius: 8,
              padding: "8px 6px",
              border: "1px solid rgba(34,197,94,0.12)",
            }}
          >
            {[
              { label: "Planted", value: count.toString() },
              { label: "NDVI +", value: `+${(count * 0.15).toFixed(2)}` },
              { label: "Vuln −", value: `−${(count * 0.03).toFixed(3)}` },
            ].map(({ label, value }) => (
              <div key={label} style={{ textAlign: "center" }}>
                <div
                  style={{ fontSize: 12, fontWeight: 800, color: "#22c55e" }}
                >
                  {value}
                </div>
                <div style={{ fontSize: 9, color: "#4b5563", marginTop: 2 }}>
                  {label}
                </div>
              </div>
            ))}
          </div>

          {/* Export note */}
          <div
            style={{
              fontSize: 10,
              color: "#22c55e",
              marginBottom: 8,
              lineHeight: 1.5,
              background: "rgba(34,197,94,0.05)",
              borderRadius: 7,
              padding: "6px 9px",
              border: "1px solid rgba(34,197,94,0.12)",
            }}
          >
            💡 {count} tree{count !== 1 ? "s" : ""} would reduce avg
            neighborhood vulnerability by {vulnReducedPercent}%
          </div>

          {/* Reset button */}
          <button
            onClick={onReset}
            style={{
              background: "none",
              border: "1px solid rgba(239,68,68,0.4)",
              color: "#ef4444",
              borderRadius: 7,
              padding: "4px 10px",
              cursor: "pointer",
              fontSize: 10,
              fontWeight: 700,
              width: "100%",
            }}
          >
            Reset Trees
          </button>
        </>
      )}
    </div>
  );
}
