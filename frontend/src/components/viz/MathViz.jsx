// components/viz/MathViz.jsx
import React, { useState, useEffect, useRef } from "react";

// Renders a LaTeX expression using KaTeX (loaded from CDN in index.html)
function KaTeX({ expr, display = false, color = "var(--t1)" }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current || !expr) return;
    const render = () => {
      try {
        window.katex.render(expr, ref.current, {
          throwOnError: false,
          displayMode: display,
          output: "html",
          trust: false,
        });
      } catch {
        if (ref.current) ref.current.textContent = expr;
      }
    };

    // Wait for KaTeX to load from CDN
    if (window.katex) {
      render();
    } else {
      const poll = setInterval(() => {
        if (window.katex) { render(); clearInterval(poll); }
      }, 200);
      return () => clearInterval(poll);
    }
  }, [expr, display]);

  return (
    <span
      ref={ref}
      style={{ color, fontFamily: display ? "inherit" : "var(--f-mono)" }}
    />
  );
}

export default function MathViz({ data }) {
  const [revealed, setRevealed] = useState(0);

  useEffect(() => {
    setRevealed(0);
    if (!data?.steps?.length) return;
    const total = data.steps.length;
    let i = 0;
    const t = setInterval(() => {
      i++;
      setRevealed(i);
      if (i >= total) clearInterval(t);
    }, 1100);
    return () => clearInterval(t);
  }, [data]);

  if (!data?.steps?.length) return null;
  const { steps, title, finalAnswer, keyFacts = [] } = data;
  const allRevealed = revealed >= steps.length;

  return (
    <div style={{
      background: "linear-gradient(135deg, #0a0618 0%, #0f0c20 60%, #0a0618 100%)",
      border: "1px solid #2a1a5a",
      borderRadius: "var(--radius)",
      overflow: "hidden",
      marginTop: 14,
      animation: "fadeIn 0.4s ease",
    }}>
      {/* Header */}
      <div style={{
        padding: "11px 18px",
        background: "rgba(139,92,246,0.12)",
        borderBottom: "1px solid #2a1a5a",
        display: "flex", alignItems: "center", gap: 10,
      }}>
        <span style={{
          fontFamily: "var(--f-display)", fontSize: 18, color: "var(--violet)",
        }}>∑</span>
        <span style={{
          fontFamily: "var(--f-display)", fontSize: 11, letterSpacing: 3,
          color: "#6d4faf", textTransform: "uppercase",
        }}>
          {title || "Mathematical Solution"}
        </span>
        <span style={{
          marginLeft: "auto", fontFamily: "var(--f-mono)", fontSize: 10, color: "#4a2d8a",
        }}>
          {revealed}/{steps.length} steps
        </span>
      </div>

      <div style={{ padding: "18px 22px" }}>
        {steps.slice(0, revealed).map((s, i) => (
          <div key={i} style={{
            display: "flex", gap: 16, marginBottom: 22,
            animation: "stepIn 0.4s ease",
          }}>
            {/* Step badge */}
            <div style={{
              width: 34, height: 34, borderRadius: "50%", flexShrink: 0,
              background: s.highlight + "20",
              border: `2px solid ${s.highlight}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "var(--f-display)", fontSize: 13, fontWeight: 700,
              color: s.highlight,
            }}>
              {s.stepNum}
            </div>

            <div style={{ flex: 1 }}>
              {/* Label */}
              {s.expressionLabel && (
                <div style={{
                  fontFamily: "var(--f-mono)", fontSize: 10, color: s.highlight,
                  letterSpacing: 2, marginBottom: 6, textTransform: "uppercase",
                }}>{s.expressionLabel}</div>
              )}

              {/* Equation box */}
              <div style={{
                background: "rgba(255,255,255,0.03)",
                border: `1px solid ${s.highlight}35`,
                borderRadius: 10,
                padding: "14px 20px",
                marginBottom: 10,
                textAlign: "center",
                minHeight: 56,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <KaTeX expr={s.expression} display={true} color="var(--t1)" />
              </div>

              {/* Explanation */}
              <p style={{
                color: "var(--t2)", fontSize: 13, lineHeight: 1.65,
                margin: "0 0 6px",
              }}>
                {s.explanation}
              </p>

              {/* Note chip */}
              {s.note && (
                <div style={{
                  display: "inline-flex", alignItems: "center", gap: 5,
                  background: s.highlight + "12",
                  border: `1px solid ${s.highlight}28`,
                  borderRadius: 20, padding: "3px 12px",
                  fontSize: 11, color: s.highlight, fontStyle: "italic",
                }}>
                  <span>💡</span> {s.note}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Pending dots */}
        {!allRevealed && (
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 0 8px" }}>
            {[0,1,2].map((i) => (
              <div key={i} style={{
                width: 7, height: 7, borderRadius: "50%", background: "var(--violet)",
                animation: `soundBar 0.8s ease-in-out ${i * 0.16}s infinite`,
              }} />
            ))}
            <span style={{ color: "var(--t3)", fontSize: 12 }}>Solving…</span>
          </div>
        )}

        {/* Final answer */}
        {finalAnswer && allRevealed && (
          <div style={{
            background: "linear-gradient(135deg, rgba(16,185,129,0.08), rgba(6,182,212,0.04))",
            border: "1px solid rgba(16,185,129,0.28)",
            borderRadius: 12, padding: "16px 22px", marginTop: 6,
            animation: "scaleIn 0.4s cubic-bezier(0.34,1.56,0.64,1)",
          }}>
            <div style={{
              fontSize: 10, color: "#34d399", fontFamily: "var(--f-mono)",
              letterSpacing: 2, marginBottom: 10,
            }}>✓ FINAL ANSWER</div>
            <div style={{
              textAlign: "center", padding: "4px 0",
            }}>
              <KaTeX expr={finalAnswer} display={true} color="white" />
            </div>
          </div>
        )}

        {/* Key facts */}
        {keyFacts.length > 0 && allRevealed && (
          <div style={{ marginTop: 14 }}>
            <div style={{
              fontSize: 10, color: "var(--amber)", fontFamily: "var(--f-mono)",
              letterSpacing: 2, marginBottom: 8,
            }}>KEY FACTS</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              {keyFacts.map((f, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "flex-start", gap: 9,
                  color: "var(--t2)", fontSize: 13,
                  animation: `stepIn 0.3s ease ${i * 0.08}s both`,
                }}>
                  <div style={{
                    width: 5, height: 5, borderRadius: "50%",
                    background: "var(--amber)", flexShrink: 0, marginTop: 6,
                  }} />
                  {f}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
