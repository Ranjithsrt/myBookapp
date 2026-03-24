import crypto from "crypto";

export const generateOTP = (length = 6) => {
  return Math.floor(
    Math.pow(10, length - 1) + Math.random() * 9 * Math.pow(10, length - 1),
  )
    .toString()
    .slice(0, length);
};

export const generateOTPExpiry = (minutes = 10) => {
  return Date.now() + minutes * 60 * 1000;
};

export const isOTPValid = (expiryTime) => {
  return Date.now() < expiryTime;
};

export const hashOTP = (otp) => {
  return crypto.createHash("sha256").update(otp).digest("hex");
};
