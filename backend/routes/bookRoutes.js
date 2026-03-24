import express from "express";
import { authenticate, isAdmin } from "../middlewares/authMiddleware.js";
import { validateBook } from "../middlewares/validation.js";
import { asyncHandler } from "../middlewares/errorHandler.js";
import * as bookController from "../controllers/bookController.js";

const router = express.Router();

router.get("/genres", bookController.getGenres);
router.get("/variants", bookController.getCategory);
router.get("/price-range", bookController.getPriceRange);
router.get("/featured", bookController.getFeaturedBooks);
router.get("/best-sellers", bookController.getBestSellers);
router.get("/", bookController.getBooks);
router.get("/:id", bookController.getBook);

router.post(
  "/",
  authenticate,
  isAdmin,
  asyncHandler(validateBook),
  bookController.createBook,
);
router.put(
  "/:id",
  authenticate,
  isAdmin,
  asyncHandler(validateBook),
  bookController.updateBook,
);
router.delete("/:id", authenticate, isAdmin, bookController.deleteBook);

export default router;
