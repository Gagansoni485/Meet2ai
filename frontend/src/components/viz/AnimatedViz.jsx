// components/viz/AnimatedViz.jsx
import React, { useState, useEffect, useRef } from "react";

export default function AnimatedViz({ data }) {
  const [currentFrame, setCurrentFrame] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef(null);

  const { title, frames = [], duration = 3000 } = data;

  // Auto-play on mount
  useEffect(() => {
    const autoPlayTimer = setTimeout(() => {
      setIsPlaying(true);
    }, 500);
    return () => clearTimeout(autoPlayTimer);
  }, []);

  // Animation loop
  useEffect(() => {
    if (!isPlaying || frames.length === 0) return;

    const frameDuration = duration / frames.length;
    
    timerRef.current = setInterval(() => {
      setCurrentFrame((prev) => {
        if (prev >= frames.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, frameDuration);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, frames.length, duration]);

  // Progress bar
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setProgress((prev) => {
        const increment = 100 / ((duration / 100) * (frames.length || 1));
        if (prev >= 100) return 100;
        return Math.min(prev + increment, 100);
      });
    }, 100);
    return () => clearInterval(interval);
  }, [isPlaying, duration, frames.length]);

  const handlePlayPause = () => {
    if (currentFrame >= frames.length - 1) {
      setCurrentFrame(0);
      setProgress(0);
    }
    setIsPlaying(!isPlaying);
  };

  const handleRestart = () => {
    setCurrentFrame(0);
    setProgress(0);
    setIsPlaying(true);
  };

  if (!frames || frames.length === 0) return null;

  const currentFrameData = frames[currentFrame] || frames[0];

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
          ANIMATED VISUALIZATION{title ? ` — ${title}` : ""}
        </span>
        <span style={{
          marginLeft: "auto", fontFamily: "var(--f-mono)", fontSize: 10,
          color: "var(--t3)",
        }}>
          Frame {currentFrame + 1}/{frames.length}
        </span>
      </div>

      {/* Animation Canvas */}
      <div style={{
        background: "rgba(0,0,0,0.3)",
        borderRadius: 12,
        padding: "30px 20px",
        marginBottom: 14,
        minHeight: 400,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Render the animation based on topic */}
        {data.topic === "heart" && <HeartAnimation frame={currentFrameData} />}
        {data.topic === "sorting" && <SortingAnimation frame={currentFrameData} />}
        {data.topic === "neuron" && <NeuronAnimation frame={currentFrameData} />}
        {!data.topic && <DefaultAnimation frame={currentFrameData} />}
      </div>

      {/* Narration Text */}
      <div style={{
        background: "rgba(59,130,246,0.08)",
        border: "1px solid rgba(59,130,246,0.2)",
        borderRadius: 10,
        padding: "14px 18px",
        marginBottom: 12,
        minHeight: 60,
      }}>
        <div style={{
          fontFamily: "var(--f-body)",
          fontSize: 14,
          lineHeight: 1.7,
          color: "var(--t1)",
          animation: "fadeIn 0.3s ease",
        }}>
          {currentFrameData.narration || ""}
        </div>
      </div>

      {/* Progress Bar */}
      <div style={{
        width: "100%",
        height: 4,
        background: "rgba(255,255,255,0.1)",
        borderRadius: 2,
        marginBottom: 12,
        overflow: "hidden",
      }}>
        <div style={{
          width: `${progress}%`,
          height: "100%",
          background: "linear-gradient(90deg, #3b82f6, #8b5cf6)",
          transition: "width 0.1s linear",
        }} />
      </div>

      {/* Controls */}
      <div style={{
        display: "flex",
        gap: 10,
        alignItems: "center",
        justifyContent: "center",
      }}>
        <button
          onClick={handlePlayPause}
          style={{
            background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
            border: "none",
            borderRadius: 10,
            padding: "10px 24px",
            color: "white",
            fontSize: 13,
            fontFamily: "var(--f-display)",
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 8,
            boxShadow: "0 0 20px rgba(59,130,246,0.3)",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "scale(1.05)";
            e.currentTarget.style.boxShadow = "0 0 25px rgba(59,130,246,0.5)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "scale(1)";
            e.currentTarget.style.boxShadow = "0 0 20px rgba(59,130,246,0.3)";
          }}
        >
          {isPlaying ? "⏸ Pause" : currentFrame >= frames.length - 1 ? "↻ Replay" : "▶ Play"}
        </button>

        <button
          onClick={handleRestart}
          style={{
            background: "rgba(255,255,255,0.05)",
            border: "1px solid var(--border-dim)",
            borderRadius: 10,
            padding: "10px 20px",
            color: "var(--t2)",
            fontSize: 13,
            fontFamily: "var(--f-display)",
            fontWeight: 600,
            cursor: "pointer",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(255,255,255,0.1)";
            e.currentTarget.style.color = "var(--t1)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "rgba(255,255,255,0.05)";
            e.currentTarget.style.color = "var(--t2)";
          }}
        >
          ↻ Restart
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// ANIMATION COMPONENTS
// ═══════════════════════════════════════════════════════════════════

function HeartAnimation({ frame }) {
  const { highlight = [], flow = [] } = frame;
  
  return (
    <svg width="600" height="500" viewBox="0 0 600 500">
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="6" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
        
        {/* Blood flow gradient */}
        <linearGradient id="bloodFlow" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style={{ stopColor: "#ef4444", stopOpacity: 0 }} />
          <stop offset="50%" style={{ stopColor: "#ef4444", stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: "#ef4444", stopOpacity: 0 }} />
        </linearGradient>
        
        <linearGradient id="oxygenatedBlood" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style={{ stopColor: "#dc2626", stopOpacity: 0 }} />
          <stop offset="50%" style={{ stopColor: "#dc2626", stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: "#dc2626", stopOpacity: 0 }} />
        </linearGradient>
        
        <linearGradient id="deoxygenatedBlood" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" style={{ stopColor: "#60a5fa", stopOpacity: 0 }} />
          <stop offset="50%" style={{ stopColor: "#60a5fa", stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: "#60a5fa", stopOpacity: 0 }} />
        </linearGradient>

        <marker id="arrowblue" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto">
          <path d="M0,2 L0,10 L10,6z" fill="#60a5fa" />
        </marker>
        <marker id="arrowred" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto">
          <path d="M0,2 L0,10 L10,6z" fill="#dc2626" />
        </marker>
      </defs>

      <g transform="translate(300, 250)">
        
        {/* Vena Cava (incoming deoxygenated blood) */}
        <g>
          <path
            d="M 80 -150 L 80 -100"
            stroke="#1e3a8a"
            strokeWidth="20"
            fill="none"
            opacity="0.6"
          />
          <text x="110" y="-120" fill="#93c5fd" fontSize="12" fontWeight="600">
            Vena Cava
          </text>
          {flow.includes("from-body") && (
            <>
              <circle r="8" fill="url(#deoxygenatedBlood)">
                <animateMotion dur="2s" repeatCount="indefinite" path="M 80 -150 L 80 -100" />
              </circle>
              <circle r="8" fill="url(#deoxygenatedBlood)">
                <animateMotion dur="2s" begin="0.5s" repeatCount="indefinite" path="M 80 -150 L 80 -100" />
              </circle>
            </>
          )}
        </g>

        {/* Pulmonary Artery (to lungs) */}
        <g>
          <path
            d="M 80 -100 L 80 -180 L 40 -220"
            stroke="#1e3a8a"
            strokeWidth="18"
            fill="none"
            opacity="0.6"
          />
          <text x="50" y="-230" fill="#93c5fd" fontSize="12" fontWeight="600">
            To Lungs
          </text>
          {flow.includes("to-lungs") && (
            <>
              <circle r="8" fill="url(#deoxygenatedBlood)">
                <animateMotion dur="2s" repeatCount="indefinite" path="M 80 -100 L 80 -180 L 40 -220" />
              </circle>
              <circle r="8" fill="url(#deoxygenatedBlood)">
                <animateMotion dur="2s" begin="0.7s" repeatCount="indefinite" path="M 80 -100 L 80 -180 L 40 -220" />
              </circle>
            </>
          )}
        </g>

        {/* Pulmonary Vein (from lungs) */}
        <g>
          <path
            d="M -40 -220 L -80 -180 L -80 -100"
            stroke="#7c2d12"
            strokeWidth="18"
            fill="none"
            opacity="0.6"
          />
          <text x="-130" y="-230" fill="#fca5a5" fontSize="12" fontWeight="600">
            From Lungs
          </text>
          {flow.includes("from-lungs") && (
            <>
              <circle r="8" fill="url(#oxygenatedBlood)">
                <animateMotion dur="2s" repeatCount="indefinite" path="M -40 -220 L -80 -180 L -80 -100" />
              </circle>
              <circle r="8" fill="url(#oxygenatedBlood)">
                <animateMotion dur="2s" begin="0.5s" repeatCount="indefinite" path="M -40 -220 L -80 -180 L -80 -100" />
              </circle>
            </>
          )}
        </g>

        {/* Aorta (to body) */}
        <g>
          <path
            d="M -80 -100 L -80 -160 L -120 -200"
            stroke="#7c2d12"
            strokeWidth="22"
            fill="none"
            opacity="0.6"
          />
          <text x="-180" y="-210" fill="#fca5a5" fontSize="12" fontWeight="600">
            To Body
          </text>
          {flow.includes("to-body") && (
            <>
              <circle r="9" fill="url(#oxygenatedBlood)">
                <animateMotion dur="1.8s" repeatCount="indefinite" path="M -80 -100 L -80 -160 L -120 -200" />
              </circle>
              <circle r="9" fill="url(#oxygenatedBlood)">
                <animateMotion dur="1.8s" begin="0.6s" repeatCount="indefinite" path="M -80 -100 L -80 -160 L -120 -200" />
              </circle>
            </>
          )}
        </g>

        {/* Right Atrium */}
        <ellipse
          cx="80" cy="-70" rx="50" ry="45"
          fill={highlight.includes("right-atrium") ? "#3b82f6" : "#1e3a8a"}
          stroke={highlight.includes("right-atrium") ? "#60a5fa" : "#3b82f6"}
          strokeWidth="3"
          filter={highlight.includes("right-atrium") ? "url(#glow)" : ""}
          style={{ transition: "all 0.5s ease" }}
        >
          {highlight.includes("right-atrium") && (
            <animate attributeName="ry" values="45;50;45" dur="1s" repeatCount="indefinite" />
          )}
        </ellipse>
        <text x="80" y="-65" textAnchor="middle" fill="white" fontSize="13" fontWeight="700">
          Right
        </text>
        <text x="80" y="-52" textAnchor="middle" fill="white" fontSize="13" fontWeight="700">
          Atrium
        </text>

        {/* Right Ventricle */}
        <ellipse
          cx="80" cy="40" rx="55" ry="70"
          fill={highlight.includes("right-ventricle") ? "#3b82f6" : "#1e3a8a"}
          stroke={highlight.includes("right-ventricle") ? "#60a5fa" : "#3b82f6"}
          strokeWidth="3"
          filter={highlight.includes("right-ventricle") ? "url(#glow)" : ""}
          style={{ transition: "all 0.5s ease" }}
        >
          {highlight.includes("right-ventricle") && (
            <animate attributeName="ry" values="70;80;70" dur="0.8s" repeatCount="indefinite" />
          )}
        </ellipse>
        <text x="80" y="40" textAnchor="middle" fill="white" fontSize="13" fontWeight="700">
          Right
        </text>
        <text x="80" y="55" textAnchor="middle" fill="white" fontSize="13" fontWeight="700">
          Ventricle
        </text>

        {/* Left Atrium */}
        <ellipse
          cx="-80" cy="-70" rx="50" ry="45"
          fill={highlight.includes("left-atrium") ? "#dc2626" : "#7c2d12"}
          stroke={highlight.includes("left-atrium") ? "#fca5a5" : "#dc2626"}
          strokeWidth="3"
          filter={highlight.includes("left-atrium") ? "url(#glow)" : ""}
          style={{ transition: "all 0.5s ease" }}
        >
          {highlight.includes("left-atrium") && (
            <animate attributeName="ry" values="45;50;45" dur="1s" repeatCount="indefinite" />
          )}
        </ellipse>
        <text x="-80" y="-65" textAnchor="middle" fill="white" fontSize="13" fontWeight="700">
          Left
        </text>
        <text x="-80" y="-52" textAnchor="middle" fill="white" fontSize="13" fontWeight="700">
          Atrium
        </text>

        {/* Left Ventricle */}
        <ellipse
          cx="-80" cy="40" rx="55" ry="70"
          fill={highlight.includes("left-ventricle") ? "#dc2626" : "#7c2d12"}
          stroke={highlight.includes("left-ventricle") ? "#fca5a5" : "#dc2626"}
          strokeWidth="3"
          filter={highlight.includes("left-ventricle") ? "url(#glow)" : ""}
          style={{ transition: "all 0.5s ease" }}
        >
          {highlight.includes("left-ventricle") && (
            <animate attributeName="ry" values="70;80;70" dur="0.8s" repeatCount="indefinite" />
          )}
        </ellipse>
        <text x="-80" y="40" textAnchor="middle" fill="white" fontSize="13" fontWeight="700">
          Left
        </text>
        <text x="-80" y="55" textAnchor="middle" fill="white" fontSize="13" fontWeight="700">
          Ventricle
        </text>

        {/* Valves */}
        {/* Tricuspid Valve */}
        <line
          x1="60" y1="-25" x2="100" y2="-25"
          stroke={highlight.includes("tricuspid-valve") ? "#fbbf24" : "#3b82f6"}
          strokeWidth="4"
          strokeLinecap="round"
        />
        
        {/* Pulmonary Valve */}
        <line
          x1="60" y1="-100" x2="100" y2="-100"
          stroke={highlight.includes("pulmonary-valve") ? "#fbbf24" : "#3b82f6"}
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Mitral Valve */}
        <line
          x1="-100" y1="-25" x2="-60" y2="-25"
          stroke={highlight.includes("mitral-valve") ? "#fbbf24" : "#dc2626"}
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Aortic Valve */}
        <line
          x1="-100" y1="-100" x2="-60" y2="-100"
          stroke={highlight.includes("aortic-valve") ? "#fbbf24" : "#dc2626"}
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Blood flow between chambers */}
        {flow.includes("ra-to-rv") && (
          <>
            <circle r="6" fill="#60a5fa">
              <animateMotion dur="0.8s" repeatCount="indefinite" path="M 80 -25 L 80 -10" />
            </circle>
            <circle r="6" fill="#60a5fa">
              <animateMotion dur="0.8s" begin="0.3s" repeatCount="indefinite" path="M 80 -25 L 80 -10" />
            </circle>
          </>
        )}

        {flow.includes("la-to-lv") && (
          <>
            <circle r="6" fill="#dc2626">
              <animateMotion dur="0.8s" repeatCount="indefinite" path="M -80 -25 L -80 -10" />
            </circle>
            <circle r="6" fill="#dc2626">
              <animateMotion dur="0.8s" begin="0.3s" repeatCount="indefinite" path="M -80 -25 L -80 -10" />
            </circle>
          </>
        )}

        {/* Septum (wall between chambers) */}
        <line
          x1="0" y1="-100" x2="0" y2="110"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="3"
          strokeDasharray="5,5"
        />
        <text x="10" y="0" fill="rgba(255,255,255,0.4)" fontSize="10">
          Septum
        </text>

      </g>

      {/* Legend */}
      <g transform="translate(20, 420)">
        <circle cx="10" cy="0" r="6" fill="#60a5fa" />
        <text x="25" y="5" fill="#93c5fd" fontSize="12">Deoxygenated Blood</text>
        
        <circle cx="180" cy="0" r="6" fill="#dc2626" />
        <text x="195" y="5" fill="#fca5a5" fontSize="12">Oxygenated Blood</text>
      </g>
    </svg>
  );
}

