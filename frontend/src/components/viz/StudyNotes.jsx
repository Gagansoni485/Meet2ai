// components/viz/StudyNotes.jsx
// Pinterest-style study notes generator
import React from "react";

export default function StudyNotes({ data }) {
  if (!data) return null;

  const { 
    title = "Study Notes",
    sections = [],
    keyPoints = [],
    diagrams = []
  } = data;

  return (
    <div style={{
      background: "#f5f3ed",
      border: "2px solid #d4c5a9",
      borderRadius: 8,
      padding: "24px",
      marginTop: 14,
      fontFamily: "'Caveat', 'Comic Sans MS', cursive",
      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
      animation: "fadeIn 0.4s ease",
      backgroundImage: "repeating-linear-gradient(#f5f3ed 0px, #f5f3ed 29px, #d4c5a9 30px)",
      backgroundSize: "100% 30px",
      position: "relative",
    }}>
      {/* Red margin line */}
      <div style={{
        position: "absolute",
        left: 40,
        top: 0,
        bottom: 0,
        width: 2,
        background: "#e85d75",
      }} />

      {/* Title */}
      <div style={{
        marginLeft: 20,
        marginBottom: 20,
        paddingBottom: 10,
        borderBottom: "3px solid #2c3e50",
      }}>
        <h2 style={{
          fontSize: 28,
          fontWeight: 700,
          color: "#2c3e50",
          margin: 0,
          textDecoration: "underline",
          textDecorationColor: "#3498db",
          textDecorationThickness: 3,
        }}>
          {title}
        </h2>
      </div>

      {/* Main Content */}
      <div style={{ marginLeft: 20 }}>
        
        {/* Sections */}
        {sections.map((section, i) => (
          <div key={i} style={{ marginBottom: 24 }}>
            {/* Section Title */}
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 12,
            }}>
              <div style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: section.color || "#3498db",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 18,
                fontWeight: 700,
                flexShrink: 0,
              }}>
                {i + 1}
              </div>
              <h3 style={{
                fontSize: 22,
                fontWeight: 700,
                color: "#2c3e50",
                margin: 0,
                textDecoration: "underline",
                textDecorationStyle: "wavy",
              }}>
                {section.title}
              </h3>
            </div>

            {/* Section Content */}
            {section.points && section.points.length > 0 && (
              <div style={{ marginLeft: 45, marginBottom: 12 }}>
                {section.points.map((point, j) => (
                  <div key={j} style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 10,
                    marginBottom: 8,
                    fontSize: 18,
                    lineHeight: 1.6,
                    color: "#34495e",
                  }}>
                    <span style={{ color: section.color || "#3498db", fontSize: 12, marginTop: 6 }}>●</span>
                    <span>{point}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Section Diagram */}
            {section.diagram && (
              <div style={{
                marginLeft: 45,
                marginTop: 12,
                padding: 16,
                background: "white",
                border: `2px dashed ${section.color || "#3498db"}`,
                borderRadius: 8,
              }}>
                <DiagramRenderer diagram={section.diagram} color={section.color} />
              </div>
            )}
          </div>
        ))}

        {/* Key Points Box */}
        {keyPoints.length > 0 && (
          <div style={{
            marginTop: 20,
            padding: 16,
            background: "#fff9e6",
            border: "3px solid #f39c12",
            borderRadius: 8,
            position: "relative",
          }}>
            <div style={{
              position: "absolute",
              top: -15,
              left: 20,
              background: "#f39c12",
              color: "white",
              padding: "4px 16px",
              borderRadius: 20,
              fontSize: 16,
              fontWeight: 700,
            }}>
              ⭐ Key Points
            </div>
            <div style={{ marginTop: 10 }}>
              {keyPoints.map((point, i) => (
                <div key={i} style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  marginBottom: 8,
                  fontSize: 17,
                  color: "#7f5f00",
                  fontWeight: 600,
                }}>
                  <span style={{ color: "#f39c12" }}>★</span>
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Decorative doodles */}
        <div style={{
          marginTop: 20,
          display: "flex",
          justifyContent: "space-around",
          fontSize: 24,
          opacity: 0.6,
        }}>
          <span>❤️</span>
          <span>⭐</span>
          <span>✨</span>
          <span>📚</span>
          <span>✓</span>
        </div>
      </div>
    </div>
  );
}

