import { Contact } from "../models/Contact.js";
import { Feedback } from "../models/Feedback.js";
import {
  ApiError,
  ValidationError,
  AuthenticationError,
} from "../utils/ApiError.js";
import { sendEmail } from "../utils/sendEmail.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Contact Controllers
export const createContact = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    // Validation
    if (!name || !email || !phone || !subject || !message) {
      throw new ValidationError("All fields are required", {
        name: !name ? "Name is required" : null,
        email: !email ? "Email is required" : null,
        phone: !phone ? "Phone is required" : null,
        subject: !subject ? "Subject is required" : null,
        message: !message ? "Message is required" : null,
      });
    }

    const contact = new Contact({
      name,
      email,
      phone,
      subject,
      message,
    });

    await contact.save();

    // Send confirmation email
    const emailTemplate = fs.readFileSync(
      path.join(__dirname, "../views/emails/contactEmail.html"),
      "utf-8",
    );
    const htmlContent = emailTemplate
      .replace("{{name}}", name)
      .replace("{{subject}}", subject);

    await sendEmail({
      to: email,
      subject: `We received your message - ${subject}`,
      html: htmlContent,
    });

    res.status(201).json({
      success: true,
      message: "Contact message sent successfully. We'll get back to you soon!",
      data: contact,
    });
  } catch (error) {
    next(error);
  }
};

export const getContacts = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10, search = "" } = req.query;

    const query = {};
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { subject: { $regex: search, $options: "i" } },
      ];
    }

    const contacts = await Contact.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Contact.countDocuments(query);

    res.json({
      success: true,
      data: contacts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getContact = async (req, res, next) => {
  try {
    const { id } = req.params;

    const contact = await Contact.findByIdAndUpdate(
      id,
      { status: "Read" },
      { new: true },
    );

    if (!contact) {
      throw new ApiError(404, "Contact not found");
    }

    res.json({
      success: true,
      data: contact,
    });
  } catch (error) {
    next(error);
  }
};

export const respondToContact = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { response } = req.body;

    if (!response || response.trim().length === 0) {
      throw new ValidationError("Response message is required", {
        response: "Response cannot be empty",
      });
    }

    const contact = await Contact.findByIdAndUpdate(
      id,
      {
        response,
        status: "Responded",
        respondedBy: req.user._id,
        respondedAt: new Date(),
      },
      { new: true },
    );

    if (!contact) {
      throw new ApiError(404, "Contact not found");
    }

    // Send response email
    const responseTemplate = fs.readFileSync(
      path.join(__dirname, "../views/emails/contactResponseEmail.html"),
      "utf-8",
    );
    const htmlContent = responseTemplate
      .replace("{{name}}", contact.name)
      .replace("{{response}}", response);

    await sendEmail({
      to: contact.email,
      subject: `Response to your message - ${contact.subject}`,
      html: htmlContent,
    });

    res.json({
      success: true,
      message: "Response sent successfully",
      data: contact,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteContact = async (req, res, next) => {
  try {
    const { id } = req.params;

    const contact = await Contact.findByIdAndDelete(id);

    if (!contact) {
      throw new ApiError(404, "Contact not found");
    }

    res.json({
      success: true,
      message: "Contact deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// Feedback Controllers
export const createFeedback = async (req, res, next) => {
  try {
    const { category, rating, comment } = req.body;
    const authenticatedUserId = req.user?._id || req.user?.userId || req.user?.id;

    if (!authenticatedUserId) {
      throw new AuthenticationError("Please log in to submit feedback");
    }

    // Validation
    if (!category || !rating || !comment) {
      throw new ValidationError("All fields are required", {
        category: !category ? "Category is required" : null,
        rating: !rating ? "Rating is required" : null,
        comment: !comment ? "Comment is required" : null,
      });
    }

    if (rating < 1 || rating > 5) {
      throw new ValidationError("Invalid rating", {
        rating: "Rating must be between 1 and 5",
      });
    }

    if (comment.length < 10 || comment.length > 1000) {
      throw new ValidationError("Invalid comment length", {
        comment: "Comment must be between 10 and 1000 characters",
      });
    }

    const feedback = new Feedback({
      userId: authenticatedUserId,
      category,
      rating,
      comment,
    });

    await feedback.save();

    res.status(201).json({
      success: true,
      message: "Thank you for your feedback!",
      data: feedback,
    });
  } catch (error) {
    next(error);
  }
};

export const getFeedback = async (req, res, next) => {
  try {
    const {
      category,
      rating,
      page = 1,
      limit = 10,
      isRead,
      sortBy = "newest",
    } = req.query;

    const query = {};
    if (category) query.category = category;
    if (rating) query.rating = parseInt(rating);
    if (isRead !== undefined) query.isRead = isRead === "true";

    let sortObj = { createdAt: -1 };
    if (sortBy === "oldest") sortObj = { createdAt: 1 };
    if (sortBy === "rating") sortObj = { rating: -1 };

    const feedback = await Feedback.find(query)
      .populate("userId", "firstName lastName email")
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Feedback.countDocuments(query);

    // Get stats
    const stats = await Feedback.aggregate([
      { $match: query },
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
          avgRating: { $avg: "$rating" },
        },
      },
    ]);

    res.json({
      success: true,
      data: feedback,
      stats,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const markFeedbackAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;

    const feedback = await Feedback.findByIdAndUpdate(
      id,
      {
        isRead: true,
        readAt: new Date(),
        readBy: req.user._id,
      },
      { new: true },
    );

    if (!feedback) {
      throw new ApiError(404, "Feedback not found");
    }

    res.json({
      success: true,
      message: "Feedback marked as read",
      data: feedback,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteFeedback = async (req, res, next) => {
  try {
    const { id } = req.params;

    const feedback = await Feedback.findByIdAndDelete(id);

    if (!feedback) {
      throw new ApiError(404, "Feedback not found");
    }

    res.json({
      success: true,
      message: "Feedback deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const getFeedbackStats = async (req, res, next) => {
  try {
    const stats = await Feedback.aggregate([
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
          avgRating: { $avg: "$rating" },
        },
      },
    ]);

    const ratingDistribution = await Feedback.aggregate([
      {
        $group: {
          _id: "$rating",
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const totalFeedback = await Feedback.countDocuments();
    const avgRating = await Feedback.aggregate([
      {
        $group: {
          _id: null,
          avgRating: { $avg: "$rating" },
        },
      },
    ]);

    res.json({
      success: true,
      data: {
        stats,
        ratingDistribution,
        totalFeedback,
        avgRating: avgRating[0]?.avgRating || 0,
      },
    });
  } catch (error) {
    next(error);
  }
};
