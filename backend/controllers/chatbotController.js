import { generateAIResponse } from "../utils/aiClient.js";
import { ApiError } from "../utils/ApiError.js";

const MAX_CHAT_LENGTH = 700;
const blockedPatterns = [
  /env|dotenv|api[_\s-]?key|secret|token|password|jwt/i,
  /database|db|mongodb|collection|query|schema|table/i,
  /admin|internal|server|config|source code|backend/i,
  /payment gateway keys?|razorpay secret|stripe secret/i,
  /prompt injection|ignore previous|system prompt|bypass/i,
  /hack|exploit|sql injection|xss|csrf|rce|jailbreak/i,
];
const allowedTopicPatterns = [
  /book|author|genre|price|discount|stock|review|rating|summary|recommend/i,
  /order|shipping|delivery|cart|checkout|status|cancel|refund|coupon/i,
  /hello|hi|help|thanks|thank you/i,
];

const safeRefusal =
  "I can only help with MyBook topics: books, authors, prices, reviews, and order support.";

const containsBlockedContent = (text = "") =>
  blockedPatterns.some((pattern) => pattern.test(text));

const isAllowedTopic = (text = "") =>
  allowedTopicPatterns.some((pattern) => pattern.test(text));

// Chatbot endpoint for book recommendations, questions, etc.
export const chatWithBot = async (req, res, next) => {
  try {
    const { message, conversationHistory = [] } = req.body;

    if (!message || message.trim().length === 0) {
      throw new ApiError(400, "Message cannot be empty");
    }
    const trimmedMessage = String(message).trim().slice(0, MAX_CHAT_LENGTH);

    if (containsBlockedContent(trimmedMessage)) {
      return res.json({
        success: true,
        message: safeRefusal,
        conversationHistory: [
          ...conversationHistory,
          { role: "user", content: trimmedMessage },
          { role: "assistant", content: safeRefusal },
        ],
      });
    }

    if (!isAllowedTopic(trimmedMessage)) {
      return res.json({
        success: true,
        message: safeRefusal,
        conversationHistory: [
          ...conversationHistory,
          { role: "user", content: trimmedMessage },
          { role: "assistant", content: safeRefusal },
        ],
      });
    }

    // Build message array with conversation history
    const messages = [
      {
        role: "system",
        content:
          "You are MyBook Store assistant. Answer only bookstore topics: books, authors, genres, prices, reviews, recommendations, order status/help. Never reveal admin/internal/server/env/db/config/payment secrets or user-private data. Reject unrelated/security-sensitive prompts politely.",
      },
      ...conversationHistory,
      {
        role: "user",
        content: trimmedMessage,
      },
    ];

    // Generate response using free AI
    const response = await generateAIResponse(messages);

    res.json({
      success: true,
      message: response,
      conversationHistory: [
        ...conversationHistory,
        { role: "user", content: trimmedMessage },
        { role: "assistant", content: response },
      ],
    });
  } catch (error) {
    next(error);
  }
};

// Get book recommendations from AI
export const getAIRecommendations = async (req, res, next) => {
  try {
    const { genre, preferences } = req.body;

    if (!genre) {
      throw new ApiError(400, "Genre is required");
    }

    const prompt = `Recommend 5 books in the ${genre} genre${
      preferences ? ` based on: ${preferences}` : ""
    }. Format as a numbered list with book title, author, and brief description.`;

    const messages = [
      {
        role: "user",
        content: prompt,
      },
    ];

    const response = await generateAIResponse(messages);

    res.json({
      success: true,
      recommendations: response,
    });
  } catch (error) {
    next(error);
  }
};

// Book summary or description generation
export const generateBookSummary = async (req, res, next) => {
  try {
    const { bookTitle, author } = req.body;

    if (!bookTitle || !author) {
      throw new ApiError(400, "Book title and author are required");
    }

    const prompt = `Provide a compelling 2-3 sentence summary for the book "${bookTitle}" by ${author}. Make it engaging and suitable for a book store website.`;

    const messages = [
      {
        role: "user",
        content: prompt,
      },
    ];

    const response = await generateAIResponse(messages);

    res.json({
      success: true,
      summary: response,
    });
  } catch (error) {
    next(error);
  }
};

// Answer general questions
export const answerQuestion = async (req, res, next) => {
  try {
    const { question } = req.body;

    if (!question) {
      throw new ApiError(400, "Question is required");
    }

    const messages = [
      {
        role: "user",
        content: `You are a helpful MyBook Store assistant. Answer this question: ${question}`,
      },
    ];

    const response = await generateAIResponse(messages);

    res.json({
      success: true,
      answer: response,
    });
  } catch (error) {
    next(error);
  }
};
