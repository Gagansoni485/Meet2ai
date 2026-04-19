// components/MessageBubble.jsx
import React, { useState } from "react";
import ConceptMap from "./viz/ConceptMap";
import CodeDryRun from "./viz/CodeDryRun";
import MathViz    from "./viz/MathViz";
import FlowViz    from "./viz/FlowViz";
import StudyNotes from "./viz/StudyNotes";

// ── Minimal Markdown renderer (no external deps) ─────────────────
function renderInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**"))
      return <strong key={i} style={{ color:"white", fontWeight:600 }}>{part.slice(2,-2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*"))
      return <em key={i} style={{ color:"var(--cyan)", fontStyle:"italic" }}>{part.slice(1,-1)}</em>;
    if (part.startsWith("`") && part.endsWith("`"))
      return <code key={i} style={{
        fontFamily:"var(--f-mono)", fontSize:"0.88em",
        background:"rgba(59,130,246,0.14)", padding:"1px 7px",
        borderRadius:4, color:"#93c5fd",
      }}>{part.slice(1,-1)}</code>;
    return part;
  });
}

function MDText({ text, isHindi }) {
  if (!text) return null;
  const lines = text.split("\n");

  return (
    <div style={{
      fontFamily: isHindi ? "var(--f-hindi)" : "var(--f-body)",
      fontSize: 13.5, lineHeight: 1.72, color: "var(--t1)",
    }}>
      {lines.map((line, i) => {
        // Headings
        if (line.startsWith("### ")) return <h3 key={i} style={{ fontFamily:"var(--f-display)", fontSize:15, fontWeight:700, color:"var(--blue-l)", margin:"12px 0 4px" }}>{line.slice(4)}</h3>;
        if (line.startsWith("## ")) return <h2 key={i} style={{ fontFamily:"var(--f-display)", fontSize:17, fontWeight:700, color:"var(--blue-l)", margin:"14px 0 5px" }}>{line.slice(3)}</h2>;
        if (line.startsWith("# "))  return <h1 key={i} style={{ fontFamily:"var(--f-display)", fontSize:20, fontWeight:800, color:"var(--blue-l)", margin:"16px 0 6px" }}>{line.slice(2)}</h1>;

        // Code block start/end (basic)
        if (line.startsWith("```")) return null;

        // Bullet
        if (line.match(/^[-•*] /)) return (
          <div key={i} style={{ display:"flex", gap:8, padding:"2px 0" }}>
            <span style={{ color:"var(--cyan)", marginTop:3, fontSize:10 }}>▸</span>
            <span>{renderInline(line.slice(2))}</span>
          </div>
        );

        // Numbered list
        const numMatch = line.match(/^(\d+)\.\s(.+)/);
        if (numMatch) return (
          <div key={i} style={{ display:"flex", gap:8, padding:"2px 0" }}>
            <span style={{ color:"var(--amber)", minWidth:22, textAlign:"right", fontFamily:"var(--f-mono)", fontSize:12 }}>{numMatch[1]}.</span>
            <span>{renderInline(numMatch[2])}</span>
          </div>
        );

        // Horizontal rule
        if (line.match(/^---+$/)) return <hr key={i} style={{ border:"none", borderTop:"1px solid var(--border-dim)", margin:"8px 0" }} />;

        // Empty line
        if (!line.trim()) return <div key={i} style={{ height:6 }} />;

        return <p key={i} style={{ margin:"2px 0" }}>{renderInline(line)}</p>;
      })}
    </div>
  );
}

// ── Visualization dispatcher ──────────────────────────────────────
function Visualization({ data }) {
  if (!data?.type) return null;
  switch (data.type) {
    case "concept":    return <ConceptMap data={data} />;
    case "code":       return <CodeDryRun data={data} />;
    case "math":       return <MathViz    data={data} />;
    case "flow":       return <FlowViz    data={data} />;
    case "studynotes": return <StudyNotes data={data} />;
    default:           return null;
  }
}

