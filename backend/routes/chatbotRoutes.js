import express from "express";
import rateLimit from "express-rate-limit";
import {
  chatWithBot,
  getAIRecommendations,
  generateBookSummary,
  answerQuestion,
} from "../controllers/chatbotController.js";

const router = express.Router();

// Rate limit chatbot endpoints
const chatRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // 30 requests per 15 minutes
  message: "Too many chat requests, please try again later",
  standardHeaders: true,
  legacyHeaders: false,
});

// Public endpoints
router.post("/chat", chatRateLimiter, chatWithBot);
router.post("/recommendations", chatRateLimiter, getAIRecommendations);
router.post("/summary", chatRateLimiter, generateBookSummary);
router.post("/question", chatRateLimiter, answerQuestion);

export default router;
