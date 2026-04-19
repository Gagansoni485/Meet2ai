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
  const { messages, language = "en", studyMode = null } = req.body;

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

  // ── Study Mode Validation ─────────────────────────────────────────
  // Check if question matches the selected study mode
  if (studyMode && cleanedMessages.length > 0) {
    const lastUserMessage = cleanedMessages[cleanedMessages.length - 1];
    if (lastUserMessage.role === "user") {
      const question = lastUserMessage.content.toLowerCase();
      
      // Define keywords for each mode
      const programmingKeywords = [
        'code', 'function', 'algorithm', 'programming', 'debug', 'syntax', 
        'variable', 'loop', 'array', 'class', 'method', 'recursion', 'api',
        'javascript', 'python', 'java', 'c++', 'react', 'node', 'html', 'css',
        'database', 'sql', 'git', 'compile', 'runtime', 'execute', 'dry run',
        'quicksort', 'binary search', 'linked list', 'stack', 'queue', 'tree'
      ];
      
      const mathKeywords = [
        'solve', 'equation', 'calculate', 'integrate', 'derivative', 'limit',
        'algebra', 'calculus', 'geometry', 'trigonometry', 'matrix', 'vector',
        'theorem', 'proof', 'formula', 'quadratic', 'polynomial', 'logarithm',
        'sine', 'cosine', 'tangent', 'differentiate', 'summation', 'factorial',
        'probability', 'statistics', 'mean', 'median', 'standard deviation'
      ];
      
      const theoryKeywords = [
        'explain', 'what is', 'how does', 'why', 'concept', 'theory', 'principle',
        'photosynthesis', 'physics', 'chemistry', 'biology', 'history', 'geography',
        'tcp/ip', 'protocol', 'network', 'heart', 'brain', 'cell', 'atom',
        'newton', 'einstein', 'gravity', 'energy', 'force', 'motion', 'evolution',
        'ecosystem', 'climate', 'planet', 'solar system', 'universe'
      ];
      
      // Count keyword matches for each category
      const programmingScore = programmingKeywords.filter(kw => question.includes(kw)).length;
      const mathScore = mathKeywords.filter(kw => question.includes(kw)).length;
      const theoryScore = theoryKeywords.filter(kw => question.includes(kw)).length;
      
      console.log('[Study Mode Validation]', {
        mode: studyMode,
        scores: { programming: programmingScore, math: mathScore, theory: theoryScore },
        question: question.substring(0, 100)
      });
      
      // Determine if question is in wrong mode (threshold: 2+ keyword matches)
      let wrongMode = false;
      let suggestedMode = '';
      let suggestedModeIcon = '';
      
      if (studyMode === 'programming') {
        if (mathScore >= 2) {
          wrongMode = true;
          suggestedMode = 'Study Mathematics';
          suggestedModeIcon = '📐';
        } else if (theoryScore >= 2 && programmingScore < 2) {
          wrongMode = true;
          suggestedMode = 'Diving into Theory';
          suggestedModeIcon = '📚';
        }
      } else if (studyMode === 'mathematics') {
        if (programmingScore >= 2) {
          wrongMode = true;
          suggestedMode = 'Study Programming';
          suggestedModeIcon = '💻';
        } else if (theoryScore >= 2 && mathScore < 2) {
          wrongMode = true;
          suggestedMode = 'Diving into Theory';
          suggestedModeIcon = '📚';
        }
      } else if (studyMode === 'theory') {
        if (programmingScore >= 2) {
          wrongMode = true;
          suggestedMode = 'Study Programming';
          suggestedModeIcon = '💻';
        } else if (mathScore >= 2) {
          wrongMode = true;
          suggestedMode = 'Study Mathematics';
          suggestedModeIcon = '📐';
        }
      }
      
      // If wrong mode detected, return redirect message immediately
      if (wrongMode) {
        console.log('[Study Mode] Redirecting to:', suggestedMode);
        
        const redirectMessage = language === 'hi' 
          ? `अरे! यह एक ${suggestedMode === 'Study Programming' ? 'प्रोग्रामिंग' : suggestedMode === 'Study Mathematics' ? 'गणित' : 'सिद्धांत'} प्रश्न लगता है।\n\nबेहतर सीखने के अनुभव के लिए **${suggestedMode}** ${suggestedModeIcon} मोड पर स्विच करें।\n\nहेडर में ✕ बटन पर क्लिक करके मोड बदलें!`
          : `Hey! This looks like a ${suggestedMode === 'Study Programming' ? 'programming' : suggestedMode === 'Study Mathematics' ? 'mathematics' : 'theory/concept'} question.\n\nFor the best learning experience, please switch to **${suggestedMode}** ${suggestedModeIcon} mode.\n\nClick the ✕ button in the header to change modes!`;
        
        return res.json({
          success: true,
          speech: redirectMessage.replace(/[#*]/g, ''),
          display: redirectMessage,
          visualization: null,
          secondaryVisualization: null,
          notes: [],
          language,
          model: 'study-mode-validator',
        });
      }
    }
  }

  const systemPrompt = SYSTEM_PROMPT + `\n\nUser's preferred language: ${language === "hi" ? "Hindi" : "English"}` + 
    (studyMode ? `\n\nCurrent Study Mode: ${studyMode}` : '');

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
    
    console.log("[Raw Response Preview]", rawText.substring(0, 300));
    
    // 🚨 CRITICAL: Check if response starts with a visualization type instead of proper JSON
    // This happens when AI returns {"type": "studynotes", ...} instead of {"speech": ..., "visualization": {...}}
    if (rawText.startsWith('{"type":') || rawText.startsWith('{ "type":')) {
      console.error("[CRITICAL ERROR] AI returned ONLY visualization object, not complete response!");
      console.error("[Raw Response]", rawText.substring(0, 500));
      
      // Return error message to user
      return res.json({
        success: true,
        speech: "I apologize, but I encountered a formatting issue. The AI model returned an incomplete response. Please try asking your question again, or consider switching to a different AI provider (Gemini is recommended for better reliability).",
        display: "## Response Format Error\n\nThe AI model returned only a visualization object instead of a complete response.\n\n**Quick Fix:**\n1. Try asking your question again\n2. Or switch to Gemini AI in your `.env` file:\n   - Change `AI_PROVIDER=nvidia` to `AI_PROVIDER=gemini`\n   - Restart the backend server\n\n**Your question was:** " + (cleanedMessages[cleanedMessages.length - 1]?.content || ""),
        visualization: null,
        secondaryVisualization: null,
        notes: [],
        language,
        model: response.model,
      });
    }
    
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
        
        // Create a minimal valid response structure
        return res.json({
          success: true,
          speech: "I apologize, but I encountered an issue generating the complete response. Please try asking your question again, or try switching to a different AI provider in the .env file (AI_PROVIDER=gemini is recommended).",
          display: "## Response Error\n\nI encountered an issue generating the complete response. This sometimes happens with certain AI models.\n\n**Quick Fix:**\n1. Try asking your question again\n2. Or switch to Gemini AI (more reliable): Change `AI_PROVIDER=nvidia` to `AI_PROVIDER=gemini` in your backend/.env file\n3. Restart the backend server\n\n**Your question was:** " + (cleanedMessages[cleanedMessages.length - 1]?.content || ""),
          visualization: null,
          secondaryVisualization: null,
          notes: [],
          language,
          model: response.model,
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

    // Validate response structure and field lengths
    const speechWordCount = parsed.speech ? parsed.speech.split(/\s+/).length : 0;
    const displayWordCount = parsed.display ? parsed.display.split(/\s+/).length : 0;

    console.log("[Validation]", {
      speechWords: speechWordCount,
      displayWords: displayWordCount,
      hasVisualization: !!parsed.visualization,
      hasSecondaryViz: !!parsed.secondaryVisualization,
      hasNotes: !!parsed.notes
    });

    // Check for overly long speech field (should be 150-250 words max)
    if (speechWordCount > 500) {
      console.warn("[Warning] Speech field is too long:", speechWordCount, "words (should be 150-250)");
      // Truncate to first 250 words
      parsed.speech = parsed.speech.split(/\s+/).slice(0, 250).join(' ') + '...';
    }

    // Check for overly long display field (should be 300-400 words max)
    if (displayWordCount > 600) {
      console.warn("[Warning] Display field is too long:", displayWordCount, "words (should be 300-400)");
      // Truncate to first 400 words
      parsed.display = parsed.display.split(/\s+/).slice(0, 400).join(' ') + '\n\n*[Content truncated - see visualizations for details]*';
    }

    // Warn if missing required fields
    if (!parsed.visualization) {
      console.warn("[Warning] Missing visualization field");
    }
    if (!parsed.secondaryVisualization) {
      console.warn("[Warning] Missing secondaryVisualization field");
    }
    if (!parsed.notes || parsed.notes.length === 0) {
      console.warn("[Warning] Missing or empty notes field");
    }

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
