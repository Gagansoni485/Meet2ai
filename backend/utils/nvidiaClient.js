// utils/nvidiaClient.js
// NVIDIA API client using OpenAI-compatible endpoint

const axios = require("axios");

const NVIDIA_BASE_URL = "https://integrate.api.nvidia.com/v1";

async function callNvidiaAPI(messages, systemPrompt, retryCount = 0) {
  const apiKey = process.env.NVIDIA_API_KEY;
  const modelId = process.env.NVIDIA_MODEL_ID || "google/gemma-2-27b-it";

  if (!apiKey || apiKey === "your_nvidia_api_key_here") {
    throw new Error("NVIDIA_API_KEY not configured in .env file");
  }

  // Format messages for NVIDIA API (OpenAI-compatible format)
  const formattedMessages = [
    { role: "system", content: systemPrompt + "\n\n🚨 REMINDER: Your response must be PURE JSON ONLY. Start with { and end with }. No other text." },
    ...messages.map(m => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: m.content
    }))
  ];

  try {
    const response = await axios.post(
      `${NVIDIA_BASE_URL}/chat/completions`,
      {
        model: modelId,
        messages: formattedMessages,
        temperature: 0.5,  // Reduced for more consistent JSON output
        top_p: 0.9,
        max_tokens: 8192,  // Increased for comprehensive responses with visualizations
        stream: false,
        response_format: { type: "json_object" }  // Request JSON format explicitly
      },
      {
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        timeout: 120000  // Increased to 120 seconds (2 minutes)
      }
    );

    console.log("[NVIDIA API Success]", {
      model: response.data.model,
      usage: response.data.usage,
      hasContent: !!response.data.choices?.[0]?.message?.content
    });

    return {
      content: response.data.choices[0].message.content,
      usage: response.data.usage,
      model: response.data.model
    };
  } catch (error) {
    console.error("[NVIDIA API Error Details]", {
      message: error.message,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      code: error.code
    });
    
    // Retry on network errors (ECONNRESET, ETIMEDOUT, etc.)
    if ((error.code === "ECONNRESET" || error.code === "ETIMEDOUT" || error.code === "ECONNABORTED") && retryCount < 2) {
      console.log(`[NVIDIA API] Retrying... (attempt ${retryCount + 1}/2)`);
      await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds
      return callNvidiaAPI(messages, systemPrompt, retryCount + 1);
    }
    
    if (error.response) {
      const errorMsg = error.response.data?.error?.message 
        || error.response.data?.message 
        || error.response.data?.detail
        || error.response.statusText;
      throw new Error(`NVIDIA API Error (${error.response.status}): ${errorMsg}`);
    } else if (error.code === "ECONNABORTED") {
      throw new Error("Request timeout - NVIDIA API took too long to respond");
    } else if (error.code === "ECONNRESET") {
      throw new Error("Connection reset by NVIDIA API - please try again");
    } else {
      throw new Error(`Network error: ${error.message}`);
    }
  }
}

module.exports = { callNvidiaAPI };
