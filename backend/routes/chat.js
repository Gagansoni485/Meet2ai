// routes/chat.js
// Handles all AI chat requests via multiple providers

const express = require("express");
const router = express.Router();
const { callNvidiaAPI } = require("../utils/nvidiaClient");
const { callOpenAI } = require("../utils/openaiClient");
const { callGroq } = require("../utils/groqClient");
const { callGemini } = require("../utils/geminiClient");
const { SYSTEM_PROMPT } = require("../utils/systemPrompt");

// POST /api/chat
router.post("/", async (req, res) => {
  const { messages, language = "en" } = req.body;

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "messages array is required" });
  }

  // Validate and clean message format - ensure alternating roles
  let validMessages = messages
    .filter((m) => m.role && m.content && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content }));

  // Ensure roles alternate properly
  const cleanedMessages = [];
  let lastRole = null;
  
  for (const msg of validMessages) {
    // Skip consecutive messages with same role
    if (msg.role !== lastRole) {
      cleanedMessages.push(msg);
      lastRole = msg.role;
    }
  }

  if (cleanedMessages.length === 0) {
    return res.status(400).json({ error: "No valid messages found" });
  }

  const systemPrompt = SYSTEM_PROMPT + `\n\nUser's preferred language: ${language === "hi" ? "Hindi" : "English"}`;

  try {
    // Choose AI provider based on env variable
    const provider = process.env.AI_PROVIDER || "gemini";
    let response;
    
    if (provider === "nvidia") {
      response = await callNvidiaAPI(cleanedMessages, systemPrompt);
    } else if (provider === "openai") {
      response = await callOpenAI(cleanedMessages, systemPrompt);
    } else if (provider === "groq") {
      response = await callGroq(cleanedMessages, systemPrompt);
    } else {
      response = await callGemini(cleanedMessages, systemPrompt);
    }
    
    const rawText = response.content.trim();
    
    console.log("[Raw Response Preview]", rawText.substring(0, 200));
    
    // Remove any markdown code blocks if present
    let cleanText = rawText;
    if (rawText.startsWith("```json") || rawText.startsWith("```")) {
      cleanText = rawText.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim();
      console.log("[Cleaned] Removed markdown code blocks");
    }
    
    // Remove any text before the JSON (like "Visualization Type: studynotes" or "Language: English")
    // Find the FIRST occurrence of '{' which should be the start of JSON
    const jsonStart = cleanText.indexOf('{');
    if (jsonStart > 0) {
      const removedText = cleanText.substring(0, jsonStart).trim();
      console.log("[Cleaned] Removed text before JSON:", removedText.substring(0, 100));
      cleanText = cleanText.substring(jsonStart);
    }
    
    // Also remove any text after the last '}' (in case there's trailing text)
    const jsonEnd = cleanText.lastIndexOf('}');
    if (jsonEnd > 0 && jsonEnd < cleanText.length - 1) {
      const removedText = cleanText.substring(jsonEnd + 1).trim();
      if (removedText) {
        console.log("[Cleaned] Removed text after JSON:", removedText.substring(0, 100));
        cleanText = cleanText.substring(0, jsonEnd + 1);
      }
    }
    
    // Remove any explanatory text between JSON fields (like "And here are the notes:")
    // This is a common error where AI adds text between fields
    // Only remove if it contains specific phrases that indicate explanatory text
    cleanText = cleanText.replace(/,\s*And here [^{}\[\]"]*?"/g, ',');
    cleanText = cleanText.replace(/,\s*Here is [^{}\[\]"]*?"/g, ',');
    cleanText = cleanText.replace(/,\s*Here are [^{}\[\]"]*?"/g, ',');
    cleanText = cleanText.replace(/,\s*The following [^{}\[\]"]*?"/g, ',');

    // Fix control characters in JSON - more sophisticated approach
    // We need to only escape control chars INSIDE string values, not in JSON structure
    function fixJSONControlChars(jsonStr) {
      let result = '';
      let inString = false;
      let escapeNext = false;
      
      for (let i = 0; i < jsonStr.length; i++) {
        const char = jsonStr[i];
        
        if (escapeNext) {
          result += char;
          escapeNext = false;
          continue;
        }
        
        if (char === '\\') {
          result += char;
          escapeNext = true;
          continue;
        }
        
        if (char === '"') {
          result += char;
          inString = !inString;
          continue;
        }
        
        // If we're inside a string, escape control characters
        if (inString) {
          if (char === '\n') {
            result += '\\n';
          } else if (char === '\r') {
            result += '\\r';
          } else if (char === '\t') {
            result += '\\t';
          } else if (char.charCodeAt(0) < 32) {
            // Other control characters - skip them
            continue;
          } else {
            result += char;
          }
        } else {
          result += char;
        }
      }
      
      return result;
    }

    // Try to fix incomplete JSON by closing open structures
    function completeJSON(jsonStr) {
      let fixed = jsonStr.trim();
      
      // Count open/close braces and brackets
      let braceCount = 0;
      let bracketCount = 0;
      let inString = false;
      let escapeNext = false;
      
      for (let i = 0; i < fixed.length; i++) {
        const char = fixed[i];
        
        if (escapeNext) {
          escapeNext = false;
          continue;
        }
        
        if (char === '\\') {
          escapeNext = true;
          continue;
        }
        
        if (char === '"') {
          inString = !inString;
          continue;
        }
        
        if (!inString) {
          if (char === '{') braceCount++;
          if (char === '}') braceCount--;
          if (char === '[') bracketCount++;
          if (char === ']') bracketCount--;
        }
      }
      
      // If we're in a string, close it
      if (inString) {
        fixed += '"';
      }
      
      // Remove trailing comma if present
      fixed = fixed.replace(/,\s*$/, '');
      
      // Close open brackets and braces
      while (bracketCount > 0) {
        fixed += ']';
        bracketCount--;
      }
      while (braceCount > 0) {
        fixed += '}';
        braceCount--;
      }
      
      return fixed;
    }

    // Robustly extract JSON from the response
    let parsed;
    try {
      // Try direct parse with control char fixing
      let fixed = fixJSONControlChars(cleanText);
      parsed = JSON.parse(fixed);
      console.log("[JSON Parse] Direct parse successful");
    } catch (e1) {
      console.log("[JSON Parse] Direct parse failed:", e1.message.substring(0, 100));
      // Try to complete incomplete JSON
      try {
        let fixed = fixJSONControlChars(cleanText);
        fixed = completeJSON(fixed);
        parsed = JSON.parse(fixed);
        console.log("[JSON Parse] Completed incomplete JSON successfully");
      } catch (e2) {
        console.log("[JSON Parse] Completion failed, trying extraction...");
        // Extract JSON block from response text
        const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          try {
            let fixed = fixJSONControlChars(jsonMatch[0]);
            fixed = completeJSON(fixed);
            parsed = JSON.parse(fixed);
            console.log("[JSON Parse] Extraction successful");
          } catch (e3) {
            console.error("[JSON Parse] Extraction failed:", e3.message.substring(0, 100));
            console.error("[JSON Preview]", jsonMatch[0].substring(0, 300));
            parsed = null;
          }
        } else {
          console.error("[JSON Parse] No JSON found in response");
        }
      }
    }

    if (!parsed || !parsed.speech || !parsed.display) {
      console.log("[Fallback] Using plain text response - parsed:", !!parsed);
      
      // Check if AI returned only a visualization object instead of complete response
      if (parsed && parsed.type && !parsed.speech) {
        console.log("[Error] AI returned only visualization object, not complete response");
        return res.status(500).json({
          error: "Incomplete AI response - missing required fields (speech, display)",
          detail: "AI returned only a visualization object instead of complete response structure"
        });
      }
      
      // Graceful fallback — return plain text response
      return res.json({
        success: true,
        speech: cleanText.replace(/[#*`{}"]/g, "").slice(0, 2000),
        display: cleanText,
        visualization: null,
        language,
        model: response.model,
      });
    }

    console.log("[JSON Parse Success]", {
      hasSpeech: !!parsed.speech,
      hasDisplay: !!parsed.display,
      hasVisualization: !!parsed.visualization,
      visualizationType: parsed.visualization?.type
    });

    return res.json({
      success: true,
      speech: parsed.speech || "",
      display: parsed.display || parsed.speech || "",
      visualization: parsed.visualization || null,
      secondaryVisualization: parsed.secondaryVisualization || null,
      notes: parsed.notes || [],
      language: parsed.language || language,
      model: response.model,
      usage: response.usage,
    });
  } catch (err) {
    console.error("[AI API Error]", err.message);

    // Specific error handling
    if (err.message.includes("401") || err.message.includes("403")) {
      return res.status(403).json({
        error: "AI API authentication failed. Check your API key in .env file.",
        detail: err.message,
      });
    }
    if (err.message.includes("429")) {
      return res.status(429).json({
        error: "AI API rate limit hit. Please wait a moment and retry.",
        detail: err.message,
      });
    }
    if (err.message.includes("timeout")) {
      return res.status(504).json({
        error: "Request timeout. The AI model took too long to respond.",
        detail: err.message,
      });
    }

    return res.status(500).json({
      error: "AI service error. Check backend logs for details.",
      detail: err.message,
    });
  }
});

module.exports = router;
