import express from "express";
import { authenticate, isAdmin } from "../middlewares/authMiddleware.js";
import { validateOrder } from "../middlewares/validation.js";
import { asyncHandler } from "../middlewares/errorHandler.js";
import * as orderController from "../controllers/orderController.js";

const router = express.Router();

router.post(
  "/",
  authenticate,
  asyncHandler(validateOrder),
  orderController.createOrder,
);
router.get("/my", authenticate, orderController.getMyOrders);
router.get("/stats", authenticate, isAdmin, orderController.getOrderStats);
router.get("/:id", authenticate, orderController.getOrder);
router.put("/:id/status", authenticate, isAdmin, orderController.updateOrderStatus);
router.post("/:id/cancel", authenticate, orderController.cancelOrder);

export default router;
