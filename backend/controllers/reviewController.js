import Review from "../models/Review.js";
import Book from "../models/Book.js";
import {
  NotFoundError,
  ValidationError,
  ConflictError,
} from "../utils/ApiError.js";
import { asyncHandler } from "../middlewares/errorHandler.js";

export const createReview = asyncHandler(async (req, res) => {
  const { bookId } = req.params;
  const { rating, comment } = req.body;

  const book = await Book.findById(bookId);
  if (!book) {
    throw new NotFoundError("Book");
  }

  const existingReview = await Review.findOne({
    book: bookId,
    user: req.user.userId,
  });

  if (existingReview) {
    throw new ConflictError("You have already reviewed this book");
  }

  const review = await Review.create({
    book: bookId,
    user: req.user.userId,
    rating: parseInt(rating),
    comment: comment.trim(),
  });

  await Review.updateBookRating(bookId);

  const populatedReview = await Review.findById(review._id).populate(
    "user",
    "firstName lastName profileImage",
  );

  res.status(201).json({
    success: true,
    message: "Review created successfully",
    review: populatedReview,
  });
});

export const getBookReviews = asyncHandler(async (req, res) => {
  const { bookId } = req.params;
  const { page = 1, limit = 10, sort = "newest" } = req.query;

  const book = await Book.findById(bookId);
  if (!book) {
    throw new NotFoundError("Book");
  }

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  let sortOption = {};
  if (sort === "helpful") {
    sortOption = { helpful: -1 };
  } else if (sort === "rating") {
    sortOption = { rating: -1 };
  } else {
    sortOption = { createdAt: -1 };
  }

  const reviews = await Review.find({
    book: bookId,
    status: "Approved",
    isDeleted: false,
  })
    .populate("user", "firstName lastName profileImage")
    .sort(sortOption)
    .skip(skip)
    .limit(limitNum);

  const total = await Review.countDocuments({
    book: bookId,
    status: "Approved",
    isDeleted: false,
  });

  res.json({
    success: true,
    reviews,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

export const updateReview = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { rating, comment } = req.body;

  const review = await Review.findById(id);
  if (!review) {
    throw new NotFoundError("Review");
  }

  if (review.user.toString() !== req.user.userId) {
    throw new ValidationError("Unauthorized to update this review");
  }

  review.rating = parseInt(rating);
  review.comment = comment.trim();
  await review.save();

  await Review.updateBookRating(review.book);

  const updatedReview = await Review.findById(id).populate(
    "user",
    "firstName lastName profileImage",
  );

  res.json({
    success: true,
    message: "Review updated successfully",
    review: updatedReview,
  });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const review = await Review.findById(id);
  if (!review) {
    throw new NotFoundError("Review");
  }

  if (review.user.toString() !== req.user.userId && req.user.role !== "admin") {
    throw new ValidationError("Unauthorized to delete this review");
  }

  review.isDeleted = true;
  await review.save();

  await Review.updateBookRating(review.book);

  res.json({
    success: true,
    message: "Review deleted successfully",
  });
});

export const markHelpful = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const review = await Review.findByIdAndUpdate(
    id,
    { $inc: { helpful: 1 } },
    { new: true },
  );

  if (!review) {
    throw new NotFoundError("Review");
  }

  res.json({
    success: true,
    message: "Review marked as helpful",
    review,
  });
});

export const markUnhelpful = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const review = await Review.findByIdAndUpdate(
    id,
    { $inc: { unhelpful: 1 } },
    { new: true },
  );

  if (!review) {
    throw new NotFoundError("Review");
  }

  res.json({
    success: true,
    message: "Review marked as unhelpful",
    review,
  });
});

export const getPendingReviews = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const reviews = await Review.find({ status: "Pending", isDeleted: false })
    .populate("user", "firstName lastName email")
    .populate("book", "title author")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum);

  const total = await Review.countDocuments({
    status: "Pending",
    isDeleted: false,
  });

  res.json({
    success: true,
    reviews,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

export const approveReview = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { note } = req.body;

  const review = await Review.findByIdAndUpdate(
    id,
    {
      status: "Approved",
      adminNote: note || "",
    },
    { new: true },
  );

  if (!review) {
    throw new NotFoundError("Review");
  }

  await Review.updateBookRating(review.book);

  res.json({
    success: true,
    message: "Review approved",
    review,
  });
});

export const rejectReview = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { note } = req.body;

  const review = await Review.findByIdAndUpdate(
    id,
    {
      status: "Rejected",
      adminNote: note || "",
    },
    { new: true },
  );

  if (!review) {
    throw new NotFoundError("Review");
  }

  res.json({
    success: true,
    message: "Review rejected",
    review,
  });
});
