import User from "../models/User.js";
import {
  generateToken,
  verifyToken,
  decodeToken,
} from "../utils/generateToken.js";
import {
  generateOTP,
  generateOTPExpiry,
  hashOTP,
  isOTPValid,
} from "../utils/generateOTP.js";
import {
  sendWelcomeEmail,
  sendOTPEmail,
  sendPasswordResetEmail,
} from "../utils/sendEmail.js";
import { validateEmail, sanitizeEmail } from "../utils/validators.js";
import {
  AuthenticationError,
  ConflictError,
  ValidationError,
  NotFoundError,
} from "../utils/ApiError.js";
import crypto from "crypto";
import { asyncHandler } from "../middlewares/errorHandler.js";
import cloudinary from "../config/cloudinary.js";
import fetch from "node-fetch";

const validateImageUpload = (file, label = "Image") => {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
  const maxSizeBytes = 5 * 1024 * 1024;

  if (!file) {
    throw new ValidationError(`${label} file is required`);
  }

  if (!allowedTypes.includes(file.mimetype)) {
    throw new ValidationError(
      `${label} must be JPG, PNG, WEBP, or AVIF format`,
    );
  }

  if (file.size > maxSizeBytes) {
    throw new ValidationError(`${label} must be 5MB or smaller`);
  }
};

const normalizeUrl = (value = "") => value.trim().replace(/\/+$/, "");

const getClientRedirectBase = () => {
  const configured = (process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",")
    .map((url) => normalizeUrl(url))
    .filter(Boolean);
  return configured[0] || "http://localhost:5173";
};

const getServerBaseUrl = (req) => {
  const configured = normalizeUrl(process.env.BACKEND_URL || "");
  if (configured) return configured;
  return `${req.protocol}://${req.get("host")}`;
};

const getNameParts = ({ firstName, lastName, fullName, fallback = "User" }) => {
  const cleanFirst = (firstName || "").trim();
  const cleanLast = (lastName || "").trim();

  if (cleanFirst && cleanLast) {
    return {
      firstName: cleanFirst.length >= 2 ? cleanFirst : `${cleanFirst}x`,
      lastName: cleanLast.length >= 2 ? cleanLast : `${cleanLast}x`,
    };
  }

  const full = (fullName || "").trim();
  if (full) {
    const parts = full.split(/\s+/).filter(Boolean);
    const head = (parts[0] || fallback).slice(0, 40);
    const tail = parts.slice(1).join(" ").slice(0, 40) || "Member";
    return {
      firstName: head.length >= 2 ? head : `${head}x`,
      lastName: tail.length >= 2 ? tail : `${tail}x`,
    };
  }

  return { firstName: "User", lastName: "Member" };
};

const buildProviderFallbackEmail = (provider, providerId) => {
  const safeProvider = String(provider || "social")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  const safeId = String(providerId || crypto.randomBytes(8).toString("hex"))
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
  return `${safeProvider}_${safeId}@social.mybookapp.com`;
};

const setAuthCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const buildSocialErrorRedirect = (provider, message = "Authentication failed") => {
  const base = getClientRedirectBase();
  const params = new URLSearchParams({
    social: "error",
    provider,
    message,
  });
  return `${base}/login?${params.toString()}`;
};

const buildSocialSuccessRedirect = (provider) => {
  const base = getClientRedirectBase();
  const params = new URLSearchParams({
    social: "success",
    provider,
  });
  return `${base}/login?${params.toString()}`;
};

const setOAuthStateCookie = (res, provider, state) => {
  res.cookie(`oauth_state_${provider}`, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 10 * 60 * 1000,
  });
};

const consumeAndValidateOAuthState = (req, res, provider, state) => {
  const cookieKey = `oauth_state_${provider}`;
  const expectedState = req.cookies[cookieKey];
  res.clearCookie(cookieKey);

  if (!state || !expectedState || state !== expectedState) {
    throw new AuthenticationError("Invalid OAuth state");
  }
};

const upsertSocialUser = async ({
  provider,
  providerId,
  email,
  firstName,
  lastName,
  fullName,
  profileImage = "",
}) => {
  const normalizedEmail = sanitizeEmail(
    email || buildProviderFallbackEmail(provider, providerId),
  );
  const names = getNameParts({ firstName, lastName, fullName });

  let user = await User.findOne({
    $or: [
      { email: normalizedEmail },
      { [`socialAuth.${provider}`]: providerId },
    ],
  }).select("+password");

  if (!user) {
    const randomPassword = crypto.randomBytes(24).toString("hex");
    user = await User.create({
      email: normalizedEmail,
      password: randomPassword,
      firstName: names.firstName,
      lastName: names.lastName,
      profileImage,
      isEmailVerified: true,
      socialAuth: {
        [provider]: providerId,
      },
      lastLogin: new Date(),
    });
    return user;
  }

  user.socialAuth = user.socialAuth || {};
  user.socialAuth[provider] = providerId;
  user.isEmailVerified = true;
  user.lastLogin = new Date();
  if (!user.profileImage && profileImage) {
    user.profileImage = profileImage;
  }
  if (!user.firstName || user.firstName.length < 2) {
    user.firstName = names.firstName;
  }
  if (!user.lastName || user.lastName.length < 2) {
    user.lastName = names.lastName;
  }

  await user.save();
  return user;
};

