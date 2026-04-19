// components/viz/StudyNotes.jsx
// Pinterest-style study notes generator
import React from "react";
import neuronImg from "../../pages/neuron.png";
import heartImg from "../../pages/heart.png";
import bloodflowImg from "../../pages/bloodflow.png";
import rainImg from "../../pages/rain forms.png";

// Image mapping based on keywords
const IMAGE_MAP = {
  neuron: neuronImg,
  neurons: neuronImg,
  "nerve cell": neuronImg,
  "nervous system": neuronImg,
  brain: neuronImg,
  heart: heartImg,
  cardiac: heartImg,
  cardiovascular: heartImg,
  blood: bloodflowImg,
  "blood flow": bloodflowImg,
  circulation: bloodflowImg,
  rain: rainImg,
  "water cycle": rainImg,
  precipitation: rainImg,
  weather: rainImg,
};

// Function to find matching image
function findMatchingImage(title, sections) {
  const searchText = (title + " " + sections.map(s => s.title).join(" ")).toLowerCase();
  
  for (const [keyword, image] of Object.entries(IMAGE_MAP)) {
    if (searchText.includes(keyword)) {
      return image;
    }
  }
  return null;
}

export default function StudyNotes({ data }) {
  if (!data) return null;

  const { 
    title = "Study Notes",
    sections = [],
    keyPoints = [],
    diagrams = []
  } = data;

  const matchedImage = findMatchingImage(title, sections);

  return (
    <div style={{
      background: "#f5f3ed",
      border: "2px solid #d4c5a9",
      borderRadius: 8,
      padding: "clamp(16px, 3vw, 24px)",
      marginTop: 14,
      fontFamily: "'Caveat', 'Comic Sans MS', cursive",
      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
      animation: "fadeIn 0.4s ease",
      backgroundImage: "repeating-linear-gradient(#f5f3ed 0px, #f5f3ed 29px, #d4c5a9 30px)",
      backgroundSize: "100% 30px",
      position: "relative",
      maxWidth: "100%",
      overflowX: "hidden",
    }}>
      {/* Red margin line */}
      <div style={{
        position: "absolute",
        left: "clamp(20px, 5vw, 40px)",
        top: 0,
        bottom: 0,
        width: 2,
        background: "#e85d75",
      }} />

      {/* Title */}
      <div style={{
        marginLeft: "clamp(10px, 3vw, 20px)",
        marginBottom: "clamp(12px, 2vw, 20px)",
        paddingBottom: 10,
        borderBottom: "3px solid #2c3e50",
      }}>
        <h2 style={{
          fontSize: "clamp(20px, 4vw, 28px)",
          fontWeight: 700,
          color: "#2c3e50",
          margin: 0,
          textDecoration: "underline",
          textDecorationColor: "#3498db",
          textDecorationThickness: 3,
          wordWrap: "break-word",
        }}>
          {title}
        </h2>
      </div>

      {/* Matched Image Display */}
      {matchedImage && (
        <div style={{
          marginLeft: "clamp(10px, 3vw, 20px)",
          marginBottom: 20,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}>
          <img 
            src={matchedImage} 
            alt={title}
            style={{
              maxWidth: "100%",
              width: "clamp(250px, 80vw, 500px)",
              height: "auto",
              borderRadius: 8,
              border: "3px solid #3498db",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
              objectFit: "contain",
            }}
          />
        </div>
      )}

      {/* Main Content */}
      <div style={{ marginLeft: "clamp(10px, 3vw, 20px)" }}>
        
        {/* Sections */}
        {sections.map((section, i) => (
          <div key={i} style={{ marginBottom: "clamp(16px, 3vw, 24px)" }}>
            {/* Section Title */}
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "clamp(6px, 2vw, 10px)",
              marginBottom: 12,
              flexWrap: "wrap",
            }}>
              <div style={{
                width: "clamp(28px, 5vw, 32px)",
                height: "clamp(28px, 5vw, 32px)",
                borderRadius: "50%",
                background: section.color || "#3498db",
                color: "white",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "clamp(14px, 3vw, 18px)",
                fontWeight: 700,
                flexShrink: 0,
              }}>
                {i + 1}
              </div>
              <h3 style={{
                fontSize: "clamp(18px, 3.5vw, 22px)",
                fontWeight: 700,
                color: "#2c3e50",
                margin: 0,
                textDecoration: "underline",
                textDecorationStyle: "wavy",
                wordWrap: "break-word",
                flex: 1,
                minWidth: 0,
              }}>
                {section.title}
              </h3>
            </div>

            {/* Section Content */}
            {section.points && section.points.length > 0 && (
              <div style={{ marginLeft: "clamp(20px, 5vw, 45px)", marginBottom: 12 }}>
                {section.points.map((point, j) => (
                  <div key={j} style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "clamp(6px, 2vw, 10px)",
                    marginBottom: 8,
                    fontSize: "clamp(15px, 3vw, 18px)",
                    lineHeight: 1.6,
                    color: "#34495e",
                    wordWrap: "break-word",
                  }}>
                    <span style={{ color: section.color || "#3498db", fontSize: 12, marginTop: 6, flexShrink: 0 }}>●</span>
                    <span style={{ flex: 1, minWidth: 0 }}>{point}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Section Diagram */}
            {section.diagram && (
              <div style={{
                marginLeft: "clamp(20px, 5vw, 45px)",
                marginTop: 12,
                padding: "clamp(12px, 2vw, 16px)",
                background: "white",
                border: `2px dashed ${section.color || "#3498db"}`,
                borderRadius: 8,
                overflowX: "auto",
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
            padding: "clamp(12px, 2vw, 16px)",
            background: "#fff9e6",
            border: "3px solid #f39c12",
            borderRadius: 8,
            position: "relative",
          }}>
            <div style={{
              position: "absolute",
              top: -15,
              left: "clamp(10px, 3vw, 20px)",
              background: "#f39c12",
              color: "white",
              padding: "4px clamp(10px, 2vw, 16px)",
              borderRadius: 20,
              fontSize: "clamp(13px, 2.5vw, 16px)",
              fontWeight: 700,
              whiteSpace: "nowrap",
            }}>
              ⭐ Key Points
            </div>
            <div style={{ marginTop: 10 }}>
              {keyPoints.map((point, i) => (
                <div key={i} style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "clamp(6px, 2vw, 10px)",
                  marginBottom: 8,
                  fontSize: "clamp(14px, 2.8vw, 17px)",
                  color: "#7f5f00",
                  fontWeight: 600,
                  wordWrap: "break-word",
                }}>
                  <span style={{ color: "#f39c12", flexShrink: 0 }}>★</span>
                  <span style={{ flex: 1, minWidth: 0 }}>{point}</span>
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
    // Check if we have a matching image for this diagram
    const diagramTitle = (data.title || "").toLowerCase();
    const labels = data.labels || [];
    let matchedImage = null;
    
    // Try to match based on title or labels
    const searchText = (diagramTitle + " " + labels.join(" ")).toLowerCase();
    
    for (const [keyword, image] of Object.entries(IMAGE_MAP)) {
      if (searchText.includes(keyword)) {
        matchedImage = image;
        break;
      }
    }

    // If we have a real image, show it with labels below (no SVG overlay)
    if (matchedImage) {
      return (
        <div style={{ 
          display: "flex", 
          flexDirection: "column", 
          alignItems: "center",
          gap: 16,
          width: "100%",
        }}>
          {/* Real labeled image */}
          <img 
            src={matchedImage} 
            alt={data.title || "Diagram"}
            style={{
              maxWidth: "100%",
              width: "100%",
              height: "auto",
              borderRadius: 8,
              border: `3px solid ${color}`,
              objectFit: "contain",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            }}
          />
          
          {/* Labels as badges below the image */}
          {labels.length > 0 && (
            <div style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              justifyContent: "center",
              marginTop: 8,
              width: "100%",
            }}>
              {labels.map((label, i) => (
                <div key={i} style={{
                  padding: "6px 14px",
                  background: color,
                  color: "white",
                  borderRadius: 20,
                  fontSize: "clamp(12px, 2.2vw, 14px)",
                  fontWeight: 600,
                  fontFamily: "Arial, sans-serif",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
                }}>
                  {label}
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    // Fallback: No image found, don't show anything (or show a message)
    return (
      <div style={{
        padding: 20,
        textAlign: "center",
        color: "#7f8c8d",
        fontSize: 14,
        fontFamily: "Arial, sans-serif",
      }}>
        <div style={{ fontSize: 32, marginBottom: 10 }}>🖼️</div>
        <div>Diagram not available</div>
        {labels.length > 0 && (
          <div style={{ marginTop: 12, fontSize: 12 }}>
            Parts: {labels.join(", ")}
          </div>
        )}
      </div>
    );
  }

  // Flow/cycle diagram (like water cycle, blood flow)
  if (type === "cycle") {
    // Check if we have a matching image
    const cycleTitle = (data.title || "").toLowerCase();
    const steps = data.steps || [];
    const searchText = (cycleTitle + " " + steps.join(" ")).toLowerCase();
    let matchedImage = null;
    
    for (const [keyword, image] of Object.entries(IMAGE_MAP)) {
      if (searchText.includes(keyword)) {
        matchedImage = image;
        break;
      }
    }

    // If we have a real image, show it
    if (matchedImage) {
      return (
        <div style={{ 
          display: "flex", 
          flexDirection: "column", 
          alignItems: "center",
          gap: 16,
          width: "100%",
        }}>
          <img 
            src={matchedImage} 
            alt={data.title || "Cycle Diagram"}
            style={{
              maxWidth: "100%",
              width: "100%",
              height: "auto",
              borderRadius: 8,
              border: `3px solid ${color}`,
              objectFit: "contain",
              boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            }}
          />
          
          {/* Steps as numbered badges */}
          {steps.length > 0 && (
            <div style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              justifyContent: "center",
              marginTop: 8,
              width: "100%",
            }}>
              {steps.map((step, i) => (
                <div key={i} style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 12px",
                  background: "white",
                  border: `2px solid ${color}`,
                  borderRadius: 20,
                  fontSize: "clamp(11px, 2vw, 13px)",
                  fontWeight: 600,
                  fontFamily: "Arial, sans-serif",
                  color: "#2c3e50",
                }}>
                  <span style={{
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    background: color,
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 11,
                    flexShrink: 0,
                  }}>
                    {i + 1}
                  </span>
                  {step}
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    // Fallback: Draw SVG cycle if no image
    return (
      <svg width="100%" height="250" viewBox="0 0 400 250" style={{ maxWidth: "100%" }}>
        {steps.map((step, i) => {
          const angle = (i / steps.length) * 2 * Math.PI - Math.PI / 2;
          const x = 200 + Math.cos(angle) * 100;
          const y = 125 + Math.sin(angle) * 80;
          const nextAngle = ((i + 1) / steps.length) * 2 * Math.PI - Math.PI / 2;
          const nextX = 200 + Math.cos(nextAngle) * 100;
          const nextY = 125 + Math.sin(nextAngle) * 80;
          
          return (
            <g key={i}>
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
        gridTemplateColumns: `repeat(auto-fit, minmax(clamp(120px, 30vw, 200px), 1fr))`,
        gap: 2,
        background: color,
        padding: 2,
        borderRadius: 4,
      }}>
        {data.columns && data.columns.map((col, i) => (
          <div key={i} style={{
            background: "white",
            padding: "clamp(8px, 2vw, 12px)",
            fontSize: "clamp(12px, 2.2vw, 14px)",
            fontFamily: "Arial, sans-serif",
            wordWrap: "break-word",
          }}>
            <div style={{ fontWeight: 700, marginBottom: 8, color }}>{col.title}</div>
            {col.points && col.points.map((point, j) => (
              <div key={j} style={{ marginBottom: 4, fontSize: "clamp(11px, 2vw, 13px)" }}>• {point}</div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  return null;
}
