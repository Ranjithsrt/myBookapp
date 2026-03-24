import { asyncHandler } from "../middlewares/errorHandler.js";
import crypto from "crypto";

export const createPayment = asyncHandler(async (req, res) => {
  const { amount, orderId, paymentMethod } = req.body;
  if (!amount || amount <= 0 || !orderId || !paymentMethod) {
    return res.status(400).json({
      success: false,
      message: "Invalid payment request. Please provide valid order and amount.",
    });
  }

  const transactionId = crypto.randomBytes(16).toString("hex");

  res.json({
    success: true,
    message: "Payment initiated",
    payment: {
      transactionId,
      orderId,
      amount,
      paymentMethod,
      status: "Initiated",
    },
  });
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const { transactionId, paymentId, signature } = req.body;
  if (!transactionId || !paymentId || !signature) {
    return res.status(400).json({
      success: false,
      message: "Payment verification failed. Missing required details.",
    });
  }

  res.json({
    success: true,
    message: "Payment verified successfully",
    payment: {
      transactionId,
      paymentId,
      status: "Success",
    },
  });
});

export const generateUPIQR = asyncHandler(async (req, res) => {
  const { amount, orderId } = req.body;
  if (!amount || amount <= 0 || !orderId) {
    return res.status(400).json({
      success: false,
      message: "Cannot generate QR code. Invalid order or amount.",
    });
  }

  const upiString = `upi://pay?pa=merchant@upi&pn=MyBook%20Store&am=${amount}&tn=Order%20${orderId}&tr=${orderId}`;

  res.json({
    success: true,
    upi: upiString,
    qrCode: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiString)}`,
  });
});

export const getPaymentStatus = asyncHandler(async (req, res) => {
  const { transactionId } = req.params;

  res.json({
    success: true,
    payment: {
      transactionId,
      status: "Completed",
    },
  });
});