export const register = asyncHandler(async (req, res) => {
  const { email, password, firstName, lastName } = req.body;

  const existingUser = await User.findOne({ email: sanitizeEmail(email) });
  if (existingUser) {
    throw new ConflictError("Email already registered");
  }

  const user = await User.create({
    email: sanitizeEmail(email),
    password,
    firstName: firstName.trim(),
    lastName: lastName.trim(),
  });

  await sendWelcomeEmail(user.email, user.firstName);

  const token = generateToken(user._id.toString(), user.role);

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    user: {
      id: user._id,
      email: user.email,
      firstName: user.firstName,
      role: user.role,
    },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: sanitizeEmail(email) }).select(
    "+password",
  );
  if (!user) {
    throw new AuthenticationError("Invalid email or password");
  }

  const passwordMatch = await user.comparePassword(password);
  if (!passwordMatch) {
    throw new AuthenticationError("Invalid email or password");
  }

  user.lastLogin = new Date();
  await user.save();

  const token = generateToken(user._id.toString(), user.role);

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.json({
    success: true,
    message: "Login successful",
    user: {
      id: user._id,
      email: user.email,
      firstName: user.firstName,
      role: user.role,
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie("token");

  res.json({
    success: true,
    message: "Logout successful",
  });
});

export const googleAuth = asyncHandler(async (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return res.redirect(
      buildSocialErrorRedirect("google", "Google OAuth is not configured"),
    );
  }

  const state = crypto.randomBytes(20).toString("hex");
  setOAuthStateCookie(res, "google", state);

  const redirectUri = `${getServerBaseUrl(req)}/api/auth/google/callback`;
  const query = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "consent",
    state,
  });

  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${query.toString()}`);
});

export const googleCallback = asyncHandler(async (req, res) => {
  const { code, state } = req.query;
  consumeAndValidateOAuthState(req, res, "google", state);

  if (!code) {
    return res.redirect(buildSocialErrorRedirect("google", "Missing Google auth code"));
  }

  const redirectUri = `${getServerBaseUrl(req)}/api/auth/google/callback`;
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code: String(code),
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenRes.ok) {
    return res.redirect(buildSocialErrorRedirect("google", "Google token exchange failed"));
  }

  const tokenData = await tokenRes.json();
  const userRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });

  if (!userRes.ok) {
    return res.redirect(buildSocialErrorRedirect("google", "Google profile fetch failed"));
  }

  const profile = await userRes.json();
  const user = await upsertSocialUser({
    provider: "google",
    providerId: profile.sub,
    email: profile.email,
    firstName: profile.given_name,
    lastName: profile.family_name,
    fullName: profile.name,
    profileImage: profile.picture,
  });

  const token = generateToken(user._id.toString(), user.role);
  setAuthCookie(res, token);
  return res.redirect(buildSocialSuccessRedirect("google"));
});

export const facebookAuth = asyncHandler(async (req, res) => {
  if (!process.env.FACEBOOK_APP_ID || !process.env.FACEBOOK_APP_SECRET) {
    return res.redirect(
      buildSocialErrorRedirect("facebook", "Facebook OAuth is not configured"),
    );
  }

  const state = crypto.randomBytes(20).toString("hex");
  setOAuthStateCookie(res, "facebook", state);

  const redirectUri = `${getServerBaseUrl(req)}/api/auth/facebook/callback`;
  const query = new URLSearchParams({
    client_id: process.env.FACEBOOK_APP_ID,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "public_profile,email",
    state,
  });

  res.redirect(`https://www.facebook.com/v19.0/dialog/oauth?${query.toString()}`);
});

