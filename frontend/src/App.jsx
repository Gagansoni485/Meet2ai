// App.jsx — ARIA EdTech Agent Main UI
import React, { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import MessageBubble from "./components/MessageBubble";
import VoiceOrb from "./components/VoiceOrb";
import { useVoice } from "./hooks/useVoice";

const QUICK_PROMPTS = [
  { label: "Recursion 🔄",       text: "Explain recursion with a detailed concept map and an example" },
  { label: "Bubble Sort 💻",     text: "Show me bubble sort in Python with a complete step-by-step dry run" },
  { label: "Quadratic 📐",       text: "Derive and explain the quadratic formula step by step with math visualization" },
  { label: "React Hooks ⚛️",    text: "Explain React useState and useEffect with code examples and dry run" },
  { label: "Binary Search 🔍",   text: "Explain binary search algorithm with code dry run showing all steps" },
  { label: "HTTP Flow 🌐",       text: "Explain how an HTTP request works end to end as a process flow diagram" },
  { label: "OOP Concepts 🏗",    text: "Explain Object Oriented Programming concepts with a visual concept map" },
  { label: "हिंदी में समझाओ 🇮🇳", text: "मुझे Python के loops और functions हिंदी में visual के साथ समझाओ" },
];

export default function App() {
  const [messages,       setMessages]       = useState([]);
  const [input,          setInput]          = useState("");
  const [loading,        setLoading]        = useState(false);
  const [language,       setLanguage]       = useState("en");
  const [interrupted,    setInterrupted]    = useState(false);
  const [apiStatus,      setApiStatus]      = useState({ nvidia:false, elevenlabs:false, loaded:false });
  const [sidebarOpen,    setSidebarOpen]    = useState(true);
  const [retryCount,     setRetryCount]     = useState(0);
  const [connectionError, setConnectionError] = useState(false);

  const endRef    = useRef(null);
  const taRef     = useRef(null);
  const voice     = useVoice();

  // ── Health check ──────────────────────────────────────────────────
  useEffect(() => {
    const checkHealth = async () => {
      try {
        const { data } = await axios.get("/api/health", { timeout: 5000 });
        setApiStatus({
          nvidia:     data.services?.nvidia?.configured   ?? false,
          elevenlabs: data.services?.elevenlabs?.configured ?? false,
          loaded: true,
        });
        setConnectionError(false);
      } catch (err) {
        console.error("Health check failed:", err);
        setApiStatus({ nvidia:false, elevenlabs:false, loaded:true });
        setConnectionError(true);
      }
    };
    
    checkHealth();
    // Retry health check every 30 seconds if there's an error
    const interval = setInterval(() => {
      if (connectionError) checkHealth();
    }, 30000);
    
    return () => clearInterval(interval);
  }, [connectionError]);

  // ── Welcome message ───────────────────────────────────────────────
  useEffect(() => {
    setMessages([{
      id: 1, role:"assistant",
      content: "Namaste! I'm **ARIA** — your AI learning companion powered by NVIDIA AI.\n\nI can:\n- Explain any **concept** with animated diagrams\n- Show **code** executing step-by-step with memory visualization\n- Solve **math** with detailed equation proofs\n- Draw **process flows** for algorithms\n- Speak to you naturally in **Hindi** or **English**\n\nTap the **microphone orb** to speak, or type below. What shall we learn today?",
      display: "Namaste! I'm **ARIA** — your AI learning companion powered by NVIDIA AI.\n\nI can:\n- Explain any **concept** with animated diagrams\n- Show **code** executing step-by-step with memory visualization\n- Solve **math** with detailed equation proofs\n- Draw **process flows** for algorithms\n- Speak to you naturally in **Hindi** or **English**\n\nTap the **microphone orb** to speak, or type below. What shall we learn today?",
      language: "en", timestamp: Date.now(),
    }]);
  }, []);

  // ── Auto-scroll ───────────────────────────────────────────────────
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior:"smooth" });
  }, [messages, loading]);

  // ── Detect Hindi from input ───────────────────────────────────────
  useEffect(() => {
    if (/[\u0900-\u097F]/.test(input)) setLanguage("hi");
  }, [input]);

  // ── Send message ──────────────────────────────────────────────────
  const send = useCallback(async (text = input) => {
    const trimmed = (typeof text === "string" ? text : input).trim();
    if (!trimmed || loading) return;

    voice.stopAll();
    setInterrupted(false);

    const userMsg = {
      id: Date.now(), role:"user",
      content: trimmed, language, timestamp: Date.now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    if (taRef.current) { taRef.current.style.height = "auto"; }
    setLoading(true);

    try {
      // Get conversation history (last 15 messages for better context)
      const history = messages
        .filter(m => m.id !== 1) // Skip welcome message
        .slice(-15)  // Increased from 10 to 15 for better context
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      const { data } = await axios.post("/api/chat", {
        messages: [...history, { role:"user", content:trimmed }],
        language,
      }, { 
        timeout: 90000,  // Increased to 90 seconds
        validateStatus: (status) => status < 500 // Don't throw on 4xx errors
      });

      // Handle error responses
      if (data.error) {
        throw new Error(data.error);
      }

      console.log("[Frontend] Received response:", {
        hasSpeech: !!data.speech,
        hasDisplay: !!data.display,
        hasVisualization: !!data.visualization,
        visualizationType: data.visualization?.type,
        displayPreview: data.display?.substring(0, 100)
      });

      const detectedLang = data.language || language;
      if (data.language) setLanguage(data.language);

      const aiMsg = {
        id: Date.now()+1, role:"assistant",
        content:       data.speech   || "",
        display:       data.display  || data.speech || "",
        visualization: data.visualization || null,
        secondaryVisualization: data.secondaryVisualization || null,
        notes:         data.notes || [],
        language: detectedLang,
        model:    data.model,
        timestamp: Date.now(),
      };

      console.log("[Frontend] Created message:", {
        hasContent: !!aiMsg.content,
        hasDisplay: !!aiMsg.display,
        hasVisualization: !!aiMsg.visualization,
        visualizationType: aiMsg.visualization?.type
      });

      setMessages((prev) => [...prev, aiMsg]);
      setRetryCount(0); // Reset retry count on success

      // Speak after short delay (let React render first)
      if (voice.voiceEnabled && data.speech) {
        setTimeout(() => voice.speak(data.speech, detectedLang), 250);
      }
    } catch (err) {
      console.error("Chat error:", err);
      const isNetworkError = !err.response || err.code === "ECONNABORTED" || err.code === "ERR_NETWORK";
      const detail = err.response?.data?.error || err.message || "Unknown error";
      
      const errMsg = {
        id: Date.now()+1, role:"assistant",
        content: `Error: ${detail}`,
        display: `⚠️ **Error:** ${detail}\n\n${
          isNetworkError
            ? "**Connection Error**\n\nCannot reach the backend server. Please check:\n1. Backend is running: `cd backend && npm run dev`\n2. Backend is accessible at http://localhost:5000\n3. No firewall blocking the connection"
            : !apiStatus.nvidia
            ? "**NVIDIA API Not Configured**\n\nSteps to fix:\n1. Get API key from: https://build.nvidia.com/\n2. Add to `backend/.env`: `NVIDIA_API_KEY=your_key_here`\n3. Restart backend server"
            : "Check the backend terminal for more details."
        }`,
        language:"en", timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errMsg]);
      
      // Track retry attempts
      if (isNetworkError) {
        setRetryCount(prev => prev + 1);
      }
    } finally {
      setLoading(false);
    }
  }, [input, loading, messages, language, voice, apiStatus.nvidia]);

  // ── Orb click: speak → interrupt / idle → listen ─────────────────
  const handleOrb = useCallback(() => {
    if (voice.speaking) {
      voice.stopAll();
      setInterrupted(true);
      setTimeout(() => setInterrupted(false), 2400);
    } else if (voice.listening) {
      voice.stopListening();
    } else {
      voice.startListening((transcript, isFinal) => {
        setInput(transcript);
        if (isFinal && transcript.trim()) {
          setTimeout(() => send(transcript.trim()), 320);
        }
      });
    }
  }, [voice, send]);

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    const ta = taRef.current;
    if (ta) { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 130) + "px"; }
  };

  const isHindi = /[\u0900-\u097F]/.test(input);

  // ── Pill helper ───────────────────────────────────────────────────
  const Pill = ({ ok, label, optional }) => (
    <div style={{
      display:"flex", alignItems:"center", gap:5,
      background:"var(--bg-4)", border:"1px solid var(--border-dim)",
      borderRadius:20, padding:"3px 11px",
      fontSize:10.5, fontFamily:"var(--f-mono)",
      color: ok ? "#34d399" : optional ? "#f59e0b" : "#f87171",
    }}>
      <div style={{ width:5, height:5, borderRadius:"50%", background: ok?"#10b981":optional?"#f59e0b":"#ef4444" }} />
      {label}{optional && !ok ? " (opt)" : ""}
    </div>
  );

  return (
    <div style={{ height:"100vh", display:"flex", flexDirection:"column", overflow:"hidden" }}>

      {/* ══ HEADER ════════════════════════════════════════════════════ */}
      <header className="glass" style={{
        display:"flex", alignItems:"center", gap:14,
        padding:"0 22px", height:58, flexShrink:0,
        borderBottom:"1px solid var(--border-dim)", zIndex:20,
      }}>
        {/* Logo */}
        <div style={{ display:"flex", alignItems:"center", gap:11 }}>
          <div style={{
            width:38, height:38, borderRadius:11,
            background:"linear-gradient(135deg, #3b82f6, #8b5cf6)",
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:19, boxShadow:"0 0 22px rgba(59,130,246,0.35)",
          }}>🎓</div>
          <div>
            <div style={{ fontFamily:"var(--f-display)", fontWeight:800, fontSize:19, letterSpacing:0.5 }}>
              ARIA
            </div>
            <div style={{ fontSize:9.5, color:"var(--t3)", fontFamily:"var(--f-mono)", letterSpacing:2.5 }}>
              EDTECH · NVIDIA AI
            </div>
          </div>
        </div>

        {/* Status pills */}
        {apiStatus.loaded && (
          <div style={{ display:"flex", gap:7, marginLeft:12 }}>
            <Pill ok={apiStatus.nvidia}    label="NVIDIA API" />
            <Pill ok={apiStatus.elevenlabs} label="ElevenLabs" optional />
          </div>
        )}

        {/* Status indicators */}
        <div style={{ marginLeft:"auto", display:"flex", gap:10, alignItems:"center" }}>
          {connectionError && (
            <div style={{
              background:"rgba(239,68,68,0.12)", border:"1px solid rgba(239,68,68,0.35)",
              color:"#fca5a5", borderRadius:20, padding:"3px 12px",
              fontSize:11, animation:"fadeIn 0.2s ease",
            }}>⚠️ Backend Offline</div>
          )}
          {interrupted && (
            <div style={{
              background:"rgba(244,63,94,0.12)", border:"1px solid rgba(244,63,94,0.35)",
              color:"#fca5a5", borderRadius:20, padding:"3px 12px",
              fontSize:11, animation:"fadeIn 0.2s ease",
            }}>⚡ Interrupted</div>
          )}
          {voice.speaking && (
            <div style={{ display:"flex", alignItems:"center", gap:5, color:"var(--blue-l)", fontSize:11 }}>
              <div style={{ display:"flex",gap:2,alignItems:"center" }}>
                {[1,2,3].map(i=>(
                  <div key={i} style={{ width:3,height:[8,14,10][i-1], background:"var(--blue)", borderRadius:2, animation:`soundBar 0.5s ease ${i*0.1}s infinite` }}/>
                ))}
              </div>
              Speaking
            </div>
          )}
          {voice.listening && (
            <div style={{ display:"flex", alignItems:"center", gap:5, color:"#34d399", fontSize:11 }}>
              <div style={{ width:7, height:7, borderRadius:"50%", background:"#10b981", animation:"pulseRing 0.7s ease-in-out infinite" }} />
              Listening
            </div>
          )}

          {/* Language toggle */}
          <div style={{
            display:"flex", borderRadius:9, overflow:"hidden",
            border:"1px solid var(--border-mid)", flexShrink:0,
          }}>
            {["en","hi"].map((lang) => (
              <button key={lang} onClick={()=>setLanguage(lang)} style={{
                padding:"5px 14px", fontSize:11.5,
                background: language===lang ? "rgba(59,130,246,0.18)" : "transparent",
                color: language===lang ? "var(--blue-l)" : "var(--t3)",
                border:"none", cursor:"pointer",
                fontFamily:"var(--f-display)", fontWeight: language===lang?700:400,
                transition:"all 0.2s",
              }}>
                {lang==="en" ? "🇬🇧 EN" : "🇮🇳 HI"}
              </button>
            ))}
          </div>

          {/* Voice toggle */}
          <button onClick={()=>{ voice.setVoiceEnabled(v=>!v); if(voice.speaking) voice.stopAll(); }} style={{
            background: voice.voiceEnabled ? "rgba(59,130,246,0.1)" : "rgba(255,255,255,0.04)",
            border:`1px solid ${voice.voiceEnabled?"rgba(59,130,246,0.35)":"var(--border-dim)"}`,
            color: voice.voiceEnabled ? "var(--blue-l)" : "var(--t3)",
            borderRadius:9, padding:"5px 14px", cursor:"pointer",
            fontSize:11.5, fontFamily:"var(--f-display)", transition:"all 0.2s",
          }}>
            {voice.voiceEnabled ? "🔊 Voice" : "🔇 Muted"}
          </button>

          {/* Sidebar toggle */}
          <button onClick={()=>setSidebarOpen(o=>!o)} style={{
            background:"transparent", border:"1px solid var(--border-dim)",
            color:"var(--t3)", borderRadius:9, padding:"5px 12px",
            cursor:"pointer", fontSize:13, transition:"all 0.2s",
          }}>
            {sidebarOpen ? "⊟" : "⊞"}
          </button>
        </div>
      </header>

      {/* ══ BODY ══════════════════════════════════════════════════════ */}
      <div style={{ flex:1, display:"flex", overflow:"hidden" }}>

        {/* ── Chat column ─────────────────────────────────────────── */}
        <main style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden", minWidth:0 }}>

          {/* Messages */}
          <div style={{ flex:1, overflowY:"auto", padding:"22px 28px 10px" }}>
            {messages.map((msg) => <MessageBubble key={msg.id} msg={msg} />)}

            {/* Typing indicator */}
            {loading && (
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:22, animation:"fadeUp 0.3s ease" }}>
                <div style={{
                  width:34,height:34,borderRadius:"50%",
                  background:"linear-gradient(135deg,#3b82f6,#8b5cf6)",
                  display:"flex",alignItems:"center",justifyContent:"center",
                  fontFamily:"var(--f-display)",fontWeight:800,fontSize:14,color:"white",
                }}>A</div>
                <div style={{
                  background:"var(--bg-4)", border:"1px solid var(--border-dim)",
                  borderRadius:"4px 18px 18px 18px", padding:"14px 20px",
                  display:"flex",gap:7,alignItems:"center",
                }}>
                  {[0,1,2].map(i=>(
                    <div key={i} style={{
                      width:8,height:8,borderRadius:"50%",
                      background:"var(--blue)",
                      animation:`soundBar 0.9s ease-in-out ${i*0.18}s infinite`,
                    }}/>
                  ))}
                  <span style={{ marginLeft:5,color:"var(--t3)",fontSize:11.5,fontFamily:"var(--f-mono)" }}>
                    ARIA is thinking…
                  </span>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick prompts */}
          <div style={{
            display:"flex", gap:7, padding:"10px 28px",
            overflowX:"auto", borderTop:"1px solid var(--border-dim)",
            flexShrink:0, alignItems:"center",
          }}>
            <span style={{ color:"var(--t3)", fontSize:10.5, fontFamily:"var(--f-mono)", whiteSpace:"nowrap", flexShrink:0 }}>TRY:</span>
            {QUICK_PROMPTS.map((q,i)=>(
              <button key={i} onClick={()=>send(q.text)} style={{
                background:"var(--bg-4)", border:"1px solid var(--border-dim)",
                color:"var(--t2)", borderRadius:20, padding:"5px 15px",
                fontSize:11.5, cursor:"pointer", whiteSpace:"nowrap",
                fontFamily:"var(--f-body)", flexShrink:0, transition:"all 0.2s ease",
              }}
              onMouseEnter={e=>{
                e.currentTarget.style.background="var(--bg-5)";
                e.currentTarget.style.color="var(--blue-l)";
                e.currentTarget.style.borderColor="rgba(59,130,246,0.4)";
              }}
              onMouseLeave={e=>{
                e.currentTarget.style.background="var(--bg-4)";
                e.currentTarget.style.color="var(--t2)";
                e.currentTarget.style.borderColor="var(--border-dim)";
              }}>
                {q.label}
              </button>
            ))}
          </div>

          {/* Input bar */}
          <div style={{
            display:"flex", alignItems:"flex-end", gap:12,
            padding:"14px 28px 20px",
            background:"var(--bg-1)", borderTop:"1px solid var(--border-dim)",
            flexShrink:0,
          }}>
            {/* Orb */}
            <VoiceOrb
              speaking={voice.speaking}
              listening={voice.listening}
              onClick={handleOrb}
              size={62}
            />

            {/* Textarea */}
            <div style={{ flex:1, position:"relative" }}>
              <textarea
                ref={taRef}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKey}
                rows={1}
                placeholder={
                  voice.listening ? "🎤 Listening… speak clearly"
                  : voice.speaking ? "🔊 Speaking — tap orb to interrupt"
                  : language==="hi" ? "यहाँ टाइप करें, या माइक बटन दबाएं…"
                  : "Ask anything — concept, code, math, or speak Hindi…"
                }
                style={{
                  width:"100%",
                  background:"var(--bg-3)",
                  border:`1.5px solid ${voice.listening?"#10b981":voice.speaking?"var(--blue)":"var(--border-mid)"}`,
                  borderRadius:14, padding:"12px 16px 12px 16px",
                  color:"var(--t1)", fontSize:14,
                  fontFamily: isHindi ? "var(--f-hindi)" : "var(--f-body)",
                  outline:"none", resize:"none", lineHeight:1.55,
                  transition:"border-color 0.2s ease",
                  minHeight:48, maxHeight:130,
                  boxSizing:"border-box",
                }}
              />
              <span style={{
                position:"absolute", bottom:10, right:14,
                fontSize:9.5, color:"var(--t3)", fontFamily:"var(--f-mono)",
                pointerEvents:"none",
              }}>↵ send</span>
            </div>

            {/* Send button */}
            <button
              onClick={()=>send()}
              disabled={!input.trim() || loading}
              className={input.trim() && !loading ? "glow-btn" : ""}
              style={{
                width:50, height:50, borderRadius:14, flexShrink:0,
                background: input.trim()&&!loading
                  ? "linear-gradient(135deg, #3b82f6, #8b5cf6)"
                  : "var(--bg-4)",
                border:`1px solid ${input.trim()&&!loading?"transparent":"var(--border-dim)"}`,
                color: input.trim()&&!loading ? "white" : "var(--t3)",
                cursor: input.trim()&&!loading ? "pointer" : "not-allowed",
                display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:21, transition:"all 0.2s ease",
                boxShadow: input.trim()&&!loading ? "0 0 22px rgba(59,130,246,0.35)" : "none",
              }}
            >
              {loading
                ? <div style={{ width:18,height:18,borderRadius:"50%",border:"2px solid rgba(255,255,255,0.3)",borderTopColor:"white",animation:"spin 0.75s linear infinite" }}/>
                : "↑"
              }
            </button>
          </div>
        </main>

        {/* ── Sidebar ─────────────────────────────────────────────── */}
        {sidebarOpen && (
          <aside style={{
            width:232, borderLeft:"1px solid var(--border-dim)",
            background:"var(--bg-1)",
            display:"flex", flexDirection:"column",
            overflowY:"auto", flexShrink:0,
            padding:"18px 14px",
          }}>
            <div style={{
              fontFamily:"var(--f-display)", fontSize:10.5, letterSpacing:3,
              color:"var(--t3)", marginBottom:14, textTransform:"uppercase",
            }}>Capabilities</div>

            {[
              { icon:"🗣",  color:"#10b981", title:"Voice I/O",     desc:"Hindi & English, interrupt" },
              { icon:"🧠",  color:"#3b82f6", title:"Concept Maps",  desc:"Animated node diagrams"     },
              { icon:"💻",  color:"#f59e0b", title:"Code Dry Run",  desc:"Memory · call stack · I/O"  },
              { icon:"∑",   color:"#8b5cf6", title:"Math Steps",    desc:"KaTeX equation proofs"      },
              { icon:"🔀",  color:"#06b6d4", title:"Process Flow",  desc:"Algorithm flowcharts"       },
              { icon:"⚡",  color:"#f43f5e", title:"Interrupt",     desc:"Tap orb while speaking"     },
              { icon:"🚀",  color:"#76e268", title:"NVIDIA AI",     desc:"Llama 3.1 405B"             },
            ].map((c)=>(
              <div key={c.title} style={{
                display:"flex", gap:10, padding:"9px 11px",
                borderRadius:10, marginBottom:5,
                background:"var(--bg-3)", border:"1px solid var(--border-dim)",
              }}>
                <div style={{ fontSize:17, flexShrink:0, marginTop:1 }}>{c.icon}</div>
                <div>
                  <div style={{ fontFamily:"var(--f-display)", fontSize:12, fontWeight:700, color:c.color }}>{c.title}</div>
                  <div style={{ fontSize:10.5, color:"var(--t3)", marginTop:1 }}>{c.desc}</div>
                </div>
              </div>
            ))}

            {/* NVIDIA Model info */}
            <div style={{
              marginTop:12, padding:13,
              background:"rgba(118,226,104,0.06)",
              border:"1px solid rgba(118,226,104,0.15)",
              borderRadius:11,
            }}>
              <div style={{ fontSize:10, color:"#76e268", fontFamily:"var(--f-mono)", marginBottom:7, letterSpacing:2 }}>NVIDIA MODEL</div>
              <div style={{ fontSize:11, color:"var(--t2)", lineHeight:1.7 }}>
                🚀 Llama 3.1 405B<br/>
                📍 NVIDIA API Catalog<br/>
                🔒 Secure API endpoint<br/>
                💰 Free tier available
              </div>
            </div>

            {/* Try saying */}
            <div style={{
              marginTop:10, padding:13,
              background:"rgba(16,185,129,0.05)",
              border:"1px solid rgba(16,185,129,0.15)",
              borderRadius:11,
            }}>
              <div style={{ fontSize:10, color:"#34d399", fontFamily:"var(--f-mono)", marginBottom:7, letterSpacing:2 }}>TRY SAYING</div>
              {[
                "Explain quicksort visually",
                "Integrate sin(x) dx step by step",
                "How does TCP/IP work?",
                "DP memoization with example",
                "हिंदी में OOP समझाओ",
              ].map((s,i)=>(
                <div key={i} onClick={()=>send(s)} style={{
                  fontSize:11, color:"var(--t2)", lineHeight:1.75,
                  borderBottom: i<4?"1px solid var(--border-dim)":"none",
                  padding:"3px 0", cursor:"pointer", transition:"color 0.15s",
                }}
                onMouseEnter={e=>e.currentTarget.style.color="#34d399"}
                onMouseLeave={e=>e.currentTarget.style.color="var(--t2)"}
                >
                  → {s}
                </div>
              ))}
            </div>

            {/* Voice guide */}
            <div style={{
              marginTop:10, padding:13,
              background:"rgba(139,92,246,0.05)",
              border:"1px solid rgba(139,92,246,0.15)",
              borderRadius:11,
            }}>
              <div style={{ fontSize:10, color:"var(--violet)", fontFamily:"var(--f-mono)", marginBottom:7, letterSpacing:2 }}>VOICE GUIDE</div>
              <div style={{ fontSize:10.5, color:"var(--t3)", lineHeight:1.85 }}>
                🎤 Tap orb → speak<br/>
                🔊 Tap orb → interrupt<br/>
                🔇 Header toggle → mute<br/>
                🇮🇳 Hindi auto-detected<br/>
                ↵ Enter → send text
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
