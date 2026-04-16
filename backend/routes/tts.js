// routes/tts.js
// Text-to-speech: ElevenLabs (premium) with browser TTS fallback signal

const express = require("express");
const router = express.Router();
const https = require("https");

// POST /api/tts
router.post("/", async (req, res) => {
  const { text, language = "en" } = req.body;

  if (!text || typeof text !== "string") {
    return res.status(400).json({ error: "text string required" });
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;

  // No ElevenLabs key → tell frontend to use browser TTS
  if (!apiKey || apiKey.trim() === "") {
    return res.status(200).json({
      useBrowser: true,
      reason: "ElevenLabs API key not configured — using browser TTS",
    });
  }

  const voiceId =
    language === "hi"
      ? process.env.ELEVENLABS_VOICE_HI || "pNInz6obpgDQGcFmaJgB"
      : process.env.ELEVENLABS_VOICE_EN || "21m00Tcm4TlvDq8ikWAM";

  // Trim text to safe limit
  const safeText = text.slice(0, 2500);

  const body = JSON.stringify({
    text: safeText,
    model_id: "eleven_multilingual_v2",
    voice_settings: {
      stability: 0.5,
      similarity_boost: 0.85,
      style: 0.3,
      use_speaker_boost: true,
    },
  });

  const options = {
    hostname: "api.elevenlabs.io",
    path: `/v1/text-to-speech/${voiceId}`,
    method: "POST",
    headers: {
      "xi-api-key": apiKey,
      "Content-Type": "application/json",
      "Content-Length": Buffer.byteLength(body),
      Accept: "audio/mpeg",
    },
  };

  res.setHeader("Content-Type", "audio/mpeg");
  res.setHeader("Transfer-Encoding", "chunked");
  res.setHeader("Cache-Control", "no-cache");

  const proxyReq = https.request(options, (proxyRes) => {
    if (proxyRes.statusCode !== 200) {
      // Read error body
      let errData = "";
      proxyRes.on("data", (d) => (errData += d));
      proxyRes.on("end", () => {
        console.error("[ElevenLabs Error]", proxyRes.statusCode, errData);
        // Headers not sent yet if status wasn't 200
        res.status(200).json({ useBrowser: true, reason: `ElevenLabs error ${proxyRes.statusCode}` });
      });
      return;
    }
    proxyRes.pipe(res);
  });

  proxyReq.on("error", (err) => {
    console.error("[TTS proxy error]", err.message);
    if (!res.headersSent) {
      res.status(200).json({ useBrowser: true, reason: "TTS network error" });
    }
  });

  proxyReq.write(body);
  proxyReq.end();
});

module.exports = router;
