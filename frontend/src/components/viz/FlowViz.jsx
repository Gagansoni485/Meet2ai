// components/viz/FlowViz.jsx
import React, { useState, useEffect } from "react";

const SHAPE_STYLES = {
  start:    { color: "#10b981", bg: "rgba(16,185,129,0.12)", label: "START"    },
  end:      { color: "#f43f5e", bg: "rgba(244,63,94,0.12)",  label: "END"      },
  process:  { color: "#3b82f6", bg: "rgba(59,130,246,0.10)", label: ""         },
  decision: { color: "#f59e0b", bg: "rgba(245,158,11,0.10)", label: "DECISION" },
  io:       { color: "#8b5cf6", bg: "rgba(139,92,246,0.10)", label: "I/O"      },
};

export default function FlowViz({ data }) {
  const [revealed, setRevealed] = useState(0);

  useEffect(() => {
    setRevealed(0);
    if (!data?.nodes?.length) return;
    let i = 0;
    const t = setInterval(() => {
      i++; setRevealed(i);
      if (i >= data.nodes.length) clearInterval(t);
    }, 480);
    return () => clearInterval(t);
  }, [data]);

  if (!data?.nodes?.length) return null;
  const { nodes, connections = [], title } = data;

  // Auto vertical layout — space nodes evenly
  const NW = 200, NH = 58, GAP = 72, W = 680;
  const layout = nodes.map((n, i) => ({
    ...n,
    x: W / 2,
    y: 40 + i * (NH + GAP),
  }));
  const svgH = Math.max(340, layout.length * (NH + GAP) + 60);

  return (
    <div style={{
      background: "linear-gradient(160deg, var(--bg-1), var(--bg-2))",
      border: "1px solid var(--border-dim)",
      borderRadius: "var(--radius)",
      padding: "16px 20px",
      marginTop: 14,
      animation: "fadeIn 0.4s ease",
    }}>
      <div style={{
        fontFamily: "var(--f-display)", fontSize: 11, letterSpacing: 3,
        color: "var(--t3)", textTransform: "uppercase", marginBottom: 12,
      }}>
        PROCESS FLOW{title ? ` — ${title}` : ""}
      </div>

      <div style={{ overflowY: "auto", maxHeight: 440 }}>
        <svg
          width="100%" height={svgH}
          viewBox={`0 0 ${W} ${svgH}`}
          style={{ overflow: "visible" }}
        >
          <defs>
            <marker id="fv-arrow" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto">
              <path d="M0,1 L0,6 L6,3.5z" fill="#2a4f7a" />
            </marker>
          </defs>

          {/* Connections */}
          {connections.map((c, i) => {
            const from = layout.find((n) => n.id === c.from);
            const to   = layout.find((n) => n.id === c.to);
            if (!from || !to) return null;
            const fi = layout.indexOf(from);
            const ti = layout.indexOf(to);
            if (fi >= revealed || ti >= revealed) return null;

            const x1 = from.x, y1 = from.y + NH / 2;
            const x2 = to.x,   y2 = to.y  - NH / 2;
            const mx  = (x1 + x2) / 2;

            return (
              <g key={i}>
                <path
                  d={`M${x1},${y1} C${x1},${mx} ${x2},${mx} ${x2},${y2}`}
                  fill="none" stroke="#2a4f7a" strokeWidth="1.5"
                  strokeDasharray="5,4"
                  markerEnd="url(#fv-arrow)"
                  style={{ animation: "drawEdge 0.4s ease" }}
                />
                {c.label && (
                  <text
                    x={mx + 10} y={(y1 + y2) / 2}
                    fill="#4a6080" fontSize="10"
                    fontFamily="var(--f-mono)"
                    dominantBaseline="middle"
                  >
                    {c.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {layout.slice(0, revealed).map((node, i) => {
            const style = SHAPE_STYLES[node.type] || SHAPE_STYLES.process;
            const isDecision = node.type === "decision";
            const isRound    = node.type === "start" || node.type === "end";
            const rx = isRound ? 30 : isDecision ? 6 : 8;
            const x  = node.x - NW / 2;
            const y  = node.y - NH / 2;

            return (
              <g key={node.id} style={{
                animation: `nodeIn 0.45s cubic-bezier(0.34,1.56,0.64,1) ${i * 0.05}s both`,
              }}>
                <rect
                  x={x} y={y} width={NW} height={NH}
                  rx={rx} ry={rx}
                  fill={style.bg} stroke={style.color} strokeWidth="1.5"
                />
                {/* Type badge for decision */}
                {style.label && (
                  <text
                    x={node.x} y={y + 12}
                    textAnchor="middle"
                    fill={style.color} fontSize="8"
                    fontFamily="var(--f-mono)" letterSpacing="2"
                  >
                    {style.label}
                  </text>
                )}

                <foreignObject
                  x={x + 8} y={y + (style.label ? 12 : 4)}
                  width={NW - 16} height={NH - (style.label ? 16 : 8)}
                >
                  <div style={{
                    display: "flex", flexDirection: "column",
                    alignItems: "center", justifyContent: "center",
                    height: "100%", textAlign: "center",
                  }}>
                    <div style={{
                      fontFamily: "var(--f-display)", fontSize: 12.5,
                      fontWeight: 600, color: style.color, lineHeight: 1.25,
                    }}>
                      {node.label}
                    </div>
                    {node.description && (
                      <div style={{
                        fontFamily: "var(--f-body)", fontSize: 9.5,
                        color: "var(--t3)", marginTop: 2, lineHeight: 1.2,
                      }}>
                        {node.description}
                      </div>
                    )}
                  </div>
                </foreignObject>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
