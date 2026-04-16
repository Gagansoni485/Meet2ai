// routes/health.js
const express = require("express");
const router = express.Router();

// GET /api/health
router.get("/", async (req, res) => {
  const modelId = process.env.NVIDIA_MODEL_ID || "meta/llama-3.1-405b-instruct";

  // Check NVIDIA API key present
  const hasNvidiaKey = !!(process.env.NVIDIA_API_KEY && process.env.NVIDIA_API_KEY !== "your_nvidia_api_key_here");
  const hasElevenLabs = !!(process.env.ELEVENLABS_API_KEY && process.env.ELEVENLABS_API_KEY.trim());

  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    services: {
      nvidia: {
        configured: hasNvidiaKey,
        model: modelId,
        endpoint: "https://integrate.api.nvidia.com/v1",
      },
      elevenlabs: {
        configured: hasElevenLabs,
        fallback: "browser-tts",
      },
    },
    node: process.version,
    env: process.env.NODE_ENV || "development",
  });
});

module.exports = router;
