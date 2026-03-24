import express from "express";
import { authenticate, isAdmin } from "../middlewares/authMiddleware.js";
import { asyncHandler } from "../middlewares/errorHandler.js";
import * as adminController from "../controllers/adminController.js";

const router = express.Router();

router.get("/stats", authenticate, isAdmin, adminController.getDashboardStats);
router.get(
  "/sales-analytics",
  authenticate,
  isAdmin,
  adminController.getSalesAnalytics,
);
router.get("/top-books", authenticate, isAdmin, adminController.getTopBooks);
router.get(
  "/monthly-report",
  authenticate,
  isAdmin,
  adminController.getMonthlySalesReport,
);
router.get(
  "/order-tracking",
  authenticate,
  isAdmin,
  adminController.getOrderTracking,
);

router.post(
  "/coupons",
  authenticate,
  isAdmin,
  asyncHandler(adminController.createCoupon),
);
router.get("/coupons", authenticate, isAdmin, adminController.getCoupons);
router.put("/coupons/:id", authenticate, isAdmin, adminController.updateCoupon);
router.delete(
  "/coupons/:id",
  authenticate,
  isAdmin,
  adminController.deleteCoupon,
);

export default router;