export const facebookCallback = asyncHandler(async (req, res) => {
  const { code, state } = req.query;
  consumeAndValidateOAuthState(req, res, "facebook", state);

  if (!code) {
    return res.redirect(
      buildSocialErrorRedirect("facebook", "Missing Facebook auth code"),
    );
  }

  const redirectUri = `${getServerBaseUrl(req)}/api/auth/facebook/callback`;
  const tokenParams = new URLSearchParams({
    client_id: process.env.FACEBOOK_APP_ID,
    client_secret: process.env.FACEBOOK_APP_SECRET,
    redirect_uri: redirectUri,
    code: String(code),
  });

  const tokenRes = await fetch(
    `https://graph.facebook.com/v19.0/oauth/access_token?${tokenParams.toString()}`,
  );

  if (!tokenRes.ok) {
    return res.redirect(
      buildSocialErrorRedirect("facebook", "Facebook token exchange failed"),
    );
  }

  const tokenData = await tokenRes.json();
  const userRes = await fetch(
    `https://graph.facebook.com/me?fields=id,name,email,first_name,last_name,picture.type(large)&access_token=${encodeURIComponent(tokenData.access_token)}`,
  );

  if (!userRes.ok) {
    return res.redirect(
      buildSocialErrorRedirect("facebook", "Facebook profile fetch failed"),
    );
  }

  const profile = await userRes.json();
  const user = await upsertSocialUser({
    provider: "facebook",
    providerId: profile.id,
    email: profile.email,
    firstName: profile.first_name,
    lastName: profile.last_name,
    fullName: profile.name,
    profileImage: profile.picture?.data?.url || "",
  });

  const token = generateToken(user._id.toString(), user.role);
  setAuthCookie(res, token);
  return res.redirect(buildSocialSuccessRedirect("facebook"));
});

export const instagramAuth = asyncHandler(async (req, res) => {
  if (!process.env.INSTAGRAM_APP_ID || !process.env.INSTAGRAM_APP_SECRET) {
    return res.redirect(
      buildSocialErrorRedirect("instagram", "Instagram OAuth is not configured"),
    );
  }

  const state = crypto.randomBytes(20).toString("hex");
  setOAuthStateCookie(res, "instagram", state);

  const redirectUri = `${getServerBaseUrl(req)}/api/auth/instagram/callback`;
  const query = new URLSearchParams({
    client_id: process.env.INSTAGRAM_APP_ID,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "user_profile,user_media",
    state,
  });

  res.redirect(`https://api.instagram.com/oauth/authorize?${query.toString()}`);
});

export const instagramCallback = asyncHandler(async (req, res) => {
  const { code, state } = req.query;
  consumeAndValidateOAuthState(req, res, "instagram", state);

  if (!code) {
    return res.redirect(
      buildSocialErrorRedirect("instagram", "Missing Instagram auth code"),
    );
  }

  const redirectUri = `${getServerBaseUrl(req)}/api/auth/instagram/callback`;
  const tokenRes = await fetch("https://api.instagram.com/oauth/access_token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.INSTAGRAM_APP_ID,
      client_secret: process.env.INSTAGRAM_APP_SECRET,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
      code: String(code),
    }),
  });

  if (!tokenRes.ok) {
    return res.redirect(
      buildSocialErrorRedirect("instagram", "Instagram token exchange failed"),
    );
  }

  const tokenData = await tokenRes.json();
  const userRes = await fetch(
    `https://graph.instagram.com/me?fields=id,username&access_token=${encodeURIComponent(tokenData.access_token)}`,
  );

  if (!userRes.ok) {
    return res.redirect(
      buildSocialErrorRedirect("instagram", "Instagram profile fetch failed"),
    );
  }

  const profile = await userRes.json();
  const user = await upsertSocialUser({
    provider: "instagram",
    providerId: profile.id,
    email: buildProviderFallbackEmail("instagram", profile.id),
    firstName: profile.username || "Instagram",
    lastName: "User",
    fullName: profile.username || "Instagram User",
  });

  const token = generateToken(user._id.toString(), user.role);
  setAuthCookie(res, token);
  return res.redirect(buildSocialSuccessRedirect("instagram"));
});

export const sendOTP = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email: sanitizeEmail(email) });
  if (!user) {
    throw new NotFoundError("User");
  }

  const otp = generateOTP();
  const otpExpiry = generateOTPExpiry(10);
  const hashedOTP = hashOTP(otp);

  user.otp = hashedOTP;
  user.otpExpiry = otpExpiry;
  await user.save();

  await sendOTPEmail(user.email, otp, user.firstName);

  res.json({
    success: true,
    message: "OTP sent to email",
  });
});

