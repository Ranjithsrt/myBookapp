import express from "express";
import {
  createContact,
  getContacts,
  getContact,
  respondToContact,
  deleteContact,
  createFeedback,
  getFeedback,
  markFeedbackAsRead,
  deleteFeedback,
  getFeedbackStats,
} from "../controllers/contactController.js";
import { authenticate, isAdmin } from "../middlewares/authMiddleware.js";
import { emailLimiter } from "../middlewares/rateLimiter.js";

const router = express.Router();

// Public routes
router.post("/contact", emailLimiter, createContact);
router.post("/feedback", authenticate, emailLimiter, createFeedback);

// Admin routes
router.get("/contacts", authenticate, isAdmin, getContacts);
router.get("/contacts/:id", authenticate, isAdmin, getContact);
router.post("/contacts/:id/respond", authenticate, isAdmin, respondToContact);
router.delete("/contacts/:id", authenticate, isAdmin, deleteContact);

router.get("/feedback", authenticate, isAdmin, getFeedback);
router.post("/feedback/:id/read", authenticate, isAdmin, markFeedbackAsRead);
router.delete("/feedback/:id", authenticate, isAdmin, deleteFeedback);
router.get("/feedback/stats", authenticate, isAdmin, getFeedbackStats);

export default router;