// ── Summary Notes ─────────────────────────────────────────────────
function SummaryNotes({ notes }) {
  if (!notes || notes.length === 0) return null;

  return (
    <div style={{
      background: "linear-gradient(135deg, rgba(139,92,246,0.1), rgba(59,130,246,0.05))",
      border: "1px solid rgba(139,92,246,0.3)",
      borderRadius: 12,
      padding: "16px 20px",
      animation: "fadeIn 0.4s ease",
    }}>
      {/* Header */}
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        marginBottom: 12,
        paddingBottom: 10,
        borderBottom: "1px solid rgba(139,92,246,0.2)",
      }}>
        <span style={{ fontSize: 20 }}>📝</span>
        <span style={{
          fontFamily: "var(--f-display)",
          fontSize: 14,
          fontWeight: 700,
          color: "#a78bfa",
          letterSpacing: 1,
          textTransform: "uppercase",
        }}>
          Quick Notes
        </span>
      </div>

      {/* Notes Grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
        gap: 12,
      }}>
        {notes.map((note, i) => (
          <div
            key={i}
            style={{
              background: "rgba(0,0,0,0.2)",
              border: "1px solid rgba(139,92,246,0.2)",
              borderRadius: 8,
              padding: "12px 14px",
              animation: `fadeIn 0.3s ease ${i * 0.1}s both`,
            }}
          >
            {/* Note Title */}
            {note.title && (
              <div style={{
                fontFamily: "var(--f-display)",
                fontSize: 13,
                fontWeight: 700,
                color: "#c4b5fd",
                marginBottom: 8,
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}>
                {note.emoji && <span>{note.emoji}</span>}
                {note.title}
              </div>
            )}

            {/* Note Points */}
            <div style={{
              display: "flex",
              flexDirection: "column",
              gap: 6,
            }}>
              {note.points.map((point, j) => (
                <div
                  key={j}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 8,
                    fontSize: 12,
                    lineHeight: 1.5,
                    color: "var(--t2)",
                  }}
                >
                  <span style={{
                    color: "#8b5cf6",
                    fontSize: 8,
                    marginTop: 4,
                  }}>●</span>
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Collapsible Section Button ────────────────────────────────────
function SectionButton({ icon, label, isOpen, onClick, color = "#3b82f6" }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        padding: "12px 18px",
        background: isOpen 
          ? `linear-gradient(135deg, ${color}20, ${color}10)`
          : "var(--bg-3)",
        border: `1px solid ${isOpen ? color + "60" : "var(--border-dim)"}`,
        borderRadius: 10,
        cursor: "pointer",
        transition: "all 0.3s ease",
        fontFamily: "var(--f-display)",
        fontSize: 14,
        fontWeight: 600,
        color: isOpen ? color : "var(--t2)",
        marginTop: 12,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = `linear-gradient(135deg, ${color}20, ${color}10)`;
        e.currentTarget.style.borderColor = color + "60";
        e.currentTarget.style.transform = "translateX(4px)";
      }}
      onMouseLeave={(e) => {
        if (!isOpen) {
          e.currentTarget.style.background = "var(--bg-3)";
          e.currentTarget.style.borderColor = "var(--border-dim)";
        }
        e.currentTarget.style.transform = "translateX(0)";
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 18 }}>{icon}</span>
        <span>{label}</span>
      </div>
      <span style={{
        fontSize: 12,
        transition: "transform 0.3s ease",
        transform: isOpen ? "rotate(90deg)" : "rotate(0deg)",
      }}>
        ▶
      </span>
    </button>
  );
}

