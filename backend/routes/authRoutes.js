import express from "express";
import { authenticate, isAdmin } from "../middlewares/authMiddleware.js";
import { authLimiter, emailLimiter } from "../middlewares/rateLimiter.js";
import { validateRegister, validateLogin } from "../middlewares/validation.js";
import { asyncHandler } from "../middlewares/errorHandler.js";
import * as authController from "../controllers/authController.js";

const router = express.Router();

router.post(
  "/register",
  authLimiter,
  asyncHandler(validateRegister),
  authController.register,
);

router.get("/google", authController.googleAuth);
router.get("/google/callback", authController.googleCallback);
router.get("/facebook", authController.facebookAuth);
router.get("/facebook/callback", authController.facebookCallback);
router.get("/instagram", authController.instagramAuth);
router.get("/instagram/callback", authController.instagramCallback);

router.post(
  "/login",
  authLimiter,
  asyncHandler(validateLogin),
  authController.login,
);
router.post("/logout", authenticate, authController.logout);

router.post("/send-otp", emailLimiter, authController.sendOTP);
router.post("/verify-otp", authController.verifyOTP);
router.post("/forgot-password", emailLimiter, authController.forgotPassword);
router.post("/reset-password", authController.resetPassword);

router.get("/me", authenticate, authController.getCurrentUser);
router.put("/profile", authenticate, authController.updateProfile);
router.post("/profile-image", authenticate, authController.updateProfileImage);

router.post("/addresses", authenticate, authController.addAddress);
router.get("/addresses", authenticate, authController.getAddresses);
router.put("/addresses/:addressId", authenticate, authController.updateAddress);
router.delete(
  "/addresses/:addressId",
  authenticate,
  authController.deleteAddress,
);

export default router;
