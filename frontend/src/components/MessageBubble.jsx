// components/MessageBubble.jsx
import React from "react";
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
      marginTop: 14,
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

// ── Main bubble ──────────────────────────────────────────────────
export default function MessageBubble({ msg }) {
  const isUser  = msg.role === "user";
  const isHindi = msg.language === "hi";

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
        {/* Bubble */}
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

        {/* Primary Visualization (below bubble for AI messages) */}
        {!isUser && <Visualization data={msg.visualization} />}

        {/* Secondary Visualization (concept map for theoretical questions) */}
        {!isUser && msg.secondaryVisualization && (
          <div style={{ marginTop: 16 }}>
            <Visualization data={msg.secondaryVisualization} />
          </div>
        )}

        {/* Summary Notes (below visualizations for AI messages) */}
        {!isUser && <SummaryNotes notes={msg.notes} />}

        {/* Meta line */}
        <div style={{
          display: "flex", gap: 8, alignItems: "center",
          marginTop: 4, paddingLeft: 4,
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
