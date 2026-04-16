// server.js — ARIA EdTech Agent Backend
// NVIDIA API + ElevenLabs TTS + Express

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const chatRouter = require("./routes/chat");
const ttsRouter = require("./routes/tts");
const healthRouter = require("./routes/health");

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

// ── Security headers ───────────────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
}));

// ── CORS ───────────────────────────────────────────────────────────────────
app.use(cors({
  origin: [FRONTEND_URL, "http://localhost:5173", "http://localhost:3000"],
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
}));

// ── Body parser ────────────────────────────────────────────────────────────
app.use(express.json({ limit: "4mb" }));
app.use(express.urlencoded({ extended: true }));

// ── Logger ─────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// ── Rate limiting ──────────────────────────────────────────────────────────
const apiLimiter = rateLimit({
  windowMs: 60 * 1000,    // 1 minute window
  max: 40,                 // 40 requests per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please slow down." },
});

const ttsLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: { error: "TTS rate limit hit." },
});

// ── Routes ─────────────────────────────────────────────────────────────────
app.use("/api/health", healthRouter);
app.use("/api/chat", apiLimiter, chatRouter);
app.use("/api/tts", ttsLimiter, ttsRouter);

// ── 404 fallback ───────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.path} not found` });
});

// ── Global error handler ───────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("[Unhandled Error]", err);
  res.status(500).json({ error: "Internal server error", detail: err.message });
});

// ── Start server ───────────────────────────────────────────────────────────
app.listen(PORT, () => {
  const divider = "═".repeat(54);
  const hasNvidiaKey = process.env.NVIDIA_API_KEY && process.env.NVIDIA_API_KEY !== "your_nvidia_api_key_here";
  console.log(`\n${divider}`);
  console.log(`  🎓 ARIA EdTech Backend — NVIDIA API Edition`);
  console.log(`${divider}`);
  console.log(`  Server  : http://localhost:${PORT}`);
  console.log(`  Frontend: ${FRONTEND_URL}`);
  console.log(`  Model   : ${process.env.NVIDIA_MODEL_ID || "meta/llama-3.1-405b-instruct"}`);
  console.log(`  Endpoint: https://integrate.api.nvidia.com/v1`);
  console.log(`  NVIDIA API: ${hasNvidiaKey ? "✅ Set" : "❌ MISSING — set NVIDIA_API_KEY in .env"}`);
  console.log(`  ElevenLabs: ${process.env.ELEVENLABS_API_KEY ? "✅ Set" : "⚠️  Not set (browser TTS fallback)"}`);
  console.log(`${divider}\n`);
});

module.exports = app;