function SortingAnimation({ frame }) {
  const { array = [5, 2, 8, 1, 9], highlight = [], comparing = [] } = frame;
  
  return (
    <svg width="500" height="300" viewBox="0 0 500 300">
      <g transform="translate(50, 150)">
        {array.map((value, i) => {
          const isHighlight = highlight.includes(i);
          const isComparing = comparing.includes(i);
          const barHeight = value * 15;
          
          return (
            <g key={i} transform={`translate(${i * 80}, 0)`}>
              <rect
                x="0"
                y={-barHeight}
                width="60"
                height={barHeight}
                fill={isHighlight ? "#10b981" : isComparing ? "#f59e0b" : "#3b82f6"}
                stroke={isHighlight ? "#34d399" : isComparing ? "#fbbf24" : "#60a5fa"}
                strokeWidth="2"
                rx="4"
                style={{ transition: "all 0.5s ease" }}
              />
              <text
                x="30"
                y={-barHeight - 10}
                textAnchor="middle"
                fill="white"
                fontSize="16"
                fontWeight="700"
              >
                {value}
              </text>
              <text
                x="30"
                y="25"
                textAnchor="middle"
                fill="var(--t3)"
                fontSize="11"
              >
                [{i}]
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

function NeuronAnimation({ frame }) {
  const { highlight = [] } = frame;
  
  return (
    <svg width="500" height="300" viewBox="0 0 500 300">
      <defs>
        <filter id="neuronGlow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>

      <g transform="translate(250, 150)">
        {/* Dendrites */}
        {[-60, -30, 30, 60].map((angle, i) => (
          <line
            key={i}
            x1="-80" y1="0"
            x2={-120 + Math.cos(angle * Math.PI / 180) * 30}
            y2={Math.sin(angle * Math.PI / 180) * 30}
            stroke={highlight.includes("dendrites") ? "#fbbf24" : "#3b82f6"}
            strokeWidth="3"
            style={{ transition: "all 0.5s ease" }}
          />
        ))}

        {/* Cell Body */}
        <circle
          cx="0" cy="0" r="50"
          fill={highlight.includes("cell-body") ? "#8b5cf6" : "#1e3a8a"}
          stroke={highlight.includes("cell-body") ? "#a78bfa" : "#3b82f6"}
          strokeWidth="3"
          filter={highlight.includes("cell-body") ? "url(#neuronGlow)" : ""}
          style={{ transition: "all 0.5s ease" }}
        />
        <text x="0" y="5" textAnchor="middle" fill="white" fontSize="12" fontWeight="600">
          Cell Body
        </text>

        {/* Axon */}
        <line
          x1="50" y1="0"
          x2="150" y2="0"
          stroke={highlight.includes("axon") ? "#10b981" : "#3b82f6"}
          strokeWidth="4"
          style={{ transition: "all 0.5s ease" }}
        />

        {/* Signal Pulse */}
        {highlight.includes("signal") && (
          <circle
            cx="100" cy="0" r="8"
            fill="#fbbf24"
            filter="url(#neuronGlow)"
            style={{ animation: "signalPulse 1.5s ease-in-out infinite" }}
          />
        )}

        {/* Axon Terminals */}
        {[150, 170, 190].map((x, i) => (
          <circle
            key={i}
            cx={x} cy={(i - 1) * 20} r="10"
            fill={highlight.includes("terminals") ? "#10b981" : "#1e3a8a"}
            stroke={highlight.includes("terminals") ? "#34d399" : "#3b82f6"}
            strokeWidth="2"
            style={{ transition: "all 0.5s ease" }}
          />
        ))}
      </g>
    </svg>
  );
}

function DefaultAnimation({ frame }) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "column",
      gap: 20,
      color: "var(--t2)",
    }}>
      <div style={{
        fontSize: 60,
        animation: "pulse 2s ease-in-out infinite",
      }}>
        🎬
      </div>
      <div style={{
        fontFamily: "var(--f-display)",
        fontSize: 16,
        color: "var(--t3)",
      }}>
        Animation visualization
      </div>
    </div>
  );
}
