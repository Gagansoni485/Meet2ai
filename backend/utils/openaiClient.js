// utils/openaiClient.js
// OpenAI API client

const axios = require("axios");

const OPENAI_BASE_URL = "https://api.openai.com/v1";

async function callOpenAI(messages, systemPrompt, retryCount = 0) {
  const apiKey = process.env.OPENAI_API_KEY;
  const modelId = process.env.OPENAI_MODEL_ID || "gpt-4o-mini";

  if (!apiKey || apiKey === "your_openai_api_key_here") {
    throw new Error("OPENAI_API_KEY not configured in .env file");
  }

  // Format messages for OpenAI API
  const formattedMessages = [
    { role: "system", content: systemPrompt },
    ...messages.map(m => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: m.content
    }))
  ];

  try {
    const response = await axios.post(
      `${OPENAI_BASE_URL}/chat/completions`,
      {
        model: modelId,
        messages: formattedMessages,
        temperature: 0.7,
        max_tokens: 4096
      },
      {
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        timeout: 60000
      }
    );

    console.log("[OpenAI API Success]", {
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
    console.error("[OpenAI API Error Details]", {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data,
      code: error.code
    });
    
    // Retry on network errors
    if ((error.code === "ECONNRESET" || error.code === "ETIMEDOUT" || error.code === "ECONNABORTED") && retryCount < 2) {
      console.log(`[OpenAI API] Retrying... (attempt ${retryCount + 1}/2)`);
      await new Promise(resolve => setTimeout(resolve, 2000));
      return callOpenAI(messages, systemPrompt, retryCount + 1);
    }
    
    if (error.response) {
      const errorMsg = error.response.data?.error?.message 
        || error.response.data?.message 
        || error.response.statusText;
      throw new Error(`OpenAI API Error (${error.response.status}): ${errorMsg}`);
    } else if (error.code === "ECONNABORTED") {
      throw new Error("Request timeout - OpenAI API took too long to respond");
    } else {
      throw new Error(`Network error: ${error.message}`);
    }
  }
}

module.exports = { callOpenAI };