export const verifyOTP = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  const user = await User.findOne({ email: sanitizeEmail(email) }).select(
    "+otp +otpExpiry",
  );
  if (!user) {
    throw new NotFoundError("User");
  }

  if (!isOTPValid(user.otpExpiry)) {
    throw new ValidationError("OTP has expired");
  }

  const hashedOTP = hashOTP(otp);
  if (user.otp !== hashedOTP) {
    throw new ValidationError("Invalid OTP");
  }

  user.isEmailVerified = true;
  user.otp = undefined;
  user.otpExpiry = undefined;
  await user.save();

  res.json({
    success: true,
    message: "Email verified successfully",
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email: sanitizeEmail(email) });
  if (!user) {
    throw new NotFoundError("User");
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  const resetTokenExpiry = Date.now() + 60 * 60 * 1000;

  user.passwordResetToken = hashedToken;
  user.passwordResetExpiry = resetTokenExpiry;
  await user.save();

  const resetLink = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
  await sendPasswordResetEmail(user.email, resetLink, user.firstName);

  res.json({
    success: true,
    message: "Password reset link sent to email",
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password, confirmPassword } = req.body;

  if (password !== confirmPassword) {
    throw new ValidationError("Passwords do not match");
  }

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpiry: { $gt: Date.now() },
  });

  if (!user) {
    throw new AuthenticationError("Invalid or expired reset token");
  }

  user.password = password;
  user.passwordResetToken = undefined;
  user.passwordResetExpiry = undefined;
  await user.save();

  res.json({
    success: true,
    message: "Password reset successfully",
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.userId);

  if (!user) {
    throw new NotFoundError("User");
  }

  res.json({
    success: true,
    user: {
      id: user._id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      role: user.role,
      language: user.language,
      theme: user.theme,
      profileImage: user.profileImage,
      isEmailVerified: user.isEmailVerified,
    },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { firstName, lastName, phone, language, theme, profileImage } =
    req.body;

  const user = await User.findByIdAndUpdate(
    req.user.userId,
    {
      ...(firstName && { firstName: firstName.trim() }),
      ...(lastName && { lastName: lastName.trim() }),
      ...(phone !== undefined && { phone }),
      ...(language && { language }),
      ...(theme && { theme }),
      ...(profileImage !== undefined && { profileImage }),
    },
    { new: true },
  );

  res.json({
    success: true,
    message: "Profile updated successfully",
    user: {
      id: user._id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      language: user.language,
      theme: user.theme,
      profileImage: user.profileImage,
    },
  });
});

export const updateProfileImage = asyncHandler(async (req, res) => {
  if (!req.files || !req.files.profileImage) {
    throw new ValidationError("Please upload a profile image");
  }

  validateImageUpload(req.files.profileImage, "Profile image");

  let result;
  try {
    result = await cloudinary.uploader.upload(
      req.files.profileImage.tempFilePath,
      {
        folder: "mybookapp/avatars",
        resource_type: "auto",
        transformation: [{ width: 500, height: 500, crop: "fill" }],
      },
    );
  } catch (error) {
    console.error("Cloudinary Upload Error:", error);
    throw new ValidationError(
      `Profile image upload failed: ${error.message || "Unknown error"}. Please check your Cloudinary configuration.`,
    );
  }

  const user = await User.findByIdAndUpdate(
    req.user.userId,
    { profileImage: result.secure_url },
    { new: true },
  );

  res.json({
    success: true,
    message: "Profile image updated successfully",
    user: {
      id: user._id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      language: user.language,
      theme: user.theme,
      profileImage: user.profileImage,
    },
  });
});

export const addAddress = asyncHandler(async (req, res) => {
  const { label, street, city, state, postalCode, country, isDefault } =
    req.body;

  const user = await User.findByIdAndUpdate(
    req.user.userId,
    {
      $push: {
        addresses: {
          label,
          street,
          city,
          state,
          postalCode,
          country,
          isDefault: isDefault || false,
        },
      },
    },
    { new: true },
  );

  res.json({
    success: true,
    message: "Address added successfully",
    addresses: user.addresses,
  });
});

export const getAddresses = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.userId);

  res.json({
    success: true,
    addresses: user.addresses,
  });
});

export const updateAddress = asyncHandler(async (req, res) => {
  const { addressId } = req.params;
  const { label, street, city, state, postalCode, country, isDefault } =
    req.body;

  const user = await User.findByIdAndUpdate(
    req.user.userId,
    {
      $set: {
        "addresses.$[elem]": {
          label,
          street,
          city,
          state,
          postalCode,
          country,
          isDefault,
        },
      },
    },
    {
      arrayFilters: [{ "elem._id": addressId }],
      new: true,
    },
  );

  res.json({
    success: true,
    message: "Address updated successfully",
    addresses: user.addresses,
  });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const { addressId } = req.params;

  const user = await User.findByIdAndUpdate(
    req.user.userId,
    {
      $pull: { addresses: { _id: addressId } },
    },
    { new: true },
  );

  res.json({
    success: true,
    message: "Address deleted successfully",
    addresses: user.addresses,
  });
});
