import dotenv from "dotenv";
import fetch from "node-fetch";

dotenv.config();

const AI_PROVIDER = process.env.AI_PROVIDER || "groq";
const DEFAULT_GROQ_MODELS = [
  process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
  "llama-3.1-8b-instant",
];
const DEFAULT_GEMINI_MODELS = [
  process.env.GOOGLE_MODEL || "gemini-1.5-flash",
  "gemini-1.5-pro",
];

const getLastUserMessage = (messages) =>
  messages[messages.length - 1]?.content || "";

const runGroqChat = async (client, messages) => {
  let lastError;
  for (const modelName of DEFAULT_GROQ_MODELS) {
    try {
      const response = await client.chat.completions.create({
        messages,
        model: modelName,
        max_tokens: 1024,
      });
      return response.choices[0]?.message?.content || "";
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error("No available Groq model found.");
};

const runGeminiChat = async (client, messages) => {
  let lastError;
  for (const modelName of DEFAULT_GEMINI_MODELS) {
    try {
      const model = client.getGenerativeModel({ model: modelName });
      const response = await model.generateContent(getLastUserMessage(messages));
      return response.response.text();
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error("No available Gemini model found.");
};

// Initialize AI based on provider
export const getAIClient = async () => {
  switch (AI_PROVIDER) {
    case "groq":
      // Using Groq - Free API
      const Groq = (await import("groq-sdk")).default;
      return new Groq({
        apiKey: process.env.GROQ_API_KEY,
      });

    case "google":
      // Using Google Generative AI (Gemini)
      const { GoogleGenerativeAI } = await import("@google/generative-ai");
      return new GoogleGenerativeAI(process.env.GOOGLE_AI_KEY);

    case "claude":
      // Using Anthropic Claude via HTTP API
      return {
        type: "claude",
        apiKey: process.env.CLAUDE_API_KEY,
        model: process.env.CLAUDE_MODEL || "claude-3-5-sonnet-latest",
      };

    case "local":
    case "ollama":
      // Using local Ollama instance
      return {
        type: "local",
        endpoint: process.env.LOCAL_AI_ENDPOINT || "http://localhost:11434",
        model: process.env.LOCAL_AI_MODEL || "llama2",
      };

    default:
      throw new Error(`Unsupported AI provider: ${AI_PROVIDER}`);
  }
};

// Chat completion function that works with all providers
export const generateAIResponse = async (messages) => {
  try {
    switch (AI_PROVIDER) {
      case "groq": {
        // Primary: Groq, Fallback: Gemini
        const Groq = (await import("groq-sdk")).default;
        const groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });
        try {
          return await runGroqChat(groqClient, messages);
        } catch (groqError) {
          if (!process.env.GOOGLE_AI_KEY) throw groqError;
          const { GoogleGenerativeAI } = await import("@google/generative-ai");
          const geminiClient = new GoogleGenerativeAI(process.env.GOOGLE_AI_KEY);
          return await runGeminiChat(geminiClient, messages);
        }
      }

      case "google": {
        const { GoogleGenerativeAI } = await import("@google/generative-ai");
        const geminiClient = new GoogleGenerativeAI(process.env.GOOGLE_AI_KEY);
        return await runGeminiChat(geminiClient, messages);
      }

      case "claude": {
        const client = await getAIClient();
        const response = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": client.apiKey,
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify({
            model: client.model,
            max_tokens: 1024,
            messages: [
              {
                role: "user",
                content: getLastUserMessage(messages),
              },
            ],
          }),
        });

        if (!response.ok) {
          const errorBody = await response.text();
          throw new Error(`Claude request failed: ${errorBody}`);
        }

        const data = await response.json();
        return data?.content?.[0]?.text || "";
      }

      case "local":
      case "ollama": {
        const client = await getAIClient();
        // Local Ollama call
        const response = await fetch(`${client.endpoint}/api/generate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: client.model,
            prompt: getLastUserMessage(messages),
            stream: false,
          }),
        });
        const data = await response.json();
        return data.response || "";
      }

      default:
        throw new Error(`Unsupported AI provider: ${AI_PROVIDER}`);
    }
  } catch (error) {
    console.error("AI API Error:", error.message);
    throw error;
  }
};

// Test function to verify API connection
export const testAIAPI = async () => {
  try {
    const response = await generateAIResponse([
      {
        role: "user",
        content: 'Say "Hello World"',
      },
    ]);
    console.log("✅ AI API Connection Successful:", response);
    return true;
  } catch (error) {
    console.error("❌ AI API Connection Failed:", error.message);
    return false;
  }
};

export default getAIClient;
