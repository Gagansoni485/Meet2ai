// components/viz/ConceptMap.jsx
import React, { useState, useEffect } from "react";

export default function ConceptMap({ data }) {
  const [revealed, setRevealed] = useState(0);

  useEffect(() => {
    setRevealed(0);
    if (!data?.nodes?.length) return;
    const total = data.nodes.length;
    let i = 0;
    const t = setInterval(() => {
      i++;
      setRevealed(i);
      if (i >= total) clearInterval(t);
    }, 420);
    return () => clearInterval(t);
  }, [data]);

  if (!data?.nodes) return null;
  const { nodes, edges = [], title } = data;

  return (
    <div style={{
      background: "linear-gradient(160deg, var(--bg-1) 0%, var(--bg-2) 100%)",
      border: "1px solid var(--border-dim)",
      borderRadius: "var(--radius)",
      padding: "16px 20px",
      marginTop: 14,
      animation: "fadeIn 0.4s ease",
    }}>
      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8, marginBottom: 12,
      }}>
        <div style={{
          width: 6, height: 6, borderRadius: "50%",
          background: "var(--blue)", boxShadow: "0 0 8px var(--blue)",
        }} />
        <span style={{
          fontFamily: "var(--f-display)", fontSize: 11, letterSpacing: 3,
          color: "var(--t3)", textTransform: "uppercase",
        }}>
          CONCEPT MAP{title ? ` — ${title}` : ""}
        </span>
        <span style={{
          marginLeft: "auto", fontFamily: "var(--f-mono)", fontSize: 10,
          color: "var(--t3)",
        }}>
          {revealed}/{nodes.length} nodes
        </span>
      </div>

      <svg
        viewBox="0 0 1000 600"
        style={{ 
          width: "100%", 
          height: "auto",
          maxHeight: "600px",
          overflow: "visible" 
        }}
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <marker id="cm-arrow" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto">
            <path d="M0,2 L0,10 L10,6z" fill="#60a5fa" />
          </marker>
          <filter id="cm-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="10" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Edges — drawn after both endpoint nodes are visible */}
        {edges.map((edge, i) => {
          const from = nodes.find((n) => n.id === edge.from);
          const to   = nodes.find((n) => n.id === edge.to);
          if (!from || !to) return null;
          const fi = nodes.indexOf(from);
          const ti = nodes.indexOf(to);
          if (fi >= revealed || ti >= revealed) return null;

          // Calculate node radii
          const fromR = fi === 0 ? 65 : 52;
          const toR = ti === 0 ? 65 : 52;

          // Calculate angle between nodes
          const dx = to.x - from.x;
          const dy = to.y - from.y;
          const angle = Math.atan2(dy, dx);

          // Start and end points at edge of circles (not center)
          const startX = from.x + Math.cos(angle) * fromR;
          const startY = from.y + Math.sin(angle) * fromR;
          const endX = to.x - Math.cos(angle) * toR;
          const endY = to.y - Math.sin(angle) * toR;

          // Control point for curve (perpendicular offset)
          const mx = (startX + endX) / 2;
          const my = (startY + endY) / 2;
          const len = Math.sqrt(dx * dx + dy * dy) || 1;
          const nx = (-dy / len) * 30;
          const ny = (dx / len) * 30;

          return (
            <g key={i}>
              <path
                d={`M${startX},${startY} Q${mx + nx},${my + ny} ${endX},${endY}`}
                fill="none"
                stroke="#60a5fa"
                strokeWidth="2.5"
                strokeDasharray="400"
                strokeDashoffset="0"
                markerEnd="url(#cm-arrow)"
                opacity="0.9"
                style={{ animation: "drawEdge 0.5s ease forwards" }}
              />
              {edge.label && (
                <text
                  x={mx + nx * 0.5} y={my + ny * 0.5}
                  textAnchor="middle"
                  fill="#93c5fd"
                  fontSize="12"
                  fontFamily="var(--f-mono)"
                  fontWeight="600"
                  style={{
                    textShadow: "0 0 4px rgba(0,0,0,0.8), 0 0 8px rgba(0,0,0,0.6)"
                  }}
                >
                  {edge.label}
                </text>
              )}
            </g>
          );
        })}

        {/* Nodes */}
        {nodes.slice(0, revealed).map((node, i) => {
          const isRoot = i === 0;
          const r = isRoot ? 65 : 52;
          return (
            <g
              key={node.id}
              style={{
                animation: `nodeIn 0.5s cubic-bezier(0.34,1.56,0.64,1) ${i * 0.05}s both`,
              }}
            >
              {/* Glow halo */}
              <circle
                cx={node.x} cy={node.y} r={r + 18}
                fill={node.color}
                opacity={isRoot ? 0.25 : 0.15}
                filter="url(#cm-glow)"
              />
              {/* Background circle */}
              <circle
                cx={node.x} cy={node.y} r={r}
                fill={node.color + (isRoot ? "35" : "28")}
                stroke={node.color}
                strokeWidth={isRoot ? 3.5 : 2.5}
              />

              {/* Emoji */}
              {node.emoji && (
                <text
                  x={node.x} y={node.y - (isRoot ? 10 : 8)}
                  textAnchor="middle" dominantBaseline="middle"
                  fontSize={isRoot ? 28 : 24}
                >
                  {node.emoji}
                </text>
              )}

              {/* Label */}
              <foreignObject
                x={node.x - 90} y={node.y + (node.emoji ? (isRoot ? 15 : 12) : -15)}
                width="180" height="55"
              >
                <div style={{
                  textAlign: "center",
                  fontFamily: "var(--f-display)",
                  fontSize: isRoot ? 15 : 14,
                  fontWeight: isRoot ? 700 : 600,
                  color: "white",
                  lineHeight: 1.3,
                  wordBreak: "break-word",
                  overflow: "hidden",
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                }}>
                  {node.label}
                </div>
              </foreignObject>

              {/* Description below - only show first 2 lines */}
              {node.description && (
                <foreignObject
                  x={node.x - 100} y={node.y + r + 18}
                  width="200" height="60"
                >
                  <div style={{
                    textAlign: "center",
                    fontFamily: "var(--f-body)",
                    fontSize: 11,
                    color: "#93c5fd",
                    lineHeight: 1.4,
                    overflow: "hidden",
                    display: "-webkit-box",
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: "vertical",
                  }}>
                    {node.description.split('.')[0] + '.'}
                  </div>
                </foreignObject>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
