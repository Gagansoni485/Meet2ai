// App.jsx — ARIA EdTech Agent with Study Modes — Fully Responsive
import React, { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import MessageBubble from "./components/MessageBubble";
import VoiceOrb from "./components/VoiceOrb";
import { useVoice } from "./hooks/useVoice";

const STUDY_MODES = [
  {
    id: "programming",
    title: "Study Programming",
    icon: "💻",
    color: "#3b82f6",
    description: "Code, algorithms, dry runs",
    prompts: [
      "Explain recursion with dry run",
      "Show bubble sort step by step",
      "Binary search algorithm",
      "React hooks with examples",
    ],
  },
  {
    id: "mathematics",
    title: "Study Mathematics",
    icon: "📐",
    color: "#8b5cf6",
    description: "Equations, calculus, proofs",
    prompts: [
      "Solve quadratic formula",
      "Integrate sin(x) dx",
      "Derive chain rule",
      "Explain limits concept",
    ],
  },
  {
    id: "theory",
    title: "Diving into Theory",
    icon: "📚",
    color: "#10b981",
    description: "Science, concepts, explanations",
    prompts: [
      "How photosynthesis works",
      "Explain TCP/IP protocol",
      "Newton's laws of motion",
      "How does the heart work",
    ],
  },
];

// ── Responsive hook ────────────────────────────────────────────────
function useBreakpoint() {
  const [width, setWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200
  );
  useEffect(() => {
    const handler = () => setWidth(window.innerWidth);
    window.addEventListener("resize", handler, { passive: true });
    return () => window.removeEventListener("resize", handler);
  }, []);
  return {
    isMobile:  width < 640,
    isTablet:  width < 1024,
    isDesktop: width >= 1024,
    width,
  };
}

export default function App() {
  const [messages,        setMessages]        = useState([]);
  const [input,           setInput]           = useState("");
  const [loading,         setLoading]         = useState(false);
  const [language,        setLanguage]        = useState("en");
  const [interrupted,     setInterrupted]     = useState(false);
  const [apiStatus,       setApiStatus]       = useState({ nvidia: false, elevenlabs: false, loaded: false });
  const [sidebarOpen,     setSidebarOpen]     = useState(false);
  const [studyMode,       setStudyMode]       = useState(null);
  const [showModeSelect,  setShowModeSelect]  = useState(true);
  const [connectionError, setConnectionError] = useState(false);
  const [retryCount,      setRetryCount]      = useState(0);

  const endRef = useRef(null);
  const taRef  = useRef(null);
  const voice  = useVoice();
  const bp     = useBreakpoint();

  // ── Health check ──────────────────────────────────────────────────
  useEffect(() => {
    const checkHealth = async () => {
      try {
        const { data } = await axios.get("/api/health", { timeout: 5000 });
        setApiStatus({
          nvidia:     data.services?.nvidia?.configured     ?? false,
          elevenlabs: data.services?.elevenlabs?.configured ?? false,
          loaded: true,
        });
        setConnectionError(false);
      } catch (err) {
        setApiStatus({ nvidia: false, elevenlabs: false, loaded: true });
        setConnectionError(true);
      }
    };
    checkHealth();
    const interval = setInterval(() => { if (connectionError) checkHealth(); }, 30000);
    return () => clearInterval(interval);
  }, [connectionError]);

  // ── Welcome message ───────────────────────────────────────────────
  useEffect(() => {
    setMessages([{
      id: 1, role: "assistant",
      content: "Namaste! I'm **ARIA** — your AI learning companion powered by NVIDIA AI.\n\nI can:\n- Explain any **concept** with animated diagrams\n- Show **code** executing step-by-step with memory visualization\n- Solve **math** with detailed equation proofs\n- Draw **process flows** for algorithms\n- Speak to you naturally in **Hindi** or **English**\n\nTap the **microphone orb** to speak, or type below. What shall we learn today?",
      display: "Namaste! I'm **ARIA** — your AI learning companion powered by NVIDIA AI.\n\nI can:\n- Explain any **concept** with animated diagrams\n- Show **code** executing step-by-step with memory visualization\n- Solve **math** with detailed equation proofs\n- Draw **process flows** for algorithms\n- Speak to you naturally in **Hindi** or **English**\n\nTap the **microphone orb** to speak, or type below. What shall we learn today?",
      language: "en", timestamp: Date.now(),
    }]);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (/[\u0900-\u097F]/.test(input)) setLanguage("hi");
  }, [input]);

  // ── Send ──────────────────────────────────────────────────────────
  const send = useCallback(async (text = input) => {
    const trimmed = (typeof text === "string" ? text : input).trim();
    if (!trimmed || loading) return;

    voice.stopAll();
    setInterrupted(false);

    const userMsg = { id: Date.now(), role: "user", content: trimmed, language, timestamp: Date.now() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    if (taRef.current) taRef.current.style.height = "auto";
    setLoading(true);

    try {
      const history = messages.filter(m => m.id !== 1).slice(-15).map((m) => ({ role: m.role, content: m.content }));
      const { data } = await axios.post("/api/chat", {
        messages: [...history, { role: "user", content: trimmed }],
        language, studyMode,
      }, { timeout: 90000, validateStatus: (s) => s < 500 });

      if (data.error) throw new Error(data.error);

      const detectedLang = data.language || language;
      if (data.language) setLanguage(data.language);

      const aiMsg = {
        id: Date.now() + 1, role: "assistant",
        content:                data.speech  || "",
        display:                data.display || data.speech || "",
        visualization:          data.visualization          || null,
        secondaryVisualization: data.secondaryVisualization || null,
        notes:                  data.notes || [],
        language: detectedLang, model: data.model, timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, aiMsg]);
      setRetryCount(0);
      if (voice.voiceEnabled && data.speech) setTimeout(() => voice.speak(data.speech, detectedLang), 250);
    } catch (err) {
      const isNetwork = !err.response || err.code === "ECONNABORTED" || err.code === "ERR_NETWORK";
      const detail    = err.response?.data?.error || err.message || "Unknown error";
      setMessages((prev) => [...prev, {
        id: Date.now() + 1, role: "assistant",
        content: `Error: ${detail}`,
        display: `⚠️ **Error:** ${detail}\n\n${isNetwork ? "Backend unreachable." : "Check backend logs."}`,
        language: "en", timestamp: Date.now(),
      }]);
      if (isNetwork) setRetryCount((p) => p + 1);
    } finally {
      setLoading(false);
    }
  }, [input, loading, messages, language, voice, apiStatus.nvidia]);

  const handleOrb = useCallback(() => {
    if (voice.speaking) { voice.stopAll(); setInterrupted(true); setTimeout(() => setInterrupted(false), 2400); }
    else if (voice.listening) voice.stopListening();
    else voice.startListening((transcript, isFinal) => {
      setInput(transcript);
      if (isFinal && transcript.trim()) setTimeout(() => send(transcript.trim()), 320);
    });
  }, [voice, send]);

  const handleKey = (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    const ta = taRef.current;
    if (ta) { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 130) + "px"; }
  };

  const isHindi = /[\u0900-\u097F]/.test(input);
  const selectMode = (mode) => { setStudyMode(mode); setShowModeSelect(false); };
  const resetMode  = () => { setStudyMode(null); setShowModeSelect(true); };

  const QUICK_PROMPTS = studyMode
    ? STUDY_MODES.find(m => m.id === studyMode)?.prompts.map(t => ({ label: t.slice(0, 28) + (t.length > 28 ? "…" : ""), text: t })) || []
    : [
        { label: "Quicksort",  text: "Explain quicksort with dry run" },
        { label: "Integrate",  text: "Integrate sin(x) dx step by step" },
        { label: "Heart",      text: "How does the heart work?" },
        { label: "Recursion",  text: "Explain recursion with example" },
      ];

  // ── Pill ──────────────────────────────────────────────────────────
  const Pill = ({ ok, label, optional }) => (
    <div style={{
      display: "flex", alignItems: "center", gap: 5,
      background: "var(--bg-4)", border: "1px solid var(--border-dim)",
      borderRadius: 20, padding: "3px 10px",
      fontSize: 10, fontFamily: "var(--f-mono)", whiteSpace: "nowrap",
      color: ok ? "#34d399" : optional ? "#f59e0b" : "#f87171",
    }}>
      <div style={{ width: 5, height: 5, borderRadius: "50%", flexShrink: 0,
        background: ok ? "#10b981" : optional ? "#f59e0b" : "#ef4444" }} />
      {label}{optional && !ok ? " (opt)" : ""}
    </div>
  );

  // ── Shared textarea style ─────────────────────────────────────────
  const textareaStyle = {
    width: "100%",
    background: "var(--bg-3)",
    border: `1.5px solid ${voice.listening ? "#10b981" : voice.speaking ? "var(--blue)" : "var(--border-mid)"}`,
    borderRadius: 14,
    padding: "12px 52px 12px 16px", // right pad for "↵ send" label
    color: "var(--t1)",
    fontSize: 16, // ← 16px minimum prevents iOS zoom
    fontFamily: isHindi ? "var(--f-hindi)" : "var(--f-body)",
    outline: "none",
    resize: "none",
    lineHeight: 1.55,
    transition: "border-color 0.2s ease",
    minHeight: 48,
    maxHeight: 130,
    overflowY: "auto",         // ← scrolls when text exceeds maxHeight
    overflowX: "hidden",
    boxSizing: "border-box",
    display: "block",
    textAlign: input.trim() ? "left" : "center", // Center when empty, left when typing
  };

  return (
    // Root: full-height column, never globally overflow-hidden
    <div style={{ height: "100dvh", display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--bg-0)" }}>

      {/* ══ HEADER ══════════════════════════════════════════════════ */}
      <header className="glass" style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: bp.isMobile ? "0 10px" : "0 20px",
        height: bp.isMobile ? 52 : 58,
        flexShrink: 0,
        borderBottom: "1px solid var(--border-dim)",
        zIndex: 20,
        overflow: "hidden",   // clip badges — never let them push layout
        minWidth: 0,
      }}>

        {/* Logo — always visible */}
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <div style={{
            width: bp.isMobile ? 32 : 38, height: bp.isMobile ? 32 : 38,
            borderRadius: 10, flexShrink: 0,
            background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: bp.isMobile ? 16 : 19,
            boxShadow: "0 0 18px rgba(59,130,246,0.35)",
          }}>🎓</div>
          <div style={{ lineHeight: 1 }}>
            <div style={{ fontFamily: "var(--f-display)", fontWeight: 800, fontSize: bp.isMobile ? 16 : 19, letterSpacing: 0.5 }}>
              ARIA
            </div>
            {/* Hide subtitle on mobile — it was wrapping vertically */}
            {!bp.isMobile && (
              <div style={{ fontSize: 9, color: "var(--t3)", fontFamily: "var(--f-mono)", letterSpacing: 2, marginTop: 2, whiteSpace: "nowrap" }}>
                EDTECH · NVIDIA AI
              </div>
            )}
          </div>
        </div>

        {/* Status pills — hidden on mobile, visible on tablet+ */}
        {!bp.isMobile && apiStatus.loaded && (
          <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
            <Pill ok={apiStatus.nvidia}     label="NVIDIA API" />
            <Pill ok={apiStatus.elevenlabs} label="ElevenLabs" optional />
          </div>
        )}

        {/* Study mode badge — shrinkable, truncates on small screens */}
        {studyMode && (
          <div style={{
            display: "flex", alignItems: "center", gap: 6,
            background: "rgba(59,130,246,0.1)", border: "1px solid rgba(59,130,246,0.3)",
            borderRadius: 20, padding: "3px 10px",
            minWidth: 0, overflow: "hidden", flexShrink: 1,
            animation: "fadeIn 0.3s ease",
          }}>
            <span style={{ fontSize: 14, flexShrink: 0 }}>
              {STUDY_MODES.find(m => m.id === studyMode)?.icon}
            </span>
            {/* Hide text on mobile, show icon only */}
            {!bp.isMobile && (
              <span style={{ fontSize: 11, fontFamily: "var(--f-display)", fontWeight: 600, color: "var(--blue-l)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {STUDY_MODES.find(m => m.id === studyMode)?.title}
              </span>
            )}
            <button onClick={resetMode} style={{
              background: "transparent", border: "none", color: "var(--t3)",
              cursor: "pointer", fontSize: 12, padding: 0, flexShrink: 0, lineHeight: 1,
            }} title="Change study mode">✕</button>
          </div>
        )}

        {/* Right side — push to edge */}
        <div style={{ marginLeft: "auto", display: "flex", gap: bp.isMobile ? 6 : 10, alignItems: "center", flexShrink: 0 }}>

          {/* Connection error — only show on tablet+ to save space */}
          {connectionError && !bp.isMobile && (
            <div style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.35)", color: "#fca5a5", borderRadius: 20, padding: "3px 10px", fontSize: 10, whiteSpace: "nowrap" }}>
              ⚠️ Offline
            </div>
          )}

          {/* Speaking / listening indicators */}
          {voice.speaking && (
            <div style={{ display: "flex", alignItems: "center", gap: 4, color: "var(--blue-l)", fontSize: 10, flexShrink: 0 }}>
              <div style={{ display: "flex", gap: 2, alignItems: "center" }}>
                {[1,2,3].map(i => (
                  <div key={i} style={{ width: 3, height: [8,14,10][i-1], background: "var(--blue)", borderRadius: 2, animation: `soundBar 0.5s ease ${i * 0.1}s infinite` }} />
                ))}
              </div>
              {!bp.isMobile && "Speaking"}
            </div>
          )}
          {voice.listening && (
            <div style={{ display: "flex", alignItems: "center", gap: 4, color: "#34d399", fontSize: 10, flexShrink: 0 }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#10b981", animation: "pulseRing 0.7s ease-in-out infinite" }} />
              {!bp.isMobile && "Listening"}
            </div>
          )}

          {/* Language toggle */}
          <div style={{ display: "flex", borderRadius: 8, overflow: "hidden", border: "1px solid var(--border-mid)", flexShrink: 0 }}>
            {["en", "hi"].map((lang) => (
              <button key={lang} onClick={() => setLanguage(lang)} style={{
                padding: bp.isMobile ? "5px 8px" : "5px 12px",
                fontSize: bp.isMobile ? 10 : 11,
                background: language === lang ? "rgba(59,130,246,0.18)" : "transparent",
                color: language === lang ? "var(--blue-l)" : "var(--t3)",
                border: "none", cursor: "pointer",
                fontFamily: "var(--f-display)", fontWeight: language === lang ? 700 : 400,
                transition: "all 0.2s", whiteSpace: "nowrap",
              }}>
                {bp.isMobile ? (lang === "en" ? "EN" : "HI") : (lang === "en" ? "🇬🇧 EN" : "🇮🇳 HI")}
              </button>
            ))}
          </div>

          {/* Voice toggle */}
          <button onClick={() => { voice.setVoiceEnabled(v => !v); if (voice.speaking) voice.stopAll(); }} style={{
            background: voice.voiceEnabled ? "rgba(59,130,246,0.1)" : "rgba(255,255,255,0.04)",
            border: `1px solid ${voice.voiceEnabled ? "rgba(59,130,246,0.35)" : "var(--border-dim)"}`,
            color: voice.voiceEnabled ? "var(--blue-l)" : "var(--t3)",
            borderRadius: 8, padding: bp.isMobile ? "5px 8px" : "5px 12px",
            cursor: "pointer", fontSize: bp.isMobile ? 10 : 11,
            fontFamily: "var(--f-display)", transition: "all 0.2s", whiteSpace: "nowrap",
          }}>
            {voice.voiceEnabled
              ? (bp.isMobile ? "🔊" : "🔊 Voice")
              : (bp.isMobile ? "🔇" : "🔇 Muted")}
          </button>

          {/* Sidebar toggle — only in chat mode */}
          {!showModeSelect && !bp.isMobile && (
            <button onClick={() => setSidebarOpen(o => !o)} style={{
              background: "transparent", border: "1px solid var(--border-dim)",
              color: "var(--t3)", borderRadius: 8, padding: "5px 10px",
              cursor: "pointer", fontSize: 13, transition: "all 0.2s",
            }}>
              {sidebarOpen ? "⊟" : "⊞"}
            </button>
          )}
        </div>
      </header>

      {/* ══ BODY ════════════════════════════════════════════════════ */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden", minHeight: 0 }}>

        {/* ── Study Mode Selection ──────────────────────────────── */}
        {showModeSelect ? (
          <div style={{
            flex: 1,
            // FIX: overflowY auto + NO justifyContent center
            // justifyContent:center clips top content on short screens
            overflowY: "auto",
            overflowX: "hidden",
            WebkitOverflowScrolling: "touch",
          }}>
            {/* Inner wrapper centers on tall screens, scrolls on short ones */}
            <div style={{
              minHeight: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              padding: bp.isMobile ? "28px 16px 60px" : "48px 32px 80px",
            }}>

              {/* Headline */}
              <div style={{ textAlign: "center", marginBottom: bp.isMobile ? 32 : 48, animation: "fadeIn 0.6s ease" }}>
                <h1 style={{
                  fontFamily: "var(--f-display)",
                  fontWeight: 800,
                  background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  marginBottom: 12,
                  // fluid — no fixed px
                  fontSize: bp.isMobile ? 28 : bp.isTablet ? 34 : 42,
                  lineHeight: 1.2,
                }}>
                  Choose Your Learning Path
                </h1>
                <p style={{ fontSize: bp.isMobile ? 13 : 15, color: "var(--t2)", fontFamily: "var(--f-body)" }}>
                  Select a study mode to get started with personalized learning
                </p>
              </div>

              {/* Cards grid */}
              <div style={{
                display: "grid",
                // FIX: responsive columns — 1 on mobile, 2 on tablet, 3 on desktop
                gridTemplateColumns: bp.isMobile
                  ? "1fr"
                  : bp.isTablet
                    ? "repeat(2, 1fr)"
                    : "repeat(3, 1fr)",
                gap: bp.isMobile ? 16 : 24,
                maxWidth: 1100,
                width: "100%",
              }}>
                {STUDY_MODES.map((mode, index) => (
                  <div
                    key={mode.id}
                    className="study-mode-card card"
                    onClick={() => selectMode(mode.id)}
                    style={{
                      padding: bp.isMobile ? "24px 20px" : 32,
                      cursor: "pointer",
                      animation: `slideIn 0.5s ease ${index * 0.15}s both`,
                      borderColor: mode.color + "40",
                    }}
                    onMouseEnter={(e) => {
                      if (!bp.isMobile) {
                        e.currentTarget.style.transform = "translateY(-6px)";
                        e.currentTarget.style.borderColor = mode.color;
                        e.currentTarget.style.boxShadow = `0 12px 40px ${mode.color}40`;
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = "none";
                      e.currentTarget.style.borderColor = mode.color + "40";
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  >
                    <div style={{ fontSize: bp.isMobile ? 44 : 56, marginBottom: 16, textAlign: "center", filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.3))" }}>
                      {mode.icon}
                    </div>
                    <h3 style={{ fontFamily: "var(--f-display)", fontSize: bp.isMobile ? 20 : 24, fontWeight: 700, color: mode.color, marginBottom: 10, textAlign: "center" }}>
                      {mode.title}
                    </h3>
                    <p style={{ fontSize: bp.isMobile ? 13 : 14, color: "var(--t2)", textAlign: "center", marginBottom: 20, lineHeight: 1.6 }}>
                      {mode.description}
                    </p>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {mode.prompts.slice(0, 3).map((prompt, i) => (
                        <div key={i} style={{ fontSize: 12, color: "var(--t3)", padding: "7px 11px", background: "rgba(0,0,0,0.3)", borderRadius: 8, borderLeft: `3px solid ${mode.color}` }}>
                          → {prompt}
                        </div>
                      ))}
                    </div>
                    <div style={{
                      marginTop: 20, padding: "11px 20px",
                      background: `linear-gradient(135deg, ${mode.color}20, ${mode.color}10)`,
                      border: `1px solid ${mode.color}40`,
                      borderRadius: 10, textAlign: "center",
                      fontFamily: "var(--f-display)", fontSize: 14, fontWeight: 600, color: mode.color,
                    }}>
                      Start Learning →
                    </div>
                  </div>
                ))}
              </div>

              {/* Footer note */}
              <div style={{ marginTop: 40, textAlign: "center", color: "var(--t3)", fontSize: 12, animation: "fadeIn 0.8s ease 0.6s both" }}>
                💡 You can switch modes anytime from the header
              </div>
            </div>
          </div>

        ) : (
          /* ── Chat Interface ──────────────────────────────────── */
          <>
            <main style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>

              {/* Messages */}
              <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden", padding: bp.isMobile ? "16px 14px 10px" : "22px 28px 10px", WebkitOverflowScrolling: "touch" }}>
                {messages.map((msg) => <MessageBubble key={msg.id} msg={msg} voice={voice} />)}

                {loading && (
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22, animation: "fadeUp 0.3s ease" }}>
                    <div style={{ width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(135deg,#3b82f6,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--f-display)", fontWeight: 800, fontSize: 14, color: "white", flexShrink: 0 }}>A</div>
                    <div style={{ background: "var(--bg-4)", border: "1px solid var(--border-dim)", borderRadius: "4px 18px 18px 18px", padding: "14px 20px", display: "flex", gap: 7, alignItems: "center" }}>
                      {[0,1,2].map(i => (
                        <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--blue)", animation: `soundBar 0.9s ease-in-out ${i * 0.18}s infinite` }} />
                      ))}
                      <span style={{ marginLeft: 5, color: "var(--t3)", fontSize: 11, fontFamily: "var(--f-mono)" }}>ARIA is thinking…</span>
                    </div>
                  </div>
                )}
                <div ref={endRef} />
              </div>

              {/* Quick prompts */}
              <div style={{ display: "flex", gap: 7, padding: bp.isMobile ? "8px 14px" : "10px 28px", overflowX: "auto", borderTop: "1px solid var(--border-dim)", flexShrink: 0, alignItems: "center", WebkitOverflowScrolling: "touch" }}>
                <span style={{ color: "var(--t3)", fontSize: 10, fontFamily: "var(--f-mono)", whiteSpace: "nowrap", flexShrink: 0 }}>TRY:</span>
                {QUICK_PROMPTS.map((q, i) => (
                  <button key={i} onClick={() => send(q.text)} style={{ background: "var(--bg-4)", border: "1px solid var(--border-dim)", color: "var(--t2)", borderRadius: 20, padding: "5px 13px", fontSize: 11, cursor: "pointer", whiteSpace: "nowrap", fontFamily: "var(--f-body)", flexShrink: 0, transition: "all 0.2s ease" }}
                    onMouseEnter={e => { e.currentTarget.style.background = "var(--bg-5)"; e.currentTarget.style.color = "var(--blue-l)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "var(--bg-4)"; e.currentTarget.style.color = "var(--t2)"; }}>
                    {q.label}
                  </button>
                ))}
              </div>

              {/* ── Input bar ─────────────────────────────────── */}
              <div style={{
                display: "flex", alignItems: "flex-end",
                gap: bp.isMobile ? 8 : 12,
                padding: bp.isMobile ? "10px 12px" : "14px 28px",
                paddingBottom: `max(${bp.isMobile ? "10px" : "14px"}, env(safe-area-inset-bottom))`,
                background: "var(--bg-1)", borderTop: "1px solid var(--border-dim)",
                flexShrink: 0,
              }}>
                {/* Voice orb */}
                <VoiceOrb
                  speaking={voice.speaking}
                  listening={voice.listening}
                  onClick={handleOrb}
                  size={bp.isMobile ? 48 : 62}
                />

                {/* Textarea wrapper */}
                <div style={{ flex: 1, position: "relative", minWidth: 0 }}>
                  <textarea
                    ref={taRef}
                    value={input}
                    onChange={handleInputChange}
                    onKeyDown={handleKey}
                    rows={1}
                    placeholder={
                      voice.listening ? "🎤 Listening… speak clearly"
                      : voice.speaking ? "🔊 Speaking — tap orb to interrupt"
                      : language === "hi" ? "यहाँ टाइप करें…"
                      : "Ask anything — concept, code, math, or speak Hindi…"
                    }
                    style={textareaStyle}
                  />
                  <span style={{ position: "absolute", bottom: 10, right: 12, fontSize: 9, color: "var(--t3)", fontFamily: "var(--f-mono)", pointerEvents: "none" }}>↵ send</span>
                </div>

                {/* Send button */}
                <button
                  onClick={() => send()}
                  disabled={!input.trim() || loading}
                  className={input.trim() && !loading ? "glow-btn" : ""}
                  style={{
                    width: bp.isMobile ? 44 : 50, height: bp.isMobile ? 44 : 50,
                    borderRadius: 12, flexShrink: 0,
                    background: input.trim() && !loading ? "linear-gradient(135deg, #3b82f6, #8b5cf6)" : "var(--bg-4)",
                    border: `1px solid ${input.trim() && !loading ? "transparent" : "var(--border-dim)"}`,
                    color: input.trim() && !loading ? "white" : "var(--t3)",
                    cursor: input.trim() && !loading ? "pointer" : "not-allowed",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 20, transition: "all 0.2s ease",
                    boxShadow: input.trim() && !loading ? "0 0 20px rgba(59,130,246,0.35)" : "none",
                  }}
                >
                  {loading
                    ? <div style={{ width: 16, height: 16, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "white", animation: "spin 0.75s linear infinite" }} />
                    : "↑"}
                </button>
              </div>
            </main>

            {/* ── Sidebar ──────────────────────────────────────── */}
            {/* On mobile: hidden. On tablet+: toggled. On desktop: open by default */}
            {(bp.isDesktop ? true : sidebarOpen) && !bp.isMobile && (
              <aside style={{
                width: 232, borderLeft: "1px solid var(--border-dim)",
                background: "var(--bg-1)", display: "flex", flexDirection: "column",
                overflowY: "auto", flexShrink: 0, padding: "18px 14px",
                WebkitOverflowScrolling: "touch",
              }}>
                <div style={{ fontFamily: "var(--f-display)", fontSize: 10, letterSpacing: 3, color: "var(--t3)", marginBottom: 14, textTransform: "uppercase" }}>
                  Capabilities
                </div>

                {[
                  { icon: "🗣",  color: "#10b981", title: "Voice I/O",    desc: "Hindi & English, interrupt" },
                  { icon: "🧠",  color: "#3b82f6", title: "Concept Maps", desc: "Animated node diagrams"     },
                  { icon: "💻",  color: "#f59e0b", title: "Code Dry Run", desc: "Memory · call stack · I/O"  },
                  { icon: "∑",   color: "#8b5cf6", title: "Math Steps",   desc: "KaTeX equation proofs"      },
                  { icon: "🔀",  color: "#06b6d4", title: "Process Flow", desc: "Algorithm flowcharts"       },
                  { icon: "⚡",  color: "#f43f5e", title: "Interrupt",    desc: "Tap orb while speaking"     },
                  { icon: "🚀",  color: "#76e268", title: "NVIDIA AI",    desc: "Llama 3.1 405B"             },
                ].map((c) => (
                  <div key={c.title} style={{ display: "flex", gap: 10, padding: "9px 11px", borderRadius: 10, marginBottom: 5, background: "var(--bg-3)", border: "1px solid var(--border-dim)" }}>
                    <div style={{ fontSize: 17, flexShrink: 0, marginTop: 1 }}>{c.icon}</div>
                    <div>
                      <div style={{ fontFamily: "var(--f-display)", fontSize: 12, fontWeight: 700, color: c.color }}>{c.title}</div>
                      <div style={{ fontSize: 10, color: "var(--t3)", marginTop: 1 }}>{c.desc}</div>
                    </div>
                  </div>
                ))}

                <div style={{ marginTop: 12, padding: 13, background: "rgba(118,226,104,0.06)", border: "1px solid rgba(118,226,104,0.15)", borderRadius: 11 }}>
                  <div style={{ fontSize: 10, color: "#76e268", fontFamily: "var(--f-mono)", marginBottom: 7, letterSpacing: 2 }}>NVIDIA MODEL</div>
                  <div style={{ fontSize: 11, color: "var(--t2)", lineHeight: 1.7 }}>🚀 Llama 3.1 405B<br />📍 NVIDIA API Catalog<br />🔒 Secure API endpoint<br />💰 Free tier available</div>
                </div>

                <div style={{ marginTop: 10, padding: 13, background: "rgba(16,185,129,0.05)", border: "1px solid rgba(16,185,129,0.15)", borderRadius: 11 }}>
                  <div style={{ fontSize: 10, color: "#34d399", fontFamily: "var(--f-mono)", marginBottom: 7, letterSpacing: 2 }}>TRY SAYING</div>
                  {["Explain quicksort visually", "Integrate sin(x) dx step by step", "How does TCP/IP work?", "DP memoization with example", "हिंदी में OOP समझाओ"].map((s, i, arr) => (
                    <div key={i} onClick={() => send(s)} style={{ fontSize: 11, color: "var(--t2)", lineHeight: 1.75, borderBottom: i < arr.length - 1 ? "1px solid var(--border-dim)" : "none", padding: "3px 0", cursor: "pointer", transition: "color 0.15s" }}
                      onMouseEnter={e => e.currentTarget.style.color = "#34d399"}
                      onMouseLeave={e => e.currentTarget.style.color = "var(--t2)"}>
                      → {s}
                    </div>
                  ))}
                </div>

                <div style={{ marginTop: 10, padding: 13, background: "rgba(139,92,246,0.05)", border: "1px solid rgba(139,92,246,0.15)", borderRadius: 11 }}>
                  <div style={{ fontSize: 10, color: "var(--violet)", fontFamily: "var(--f-mono)", marginBottom: 7, letterSpacing: 2 }}>VOICE GUIDE</div>
                  <div style={{ fontSize: 10, color: "var(--t3)", lineHeight: 1.85 }}>🎤 Tap orb → speak<br />🔊 Tap orb → interrupt<br />🔇 Header toggle → mute<br />🇮🇳 Hindi auto-detected<br />↵ Enter → send text</div>
                </div>
              </aside>
            )}
          </>
        )}
      </div>
    </div>
  );
}