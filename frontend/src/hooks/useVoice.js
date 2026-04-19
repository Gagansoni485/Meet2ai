// hooks/useVoice.js
// Full voice I/O: ElevenLabs TTS (premium) → browser TTS fallback
// + Web Speech API recognition supporting Hindi & English

import { useState, useRef, useCallback, useEffect } from "react";
import axios from "axios";

export function useVoice() {
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voicesLoaded, setVoicesLoaded] = useState(false);

  const synthRef      = useRef(window.speechSynthesis);
  const audioRef      = useRef(null);
  const recogRef      = useRef(null);
  const interruptRef  = useRef(false);
  const onTranscript  = useRef(null);  // callback set by caller

  // Pre-load browser voices (they load async)
  useEffect(() => {
    const load = () => setVoicesLoaded(true);
    if (synthRef.current.getVoices().length > 0) { load(); return; }
    synthRef.current.onvoiceschanged = load;
    return () => { synthRef.current.onvoiceschanged = null; };
  }, []);

  // ── Stop everything ──────────────────────────────────────────────
  const stopAll = useCallback(() => {
    interruptRef.current = true;
    synthRef.current?.cancel();
    if (audioRef.current) {
      audioRef.current.pause();
      try { URL.revokeObjectURL(audioRef.current.src); } catch {}
      audioRef.current = null;
    }
    setSpeaking(false);
    recogRef.current?.abort();
  }, []);

  // ── Browser TTS fallback ─────────────────────────────────────────
  const browserSpeak = useCallback((text, language = "en") => {
    if (interruptRef.current) return;
    synthRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = synthRef.current.getVoices();

    if (language === "hi") {
      utterance.lang = "hi-IN";
      const hindiVoice = voices.find(
        (v) => v.lang.startsWith("hi") || v.name.toLowerCase().includes("hindi")
      );
      if (hindiVoice) utterance.voice = hindiVoice;
    } else {
      utterance.lang = "en-US";
      const engVoice =
        voices.find((v) => v.name.includes("Google UK English Female")) ||
        voices.find((v) => v.name.includes("Samantha")) ||
        voices.find((v) => v.name.includes("Karen")) ||
        voices.find((v) => v.lang === "en-US" && !v.name.includes("Male")) ||
        voices.find((v) => v.lang.startsWith("en"));
      if (engVoice) utterance.voice = engVoice;
    }

    utterance.rate   = language === "hi" ? 0.82 : 0.88;
    utterance.pitch  = 1.05;
    utterance.volume = 1;

    utterance.onstart  = () => setSpeaking(true);
    utterance.onend    = () => setSpeaking(false);
    utterance.onerror  = () => setSpeaking(false);

    // Chrome quirk: long utterances get cut off — split at sentence boundaries
    const MAX_CHUNK = 180;
    if (text.length > MAX_CHUNK) {
      const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
      let delay = 0;
      sentences.forEach((sentence, i) => {
        const u = new SpeechSynthesisUtterance(sentence.trim());
        if (utterance.voice) u.voice = utterance.voice;
        u.lang   = utterance.lang;
        u.rate   = utterance.rate;
        u.pitch  = utterance.pitch;
        u.volume = utterance.volume;
        if (i === 0) u.onstart = () => setSpeaking(true);
        if (i === sentences.length - 1) u.onend = () => setSpeaking(false);
        setTimeout(() => {
          if (!interruptRef.current) synthRef.current.speak(u);
        }, delay);
        delay += 100;
      });
      return;
    }

    synthRef.current.speak(utterance);
  }, []);

  // ── Main speak function ──────────────────────────────────────────
  const speak = useCallback(
    async (text, language = "en") => {
      if (!voiceEnabled || !text) return;
      stopAll();
      interruptRef.current = false;

      try {
        const res = await axios.post(
          "/api/tts",
          { text, language },
          { timeout: 15000 }
        );

        // Backend says to use browser (no ElevenLabs key configured)
        if (res.data?.useBrowser) {
          browserSpeak(text, language);
          return;
        }

        // ElevenLabs returned audio blob
        if (interruptRef.current) return;

        const blob = new Blob([res.data], { type: "audio/mpeg" });
        const url  = URL.createObjectURL(blob);
        const audio = new Audio(url);
        audioRef.current = audio;
        setSpeaking(true);

        audio.onended = () => {
          setSpeaking(false);
          URL.revokeObjectURL(url);
          audioRef.current = null;
        };
        audio.onerror = () => {
          setSpeaking(false);
          browserSpeak(text, language);
        };

        await audio.play().catch(() => browserSpeak(text, language));
      } catch {
        // Network error or ElevenLabs unavailable — fall back
        if (!interruptRef.current) browserSpeak(text, language);
      }
    },
    [voiceEnabled, stopAll, browserSpeak]
  );

  // ── Start listening ──────────────────────────────────────────────
  const startListening = useCallback((callback) => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice recognition is not supported in this browser. Please use Chrome, Edge, or Safari.");
      return;
    }

    stopAll();
    onTranscript.current = callback;

    const recognition = new SpeechRecognition();
    recognition.continuous       = false;
    recognition.interimResults   = true;
    recognition.lang             = "en-IN"; // handles both Hindi & English
    recognition.maxAlternatives  = 1;

    recognition.onstart  = () => {
      console.log("[Voice] Recognition started");
      setListening(true);
    };

    recognition.onresult = (e) => {
      const transcript = Array.from(e.results)
        .map((r) => r[0].transcript)
        .join("");
      const isFinal = e.results[e.results.length - 1].isFinal;
      console.log("[Voice] Transcript:", transcript, "Final:", isFinal);
      if (onTranscript.current) onTranscript.current(transcript, isFinal);
    };

    recognition.onend   = () => { 
      console.log("[Voice] Recognition ended");
      setListening(false); 
      recogRef.current = null; 
    };
    
    recognition.onerror = (e) => {
      console.error("[Voice] Recognition error:", e.error);
      
      // Handle specific errors
      if (e.error === 'not-allowed' || e.error === 'permission-denied') {
        alert("Microphone permission denied. Please allow microphone access in your browser settings.");
      } else if (e.error === 'no-speech') {
        console.log("[Voice] No speech detected");
      } else if (e.error === 'network') {
        alert("Network error. Please check your internet connection.");
      }
      
      setListening(false);
      recogRef.current = null;
    };

    recogRef.current = recognition;
    
    try {
      recognition.start();
      console.log("[Voice] Starting recognition...");
    } catch (err) {
      console.error("[Voice] Failed to start:", err);
      alert("Failed to start voice recognition. Please try again.");
      setListening(false);
    }
  }, [stopAll]);

  const stopListening = useCallback(() => {
    recogRef.current?.stop();
    setListening(false);
  }, []);

  return {
    speaking, listening, voiceEnabled,
    setVoiceEnabled,
    speak, stopAll,
    startListening, stopListening,
  };
}
