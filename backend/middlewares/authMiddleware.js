import { verifyToken } from "../utils/generateToken.js";
import { AuthenticationError, AuthorizationError } from "../utils/ApiError.js";
import User from "../models/User.js";

const DEFAULT_ADMIN_EMAILS = [
  "admin@mybookapp.com",
  "ranjith201099@gmail.com",
];

const ADMIN_EMAIL_ALLOWLIST = new Set(
  (process.env.ADMIN_EMAIL_WHITELIST
    ? process.env.ADMIN_EMAIL_WHITELIST.split(",")
    : DEFAULT_ADMIN_EMAILS
  )
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean),
);

export const authenticate = (req, res, next) => {
  try {
    const token =
      req.cookies.token || req.headers.authorization?.split("Bearer ")[1];

    if (!token) {
      throw new AuthenticationError("No token provided");
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      throw new AuthenticationError("Invalid or expired token");
    }

    const normalizedUserId = decoded._id || decoded.userId || decoded.id;
    req.user = {
      ...decoded,
      _id: normalizedUserId,
      userId: normalizedUserId,
      id: normalizedUserId,
    };
    next();
  } catch (error) {
    next(error);
  }
};

export const isAdmin = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AuthenticationError("Authentication required");
    }

    const user = await User.findById(req.user.userId).select(
      "email role isActive",
    );

    if (!user || user.isActive === false) {
      throw new AuthenticationError("Account not found or inactive");
    }

    const normalizedEmail = (user.email || "").toLowerCase();
    const isWhitelistedAdmin =
      user.role === "admin" && ADMIN_EMAIL_ALLOWLIST.has(normalizedEmail);

    if (!isWhitelistedAdmin) {
      throw new AuthorizationError("Admin access required");
    }

    req.user.role = user.role;
    req.user.email = user.email;
    next();
  } catch (error) {
    next(error);
  }
};

export const optionalAuth = (req, res, next) => {
  try {
    const token =
      req.cookies.token || req.headers.authorization?.split("Bearer ")[1];

    if (token) {
      const decoded = verifyToken(token);
      if (decoded) {
        req.user = decoded;
      }
    }

    next();
  } catch (error) {
    next();
  }
};
