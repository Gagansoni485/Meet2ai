// components/VoiceOrb.jsx
import React from "react";

export default function VoiceOrb({ speaking, listening, onClick, size = 64 }) {
  const isActive = speaking || listening;
  const color    = listening ? "#10b981" : speaking ? "#3b82f6" : "#1e3a5a";
  const glow     = listening
    ? "0 0 32px rgba(16,185,129,0.55)"
    : speaking
    ? "0 0 32px rgba(59,130,246,0.55)"
    : "0 0 8px rgba(0,0,0,0.5)";
  const grad     = listening
    ? "radial-gradient(circle at 36% 32%, #34d399, #059669, #022c22)"
    : speaking
    ? "radial-gradient(circle at 36% 32%, #93c5fd, #3b82f6, #1e3a5f)"
    : "radial-gradient(circle at 36% 32%, #1e3a5a, #0d1c30, #050f1f)";

  const BARS  = [0.45, 0.85, 0.65, 1, 0.55, 0.9, 0.5];
  const maxH  = size * 0.28;

  return (
    <div
      onClick={onClick}
      title={
        listening ? "Tap to stop listening"
          : speaking ? "Tap to interrupt"
          : "Tap to speak"
      }
      style={{
        position: "relative",
        width: size, height: size,
        cursor: "pointer",
        flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        animation: isActive ? "orbFloat 3s ease-in-out infinite" : "none",
        userSelect: "none",
      }}
    >
      {/* Ripple rings */}
      {isActive && [0, 1].map((i) => (
        <div key={i} style={{
          position: "absolute",
          width: size, height: size, borderRadius: "50%",
          border: `1.5px solid ${color}`,
          opacity: 0.6,
          animation: `ripple ${1.1 + i * 0.45}s ease-out ${i * 0.35}s infinite`,
          pointerEvents: "none",
        }} />
      ))}

      {/* Outer ring */}
      <div style={{
        position: "absolute",
        width: size, height: size, borderRadius: "50%",
        border: `1.5px solid ${isActive ? color + "80" : "#1e3a5a"}`,
        transition: "border-color 0.3s ease",
      }} />

      {/* Core orb */}
      <div style={{
        width: size * 0.8, height: size * 0.8, borderRadius: "50%",
        background: grad,
        boxShadow: glow + ", inset 0 1px 0 rgba(255,255,255,0.1)",
        display: "flex", alignItems: "center", justifyContent: "center",
        transition: "background 0.35s ease, box-shadow 0.35s ease",
        animation: isActive ? "pulseRing 2.4s ease-in-out infinite" : "none",
      }}>
        {isActive ? (
          /* Sound bars */
          <div style={{ display: "flex", alignItems: "center", gap: size * 0.026 }}>
            {BARS.map((ratio, i) => (
              <div key={i} style={{
                width: Math.max(2, size * 0.038),
                height: ratio * maxH,
                background: listening ? "#6ee7b7" : "#bfdbfe",
                borderRadius: 3,
                animation: `soundBar ${0.38 + (i % 3) * 0.09}s ease-in-out ${i * 0.055}s infinite`,
                transformOrigin: "center",
              }} />
            ))}
          </div>
        ) : (
          /* Microphone icon */
          <svg
            width={size * 0.36} height={size * 0.36}
            viewBox="0 0 24 24" fill="none"
          >
            <path
              d="M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z"
              stroke="rgba(147,197,253,0.75)" strokeWidth="1.6"
              strokeLinejoin="round" fill="rgba(147,197,253,0.08)"
            />
            <path
              d="M19 11a7 7 0 0 1-14 0M12 19v3M9 22h6"
              stroke="rgba(147,197,253,0.75)" strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        )}
      </div>
    </div>
  );
}
