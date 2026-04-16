// utils/geminiClient.js
// Google Gemini API client - Free and powerful!

const axios = require("axios");

const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

async function callGemini(messages, systemPrompt, retryCount = 0) {
  const apiKey = process.env.GEMINI_API_KEY;
  const modelId = "gemini-2.0-flash-lite";

  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    throw new Error("GEMINI_API_KEY not configured in .env file");
  }

  // Format messages for Gemini API
  const contents = [];
  
  // Add system instruction as first user message
  if (systemPrompt) {
    contents.push({
      role: "user",
      parts: [{ text: systemPrompt }]
    });
    contents.push({
      role: "model",
      parts: [{ text: "Understood. I will follow these instructions." }]
    });
  }
  
  // Add conversation messages
  for (const msg of messages) {
    contents.push({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }]
    });
  }

  try {
    const response = await axios.post(
      `${GEMINI_BASE_URL}/models/${modelId}:generateContent?key=${apiKey}`,
      {
        contents: contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 8192
        }
      },
      {
        headers: {
          "Content-Type": "application/json"
        },
        timeout: 60000
      }
    );

    console.log("[Gemini API Success]", {
      model: modelId,
      hasContent: !!response.data.candidates?.[0]?.content?.parts?.[0]?.text
    });

    const content = response.data.candidates[0].content.parts[0].text;

    return {
      content: content,
      usage: response.data.usageMetadata || {},
      model: modelId
    };
  } catch (error) {
    console.error("[Gemini API Error Details]", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      code: error.code
    });
    
    // Retry on network errors
    if ((error.code === "ECONNRESET" || error.code === "ETIMEDOUT" || error.code === "ECONNABORTED") && retryCount < 2) {
      console.log(`[Gemini API] Retrying... (attempt ${retryCount + 1}/2)`);
      await new Promise(resolve => setTimeout(resolve, 2000));
      return callGemini(messages, systemPrompt, retryCount + 1);
    }
    
    if (error.response) {
      const errorMsg = error.response.data?.error?.message 
        || error.response.data?.message 
        || error.response.statusText;
      throw new Error(`Gemini API Error (${error.response.status}): ${errorMsg}`);
    } else if (error.code === "ECONNABORTED") {
      throw new Error("Request timeout - Gemini API took too long to respond");
    } else {
      throw new Error(`Network error: ${error.message}`);
    }
  }
}

module.exports = { callGemini };