// Diagram renderer for different types
function DiagramRenderer({ diagram, color = "#3498db" }) {
  if (!diagram) return null;

  const { type, data } = diagram;

  // Labeled diagram (like heart, neuron, etc.)
  if (type === "labeled") {
    return (
      <svg width="100%" height="300" viewBox="0 0 400 300">
        {/* Central shape */}
        <ellipse
          cx="200" cy="150" rx="80" ry="100"
          fill="none"
          stroke={color}
          strokeWidth="3"
        />
        
        {/* Labels */}
        {data.labels && data.labels.map((label, i) => {
          const angle = (i / data.labels.length) * 2 * Math.PI;
          const x = 200 + Math.cos(angle) * 120;
          const y = 150 + Math.sin(angle) * 120;
          const lineX = 200 + Math.cos(angle) * 80;
          const lineY = 150 + Math.sin(angle) * 100;
          
          return (
            <g key={i}>
              <line
                x1={lineX} y1={lineY}
                x2={x} y2={y}
                stroke={color}
                strokeWidth="2"
                markerEnd="url(#arrow)"
              />
              <text
                x={x} y={y}
                textAnchor="middle"
                fill="#2c3e50"
                fontSize="14"
                fontWeight="600"
                fontFamily="Arial, sans-serif"
              >
                {label}
              </text>
            </g>
          );
        })}
        
        <defs>
          <marker id="arrow" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto">
            <path d="M0,2 L0,8 L9,5z" fill={color} />
          </marker>
        </defs>
      </svg>
    );
  }

  // Flow/cycle diagram (like water cycle, blood flow)
  if (type === "cycle") {
    return (
      <svg width="100%" height="250" viewBox="0 0 400 250">
        {data.steps && data.steps.map((step, i) => {
          const angle = (i / data.steps.length) * 2 * Math.PI - Math.PI / 2;
          const x = 200 + Math.cos(angle) * 100;
          const y = 125 + Math.sin(angle) * 80;
          const nextAngle = ((i + 1) / data.steps.length) * 2 * Math.PI - Math.PI / 2;
          const nextX = 200 + Math.cos(nextAngle) * 100;
          const nextY = 125 + Math.sin(nextAngle) * 80;
          
          return (
            <g key={i}>
              {/* Circle */}
              <circle
                cx={x} cy={y} r="35"
                fill="white"
                stroke={color}
                strokeWidth="3"
              />
              <text
                x={x} y={y + 5}
                textAnchor="middle"
                fill="#2c3e50"
                fontSize="12"
                fontWeight="600"
                fontFamily="Arial, sans-serif"
              >
                {step}
              </text>
              
              {/* Arrow to next */}
              <path
                d={`M ${x + 30} ${y} Q ${(x + nextX) / 2} ${(y + nextY) / 2 - 20} ${nextX - 30} ${nextY}`}
                fill="none"
                stroke={color}
                strokeWidth="2"
                markerEnd="url(#cycleArrow)"
              />
            </g>
          );
        })}
        
        <defs>
          <marker id="cycleArrow" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto">
            <path d="M0,2 L0,8 L9,5z" fill={color} />
          </marker>
        </defs>
      </svg>
    );
  }

  // Comparison table
  if (type === "comparison") {
    return (
      <div style={{
        display: "grid",
        gridTemplateColumns: `repeat(${data.columns?.length || 2}, 1fr)`,
        gap: 2,
        background: color,
        padding: 2,
        borderRadius: 4,
      }}>
        {data.columns && data.columns.map((col, i) => (
          <div key={i} style={{
            background: "white",
            padding: 12,
            fontSize: 14,
            fontFamily: "Arial, sans-serif",
          }}>
            <div style={{ fontWeight: 700, marginBottom: 8, color }}>{col.title}</div>
            {col.points && col.points.map((point, j) => (
              <div key={j} style={{ marginBottom: 4, fontSize: 13 }}>• {point}</div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  return null;
}
