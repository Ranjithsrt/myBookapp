import rateLimit from "express-rate-limit";

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many login attempts, please try again later",
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => process.env.NODE_ENV === "test",
});

export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000, /* increased from 100 to 1000 to prevent normal usage blocks */
  message: "Too many requests, please try again later",
  standardHeaders: true,
  legacyHeaders: false,
});

export const createLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 50,
  message: "Too many creation requests, please try again later",
  standardHeaders: true,
  legacyHeaders: false,
});

export const emailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: "Too many email requests, please try again later",
  standardHeaders: true,
  legacyHeaders: false,
});