// ── Main bubble ──────────────────────────────────────────────────
export default function MessageBubble({ msg, voice }) {
  const isUser  = msg.role === "user";
  const isHindi = msg.language === "hi";

  // State for collapsible sections
  const [showDryRun, setShowDryRun] = useState(false);
  const [showExamples, setShowExamples] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [showConceptMap, setShowConceptMap] = useState(false);

  // Stop voice when any section is closed
  const handleSectionToggle = (currentState, setter) => {
    if (currentState && voice) {
      voice.stopAll(); // Stop voice when closing a section
    }
    setter(!currentState);
  };

  // Determine what sections to show based on visualization type
  const hasCodeViz = msg.visualization?.type === "code";
  const hasMathViz = msg.visualization?.type === "math";
  const hasFlowViz = msg.visualization?.type === "flow";
  const hasStudyNotes = msg.visualization?.type === "studynotes";
  const hasConceptMap = msg.secondaryVisualization?.type === "concept";
  const hasNotes = msg.notes && msg.notes.length > 0;

  return (
    <div style={{
      display: "flex",
      justifyContent: isUser ? "flex-end" : "flex-start",
      alignItems: "flex-start",
      gap: 10,
      marginBottom: 26,
      animation: "fadeUp 0.35s ease",
    }}>
      {/* AI avatar */}
      {!isUser && (
        <div style={{
          width: 34, height: 34, borderRadius: "50%", flexShrink: 0,
          background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: "var(--f-display)", fontWeight: 800, fontSize: 14,
          color: "white", marginTop: 2,
          boxShadow: "0 0 16px rgba(59,130,246,0.3)",
        }}>A</div>
      )}

      <div style={{ maxWidth: "80%", minWidth: 60 }}>
        {/* Main Explanation Bubble */}
        <div style={{
          background: isUser
            ? "linear-gradient(135deg, #152856, #1e3a8a)"
            : "var(--bg-4)",
          border: `1px solid ${isUser ? "#1e3a8a" : "var(--border-dim)"}`,
          borderRadius: isUser ? "18px 4px 18px 18px" : "4px 18px 18px 18px",
          padding: "13px 17px",
        }}>
          {isUser
            ? <p style={{
                color:"#dbeafe", fontSize:14, lineHeight:1.65, margin:0,
                fontFamily: isHindi ? "var(--f-hindi)" : "var(--f-body)",
              }}>{msg.content}</p>
            : <MDText text={msg.display || msg.content} isHindi={isHindi} />
          }
        </div>

        {/* Call-to-action hint for interactive sections */}
        {!isUser && (hasCodeViz || hasMathViz || hasFlowViz || hasStudyNotes || hasConceptMap || hasNotes) && (
          <div style={{
            marginTop: 12,
            padding: "10px 14px",
            background: "rgba(59,130,246,0.08)",
            border: "1px solid rgba(59,130,246,0.2)",
            borderRadius: 10,
            fontSize: 12,
            color: "var(--t2)",
            fontFamily: "var(--f-body)",
            animation: "fadeIn 0.4s ease 0.3s both",
          }}>
            💡 <span style={{ color: "var(--blue-l)", fontWeight: 600 }}>Click the buttons below</span> to explore detailed examples, step-by-step execution, and visual diagrams.
          </div>
        )}

        {/* Interactive Sections for AI messages */}
        {!isUser && (
          <div style={{ marginTop: 8 }}>
            
            {/* Dry Run / Code Execution Section */}
            {hasCodeViz && (
              <>
                <SectionButton
                  icon="🔍"
                  label="Show Dry Run & Execution"
                  isOpen={showDryRun}
                  onClick={() => handleSectionToggle(showDryRun, setShowDryRun)}
                  color="#f59e0b"
                />
                {showDryRun && (
                  <div style={{
                    marginTop: 12,
                    animation: "fadeIn 0.3s ease",
                  }}>
                    {/* Explanation header */}
                    <div style={{
                      padding: "12px 16px",
                      background: "rgba(245,158,11,0.1)",
                      border: "1px solid rgba(245,158,11,0.3)",
                      borderRadius: "10px 10px 0 0",
                      marginBottom: -1,
                    }}>
                      <div style={{
                        fontFamily: "var(--f-display)",
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#fbbf24",
                        marginBottom: 6,
                      }}>
                        📋 Step-by-Step Code Execution
                      </div>
                      <div style={{
                        fontSize: 12,
                        color: "var(--t2)",
                        lineHeight: 1.6,
                      }}>
                        Let's walk through this code line by line. Watch how variables change in memory, see the call stack in action, and observe the output as each line executes.
                      </div>
                    </div>
                    <Visualization data={msg.visualization} />
                  </div>
                )}
              </>
            )}

            {/* Math Visualization Section */}
            {hasMathViz && (
              <>
                <SectionButton
                  icon="∑"
                  label="Show Step-by-Step Solution"
                  isOpen={showDryRun}
                  onClick={() => handleSectionToggle(showDryRun, setShowDryRun)}
                  color="#8b5cf6"
                />
                {showDryRun && (
                  <div style={{
                    marginTop: 12,
                    animation: "fadeIn 0.3s ease",
                  }}>
                    {/* Explanation header */}
                    <div style={{
                      padding: "12px 16px",
                      background: "rgba(139,92,246,0.1)",
                      border: "1px solid rgba(139,92,246,0.3)",
                      borderRadius: "10px 10px 0 0",
                      marginBottom: -1,
                    }}>
                      <div style={{
                        fontFamily: "var(--f-display)",
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#a78bfa",
                        marginBottom: 6,
                      }}>
                        🧮 Mathematical Solution
                      </div>
                      <div style={{
                        fontSize: 12,
                        color: "var(--t2)",
                        lineHeight: 1.6,
                      }}>
                        Follow along as we solve this problem step by step. Each step shows the mathematical operations and transformations clearly.
                      </div>
                    </div>
                    <Visualization data={msg.visualization} />
                  </div>
                )}
              </>
            )}

            {/* Flow Visualization Section */}
            {hasFlowViz && (
              <>
                <SectionButton
                  icon="🔀"
                  label="Show Process Flow"
                  isOpen={showDryRun}
                  onClick={() => handleSectionToggle(showDryRun, setShowDryRun)}
                  color="#06b6d4"
                />
                {showDryRun && (
                  <div style={{
                    marginTop: 12,
                    animation: "fadeIn 0.3s ease",
                  }}>
                    {/* Explanation header */}
                    <div style={{
                      padding: "12px 16px",
                      background: "rgba(6,182,212,0.1)",
                      border: "1px solid rgba(6,182,212,0.3)",
                      borderRadius: "10px 10px 0 0",
                      marginBottom: -1,
                    }}>
                      <div style={{
                        fontFamily: "var(--f-display)",
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#22d3ee",
                        marginBottom: 6,
                      }}>
                        🔄 Algorithm Flow
                      </div>
                      <div style={{
                        fontSize: 12,
                        color: "var(--t2)",
                        lineHeight: 1.6,
                      }}>
                        This flowchart shows how the algorithm makes decisions and processes data. Follow the arrows to understand the logic flow.
                      </div>
                    </div>
                    <Visualization data={msg.visualization} />
                  </div>
                )}
              </>
            )}

            {/* Study Notes Visualization Section */}
            {hasStudyNotes && (
              <>
                <SectionButton
                  icon="📓"
                  label="Show Detailed Study Notes"
                  isOpen={showExamples}
                  onClick={() => handleSectionToggle(showExamples, setShowExamples)}
                  color="#10b981"
                />
                {showExamples && (
                  <div style={{
                    marginTop: 12,
                    animation: "fadeIn 0.3s ease",
                  }}>
                    {/* Explanation header */}
                    <div style={{
                      padding: "12px 16px",
                      background: "rgba(16,185,129,0.1)",
                      border: "1px solid rgba(16,185,129,0.3)",
                      borderRadius: "10px 10px 0 0",
                      marginBottom: -1,
                    }}>
                      <div style={{
                        fontFamily: "var(--f-display)",
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#34d399",
                        marginBottom: 6,
                      }}>
                        📚 Detailed Examples & Diagrams
                      </div>
                      <div style={{
                        fontSize: 12,
                        color: "var(--t2)",
                        lineHeight: 1.6,
                      }}>
                        Here are comprehensive study notes with labeled diagrams, real-world examples, and key points to help you master this topic.
                      </div>
                    </div>
                    <Visualization data={msg.visualization} />
                  </div>
                )}
              </>
            )}

            {/* Concept Map Section */}
            {hasConceptMap && (
              <>
                <SectionButton
                  icon="🧠"
                  label="Show Concept Map"
                  isOpen={showConceptMap}
                  onClick={() => handleSectionToggle(showConceptMap, setShowConceptMap)}
                  color="#3b82f6"
                />
                {showConceptMap && (
                  <div style={{
                    marginTop: 12,
                    animation: "fadeIn 0.3s ease",
                  }}>
                    {/* Explanation header */}
                    <div style={{
                      padding: "12px 16px",
                      background: "rgba(59,130,246,0.1)",
                      border: "1px solid rgba(59,130,246,0.3)",
                      borderRadius: "10px 10px 0 0",
                      marginBottom: -1,
                    }}>
                      <div style={{
                        fontFamily: "var(--f-display)",
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#60a5fa",
                        marginBottom: 6,
                      }}>
                        🗺️ Visual Concept Relationships
                      </div>
                      <div style={{
                        fontSize: 12,
                        color: "var(--t2)",
                        lineHeight: 1.6,
                      }}>
                        This concept map shows how different ideas connect. Follow the arrows to see relationships and understand the bigger picture.
                      </div>
                    </div>
                    <Visualization data={msg.secondaryVisualization} />
                  </div>
                )}
              </>
            )}

            {/* Quick Notes Section */}
            {hasNotes && (
              <>
                <SectionButton
                  icon="📝"
                  label="Show Quick Notes"
                  isOpen={showNotes}
                  onClick={() => handleSectionToggle(showNotes, setShowNotes)}
                  color="#8b5cf6"
                />
                {showNotes && (
                  <div style={{
                    marginTop: 12,
                    animation: "fadeIn 0.3s ease",
                  }}>
                    {/* Explanation header */}
                    <div style={{
                      padding: "12px 16px",
                      background: "rgba(139,92,246,0.1)",
                      border: "1px solid rgba(139,92,246,0.3)",
                      borderRadius: "10px 10px 0 0",
                      marginBottom: -1,
                    }}>
                      <div style={{
                        fontFamily: "var(--f-display)",
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#a78bfa",
                        marginBottom: 6,
                      }}>
                        ⚡ Quick Reference Notes
                      </div>
                      <div style={{
                        fontSize: 12,
                        color: "var(--t2)",
                        lineHeight: 1.6,
                      }}>
                        Crisp, bite-sized notes for quick revision. Perfect for last-minute review or as a cheat sheet.
                      </div>
                    </div>
                    <SummaryNotes notes={msg.notes} />
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Meta line */}
        <div style={{
          display: "flex", gap: 8, alignItems: "center",
          marginTop: 8, paddingLeft: 4,
          justifyContent: isUser ? "flex-end" : "flex-start",
        }}>
          <span style={{
            color: "var(--t3)", fontSize: 10,
            fontFamily: "var(--f-mono)",
          }}>
            {isHindi ? "🇮🇳 hi" : "🇬🇧 en"} ·{" "}
            {new Date(msg.timestamp).toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" })}
          </span>
          {msg.model && (
            <span style={{
              background: "rgba(59,130,246,0.1)",
              border: "1px solid rgba(59,130,246,0.2)",
              borderRadius: 10, padding: "1px 7px",
              fontSize: 9, color: "var(--blue)", fontFamily: "var(--f-mono)",
            }}>
              {msg.model.split(".")[1]?.split("-")[0] || "claude"}
            </span>
          )}
        </div>
      </div>

      {/* User avatar */}
      {isUser && (
        <div style={{
          width: 34, height: 34, borderRadius: "50%", flexShrink: 0,
          background: "linear-gradient(135deg, #1e3a8a, #3b82f6)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 16, marginTop: 2,
        }}>👤</div>
      )}
    </div>
  );
}
