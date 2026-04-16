// utils/groqClient.js
// Groq API client - Fast and free!

const axios = require("axios");

const GROQ_BASE_URL = "https://api.groq.com/openai/v1";

async function callGroq(messages, systemPrompt, retryCount = 0) {
  const apiKey = process.env.GROQ_API_KEY;
  const modelId = process.env.GROQ_MODEL_ID || "llama-3.3-70b-versatile";

  if (!apiKey || apiKey === "your_groq_api_key_here") {
    throw new Error("GROQ_API_KEY not configured in .env file");
  }

  // Format messages for Groq API (OpenAI-compatible)
  const formattedMessages = [
    { role: "system", content: systemPrompt },
    ...messages.map(m => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: m.content
    }))
  ];

  try {
    const response = await axios.post(
      `${GROQ_BASE_URL}/chat/completions`,
      {
        model: modelId,
        messages: formattedMessages,
        temperature: 0.7,
        max_tokens: 8000
      },
      {
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        timeout: 60000
      }
    );

    console.log("[Groq API Success]", {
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
    console.error("[Groq API Error Details]", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      code: error.code
    });
    
    // Retry on network errors
    if ((error.code === "ECONNRESET" || error.code === "ETIMEDOUT" || error.code === "ECONNABORTED") && retryCount < 2) {
      console.log(`[Groq API] Retrying... (attempt ${retryCount + 1}/2)`);
      await new Promise(resolve => setTimeout(resolve, 2000));
      return callGroq(messages, systemPrompt, retryCount + 1);
    }
    
    if (error.response) {
      const errorMsg = error.response.data?.error?.message 
        || error.response.data?.message 
        || error.response.statusText;
      throw new Error(`Groq API Error (${error.response.status}): ${errorMsg}`);
    } else if (error.code === "ECONNABORTED") {
      throw new Error("Request timeout - Groq API took too long to respond");
    } else {
      throw new Error(`Network error: ${error.message}`);
    }
  }
}

module.exports = { callGroq };
