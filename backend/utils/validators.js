import validator from "validator";

export const validateEmail = (email) => {
  if (!email || typeof email !== "string") return false;
  return validator.isEmail(email);
};

export const validatePassword = (password) => {
  if (!password || typeof password !== "string") return false;
  return password.length >= 6;
};

export const validatePhoneNumber = (phone) => {
  if (!phone || typeof phone !== "string") return false;
  const phoneRegex = /^(\+\d{1,3}[- ]?)?\d{10}$/;
  return phoneRegex.test(phone.replace(/\s/g, ""));
};

export const sanitizeEmail = (email) => {
  if (!email || typeof email !== "string") return "";
  return validator.trim(email.toLowerCase());
};

export const validateISBN = (isbn) => {
  if (!isbn || typeof isbn !== "string") return false;
  const cleanISBN = isbn.replace(/-/g, "");
  return /^\d{10,13}$/.test(cleanISBN);
};

export const validatePrice = (price) => {
  const num = parseFloat(price);
  return !isNaN(num) && num > 0;
};

export const validateRating = (rating) => {
  const num = parseFloat(rating);
  return !isNaN(num) && num >= 1 && num <= 5;
};

export const sanitizeString = (str) => {
  if (!str) return "";
  return validator.trim(validator.escape(str));
};

export const validateUrl = (url) => {
  if (!url || typeof url !== "string") return false;
  return validator.isURL(url);
};
