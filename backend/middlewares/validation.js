import { ValidationError } from "../utils/ApiError.js";
import * as validators from "../utils/validators.js";
import { fileURLToPath } from "url";
import { dirname } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const validateRegister = (req, res, next) => {
  const { email, password, confirmPassword, firstName, lastName } = req.body;
  const errors = [];

  if (!email || !validators.validateEmail(email)) {
    errors.push("Invalid email format");
  }

  if (!password || !validators.validatePassword(password)) {
    errors.push(
      "Password must be 8+ chars with uppercase, lowercase, number, and special char",
    );
  }

  if (password !== confirmPassword) {
    errors.push("Passwords do not match");
  }

  if (!firstName || firstName.trim().length < 2) {
    errors.push("First name must be at least 2 characters");
  }

  if (!lastName || lastName.trim().length < 2) {
    errors.push("Last name must be at least 2 characters");
  }

  if (errors.length > 0) {
    throw new ValidationError("Registration validation failed", errors);
  }

  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email || !validators.validateEmail(email)) {
    errors.push("Invalid email format");
  }

  if (!password || password.length === 0) {
    errors.push("Password is required");
  }

  if (errors.length > 0) {
    throw new ValidationError("Login validation failed", errors);
  }

  next();
};

export const validateBook = (req, res, next) => {
  const { title, author, price, isbn, genre } = req.body;
  const errors = [];

  if (!title || title.trim().length < 3) {
    errors.push("Title must be at least 3 characters");
  }

  if (!author || author.trim().length < 3) {
    errors.push("Author must be at least 3 characters");
  }

  if (!price || !validators.validatePrice(price)) {
    errors.push("Price must be a positive number");
  }

  if (isbn && !validators.validateISBN(isbn)) {
    errors.push("Invalid ISBN format");
  }

  if (!genre || genre.trim().length === 0) {
    errors.push("Genre is required");
  }

  if (errors.length > 0) {
    throw new ValidationError("Book validation failed", errors);
  }

  next();
};

export const validateReview = (req, res, next) => {
  const { rating, comment } = req.body;
  const errors = [];

  if (!rating || !validators.validateRating(rating)) {
    errors.push("Rating must be between 1 and 5");
  }

  if (!comment || comment.trim().length < 10) {
    errors.push("Comment must be at least 10 characters");
  }

  if (comment.length > 1000) {
    errors.push("Comment must not exceed 1000 characters");
  }

  if (errors.length > 0) {
    throw new ValidationError("Review validation failed", errors);
  }

  next();
};

export const validateOrder = (req, res, next) => {
  const { items, shippingAddress, paymentMethod } = req.body;
  const errors = [];

  if (!items || !Array.isArray(items) || items.length === 0) {
    errors.push("Order must contain items");
  }

  if (!shippingAddress || typeof shippingAddress !== "object") {
    errors.push("Shipping address is required");
  }

  if (!paymentMethod || paymentMethod.trim().length === 0) {
    errors.push("Payment method is required");
  }

  if (errors.length > 0) {
    throw new ValidationError("Order validation failed", errors);
  }

  next();
};

export const validateCoupon = (req, res, next) => {
  const { code, discountType, discountValue, validFrom, validUntil } = req.body;
  const errors = [];

  if (!code || code.trim().length === 0) {
    errors.push("Coupon code is required");
  }

  if (!discountType || !["percentage", "flat"].includes(discountType)) {
    errors.push("Invalid discount type");
  }

  if (!discountValue || discountValue <= 0) {
    errors.push("Discount value must be positive");
  }

  if (!validFrom || !validUntil) {
    errors.push("Validity dates are required");
  }

  if (new Date(validFrom) >= new Date(validUntil)) {
    errors.push("End date must be after start date");
  }

  if (errors.length > 0) {
    throw new ValidationError("Coupon validation failed", errors);
  }

  next();
};
