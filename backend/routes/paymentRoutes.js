import express from "express";
import { authenticate, isAdmin } from "../middlewares/authMiddleware.js";
import { asyncHandler } from "../middlewares/errorHandler.js";
import * as paymentController from "../controllers/paymentController.js";

const router = express.Router();

router.post(
  "/create",
  authenticate,
  asyncHandler(paymentController.createPayment),
);
router.post(
  "/verify",
  authenticate,
  asyncHandler(paymentController.verifyPayment),
);
router.post(
  "/upi-qr",
  authenticate,
  asyncHandler(paymentController.generateUPIQR),
);
router.get(
  "/:transactionId",
  authenticate,
  asyncHandler(paymentController.getPaymentStatus),
);

export default router;
