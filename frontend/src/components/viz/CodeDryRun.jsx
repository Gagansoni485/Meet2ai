// components/viz/CodeDryRun.jsx
import React, { useState, useEffect, useCallback } from "react";

// Lightweight syntax highlighter
const KEYWORDS = {
  python: ["def","return","if","else","elif","for","while","in","import","from","class","True","False","None","and","or","not","range","print","len","break","continue","pass","lambda","yield","async","await","with","as","try","except","finally","raise","is","del","global","nonlocal"],
  javascript: ["const","let","var","function","return","if","else","for","while","class","import","export","default","new","this","true","false","null","undefined","async","await","of","in","typeof","instanceof","break","continue","switch","case","throw","try","catch","finally","delete","void","yield"],
  java: ["public","private","protected","static","void","int","String","boolean","double","float","long","class","return","if","else","for","while","new","this","true","false","null","import","package","extends","implements","interface","abstract","final","throws","try","catch","finally","super"],
  cpp: ["int","void","return","if","else","for","while","class","public","private","include","cout","cin","endl","true","false","nullptr","auto","const","new","delete","bool","string","vector","using","namespace","std","char","double","float","long","short","struct","typedef"],
};

function highlightLine(line, lang, isActive) {
  const kw = KEYWORDS[lang] || KEYWORDS.javascript;
  if (!line.trim()) return [{ text: line, color: "#3d4450" }];

  const tokens = [];
  const regex = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\/\/.*$|#.*$|\b\w+\b|[^\w\s]+|\s+)/g;
  let match;
  while ((match = regex.exec(line)) !== null) {
    const tok = match[0];
    let color;
    if (/^["'`]/.test(tok) || (tok.startsWith('"') && tok.endsWith('"')))  color = "#86efac";
    else if (/^\/\/|^#/.test(tok.trim()))  color = isActive ? "#9ca3af" : "#4b5563";
    else if (/^-?\d+(\.\d+)?$/.test(tok.trim()))  color = "#fbbf24";
    else if (kw.includes(tok.trim()))  color = isActive ? "#f9a8d4" : "#c084fc";
    else  color = isActive ? "#e2e8f0" : "#94a3b8";
    tokens.push({ text: tok, color });
  }
  return tokens;
}

export default function CodeDryRun({ data }) {
  const [step,    setStep]    = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => { setStep(0); setPlaying(true); }, [data]);

  useEffect(() => {
    if (!playing || !data?.steps || step >= data.steps.length - 1) {
      if (step >= (data?.steps?.length ?? 0) - 1) setPlaying(false);
      return;
    }
    const t = setTimeout(() => setStep((s) => s + 1), 1900);
    return () => clearTimeout(t);
  }, [playing, step, data]);

  if (!data?.steps?.length) return null;
  const { steps, fullCode = "", title = "", language = "javascript", memoryDiagram } = data;
  const current = steps[Math.min(step, steps.length - 1)];
  const codeLines = fullCode.split("\n");

  const go = useCallback((n) => { setStep(n); setPlaying(false); }, []);

  const TAG = { python:"py", javascript:"js", java:"java", cpp:"cpp", typescript:"ts", rust:"rs" };

  return (
    <div style={{
      background: "#0b1117",
      border: "1px solid #1e2d3d",
      borderRadius: "var(--radius)",
      overflow: "hidden",
      marginTop: 14,
      animation: "fadeIn 0.4s ease",
    }}>
      {/* ── Window bar ── */}
      <div style={{
        display: "flex", alignItems: "center", gap: 10,
        padding: "9px 16px",
        background: "#111922",
        borderBottom: "1px solid #1e2d3d",
      }}>
        <div style={{ display: "flex", gap: 6 }}>
          {["#ef4444","#f59e0b","#22c55e"].map((c,i)=>(
            <div key={i} style={{ width:11, height:11, borderRadius:"50%", background:c, opacity:0.85 }} />
          ))}
        </div>
        <span style={{ fontFamily:"var(--f-mono)", fontSize:11, color:"#4a6080" }}>
          {title || "code"}.{TAG[language]||"js"}
        </span>
        <span style={{
          marginLeft:6, background:"#1a2a3a", color:"#60a5fa",
          borderRadius:4, padding:"2px 7px", fontSize:10, fontFamily:"var(--f-mono)",
        }}>{language}</span>
        <span style={{
          marginLeft:"auto", fontFamily:"var(--f-mono)", fontSize:10, color:"#4a6080",
        }}>STEP {step+1} / {steps.length}</span>
      </div>

      {/* ── Split view ── */}
      <div style={{ display:"flex" }}>

        {/* Left: Code panel */}
        <div style={{
          flex:"1 1 56%", borderRight:"1px solid #1e2d3d",
          padding:"14px 0", overflowX:"auto", overflowY:"auto", maxHeight:360,
        }}>
          {codeLines.map((line, li) => {
            const lineNum  = li + 1;
            const isActive = current.lineNumbers?.includes(lineNum);
            const tokens   = highlightLine(line, language, isActive);

            return (
              <div key={li} style={{
                display:"flex", gap:0,
                paddingLeft:0, paddingRight:12,
                background: isActive ? current.highlight + "18" : "transparent",
                borderLeft: isActive ? `3px solid ${current.highlight}` : "3px solid transparent",
                transition:"all 0.35s ease",
                minHeight:22,
              }}>
                <span style={{
                  minWidth:38, textAlign:"right", paddingRight:14,
                  color: isActive ? "#4a6080" : "#2d3d4d",
                  fontFamily:"var(--f-mono)", fontSize:12, lineHeight:"22px",
                  userSelect:"none", flexShrink:0,
                }}>{lineNum}</span>
                <code style={{ fontFamily:"var(--f-mono)", fontSize:12, lineHeight:"22px", whiteSpace:"pre" }}>
                  {tokens.map((tok,ti)=>(
                    <span key={ti} style={{ color:tok.color }}>{tok.text}</span>
                  ))}
                </code>
                {isActive && (
                  <span style={{
                    marginLeft:"auto", paddingLeft:12,
                    fontFamily:"var(--f-mono)", fontSize:9.5,
                    color: current.highlight, fontStyle:"italic",
                    whiteSpace:"nowrap", lineHeight:"22px",
                  }}>← {current.action}</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Right: State panel */}
        <div style={{
          flex:"0 0 44%", display:"flex", flexDirection:"column",
          overflowY:"auto", maxHeight:360,
        }}>
          {/* Call stack */}
          {current.callStack?.length > 0 && (
            <div style={{ padding:"12px 14px", borderBottom:"1px solid #1e2d3d" }}>
              <div style={{ fontSize:9.5, color:"#60a5fa", fontFamily:"var(--f-mono)", letterSpacing:2, marginBottom:7 }}>CALL STACK</div>
              {[...current.callStack].reverse().map((frame,i)=>(
                <div key={i} style={{
                  background: i===0 ? "#0e2040":"#0b1420",
                  border:`1px solid ${i===0?"#2a4f7a":"#1e2d3d"}`,
                  borderRadius:6, padding:"4px 10px", marginBottom:3,
                  fontFamily:"var(--f-mono)", fontSize:11,
                  color: i===0?"#93c5fd":"#4a6080",
                  animation: i===0?"stepIn 0.25s ease":"none",
                }}>{frame}</div>
              ))}
            </div>
          )}

          {/* Memory heap */}
          <div style={{ padding:"12px 14px", flex:1, borderBottom:"1px solid #1e2d3d" }}>
            <div style={{ fontSize:9.5, color:"#60a5fa", fontFamily:"var(--f-mono)", letterSpacing:2, marginBottom:7 }}>MEMORY</div>
            {Object.entries(current.memory||{}).length===0
              ? <div style={{ color:"#2d3d4d", fontSize:11, fontStyle:"italic" }}>— empty —</div>
              : Object.entries(current.memory).map(([k,v])=>{
                  const valColor = typeof v==="string"?"#86efac":typeof v==="boolean"?"#f9a8d4":Array.isArray(v)?"#fbbf24":"#93c5fd";
                  return (
                    <div key={k} style={{
                      display:"flex", justifyContent:"space-between", alignItems:"center",
                      padding:"5px 10px", borderRadius:6,
                      background:"#080e18", border:"1px solid #1a2a3a", marginBottom:4,
                      animation:"stepIn 0.25s ease",
                    }}>
                      <span style={{ color:"#fbbf24", fontFamily:"var(--f-mono)", fontSize:11 }}>{k}</span>
                      <span style={{
                        color:valColor, fontFamily:"var(--f-mono)", fontSize:11,
                        background:"#111922", padding:"1px 8px", borderRadius:4,
                        maxWidth:120, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap",
                      }}>{JSON.stringify(v)}</span>
                    </div>
                  );
                })
            }
          </div>

          {/* Explanation */}
          <div style={{ padding:"12px 14px", borderBottom:"1px solid #1e2d3d" }}>
            <div style={{ fontSize:9.5, color:"#60a5fa", fontFamily:"var(--f-mono)", letterSpacing:2, marginBottom:6 }}>WHAT'S HAPPENING</div>
            <div style={{
              color:"var(--t1)", fontSize:12.5, lineHeight:1.65,
              animation:"stepIn 0.3s ease",
            }}>{current.explanation}</div>
          </div>

          {/* Output */}
          {current.output && (
            <div style={{ padding:"10px 14px" }}>
              <div style={{ fontSize:9.5, color:"#22c55e", fontFamily:"var(--f-mono)", letterSpacing:2, marginBottom:5 }}>OUTPUT</div>
              <div style={{
                fontFamily:"var(--f-mono)", fontSize:12,
                color:"#86efac", background:"#050e0a",
                padding:"7px 10px", borderRadius:6, border:"1px solid #1a3d28",
                animation:"stepIn 0.3s ease",
              }}>{current.output}</div>
            </div>
          )}
        </div>
      </div>

      {/* ── Controls ── */}
      <div style={{
        display:"flex", alignItems:"center", gap:8,
        padding:"10px 16px",
        borderTop:"1px solid #1e2d3d",
        background:"#0b1117",
      }}>
        <Btn onClick={()=>go(0)}          label="↺ Restart" />
        <Btn onClick={()=>go(Math.max(0,step-1))}  label="‹ Prev" disabled={step===0} />
        <Btn
          onClick={()=>setPlaying(p=>!p)}
          label={playing?"⏸ Pause":"▶ Play"}
          active={playing}
        />
        <Btn onClick={()=>go(Math.min(steps.length-1,step+1))} label="Next ›" disabled={step===steps.length-1} />

        {/* Progress */}
        <div style={{ flex:1, height:4, background:"#1a2a3a", borderRadius:4, overflow:"hidden", marginLeft:8 }}>
          <div style={{
            height:"100%", borderRadius:4,
            background:"linear-gradient(90deg, var(--blue), var(--violet))",
            width:`${((step+1)/steps.length)*100}%`,
            transition:"width 0.35s ease",
          }} />
        </div>
      </div>

      {/* ── Memory Diagram (if provided) ── */}
      {memoryDiagram && (
        <div style={{
          padding:"20px",
          borderTop:"1px solid #1e2d3d",
          background:"#0b1117",
        }}>
          <div style={{
            fontSize:11, color:"#60a5fa", fontFamily:"var(--f-mono)",
            letterSpacing:2, marginBottom:14, textTransform:"uppercase"
          }}>
            {memoryDiagram.title || "Memory Structure Visualization"}
          </div>
          <MemoryDiagram data={memoryDiagram} />
        </div>
      )}
    </div>
  );
}

// Simple memory diagram renderer using concept map style
function MemoryDiagram({ data }) {
  if (!data?.nodes) return null;
  
  return (
    <svg width="100%" height="400" style={{ background:"#050a0f", borderRadius:8, border:"1px solid #1e2d3d" }}>
      {/* Edges */}
      {data.edges?.map((edge, i) => {
        const from = data.nodes.find(n => n.id === edge.from);
        const to = data.nodes.find(n => n.id === edge.to);
        if (!from || !to) return null;
        
        return (
          <g key={i}>
            <line
              x1={from.x} y1={from.y}
              x2={to.x} y2={to.y}
              stroke="#3b82f6"
              strokeWidth="2"
              markerEnd="url(#arrowhead)"
            />
            <text
              x={(from.x + to.x) / 2}
              y={(from.y + to.y) / 2 - 8}
              fill="#60a5fa"
              fontSize="11"
              fontFamily="var(--f-mono)"
              textAnchor="middle"
            >
              {edge.label}
            </text>
          </g>
        );
      })}
      
      {/* Arrow marker */}
      <defs>
        <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
          <polygon points="0 0, 10 3, 0 6" fill="#3b82f6" />
        </marker>
      </defs>
      
      {/* Nodes */}
      {data.nodes.map((node, i) => (
        <g key={i}>
          <rect
            x={node.x - 60}
            y={node.y - 25}
            width="120"
            height="50"
            rx="8"
            fill={node.color || "#1e3a8a"}
            stroke="#3b82f6"
            strokeWidth="2"
          />
          <text
            x={node.x}
            y={node.y - 5}
            fill="white"
            fontSize="14"
            fontFamily="var(--f-mono)"
            fontWeight="600"
            textAnchor="middle"
          >
            {node.emoji} {node.label}
          </text>
          <text
            x={node.x}
            y={node.y + 12}
            fill="#93c5fd"
            fontSize="10"
            fontFamily="var(--f-body)"
            textAnchor="middle"
          >
            {node.description?.substring(0, 20)}...
          </text>
        </g>
      ))}
    </svg>
  );
}

function Btn({ onClick, label, disabled, active }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      background: active ? "rgba(59,130,246,0.15)" : "rgba(255,255,255,0.03)",
      border:`1px solid ${active?"rgba(59,130,246,0.4)":"#1e2d3d"}`,
      color: disabled ? "#2d3d4d" : active ? "#93c5fd" : "#7fa8d4",
      borderRadius:7, padding:"5px 12px",
      fontFamily:"var(--f-mono)", fontSize:11.5,
      cursor: disabled ? "not-allowed" : "pointer",
      transition:"all 0.15s ease",
      whiteSpace:"nowrap",
    }}>
      {label}
    </button>
  );
}
