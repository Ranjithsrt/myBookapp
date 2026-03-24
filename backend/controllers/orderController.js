import Order from "../models/Order.js";
import Book from "../models/Book.js";
import Coupon from "../models/Coupon.js";
import {
  NotFoundError,
  ValidationError,
  ConflictError,
} from "../utils/ApiError.js";
import { asyncHandler } from "../middlewares/errorHandler.js";

const generateOrderNumber = () => {
  const timestamp = Date.now().toString();
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0");
  return `ORD-${timestamp.slice(-8)}-${random}`;
};

export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, couponCode } = req.body;

  if (!items || items.length === 0) {
    throw new ValidationError("Order must contain items");
  }

  let totalAmount = 0;
  const processedItems = [];

  for (const item of items) {
    const book = await Book.findById(item.bookId);
    if (!book) {
      throw new NotFoundError(`Book with ID ${item.bookId}`);
    }

    if (book.stock < item.quantity) {
      throw new ValidationError(`Insufficient stock for ${book.title}`);
    }

    const price = book.discountPrice || book.price;
    totalAmount += price * item.quantity;

    processedItems.push({
      book: book._id,
      title: book.title,
      author: book.author,
      price,
      quantity: item.quantity,
      variant: book.variant,
    });
  }

  let discount = 0;
  if (couponCode) {
    const coupon = await Coupon.findOne({ code: couponCode.toUpperCase() });
    if (coupon && coupon.isValid()) {
      discount = coupon.calculateDiscount(totalAmount);
      coupon.usageCount += 1;
      await coupon.save();
    } else {
      throw new ValidationError("Invalid or expired coupon code");
    }
  }

  const finalAmount = totalAmount - discount;

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: req.user.userId,
    items: processedItems,
    totalAmount: finalAmount,
    discount,
    couponCode: couponCode || null,
    shippingAddress,
    paymentMethod,
    statusHistory: [
      {
        status: "Pending",
        timestamp: new Date(),
        note: "Order created",
      },
    ],
  });

  for (const item of processedItems) {
    await Book.findByIdAndUpdate(item.book, {
      $inc: { stock: -item.quantity },
    });
  }

  res.status(201).json({
    success: true,
    message: "Order created successfully",
    order: {
      id: order._id,
      orderNumber: order.orderNumber,
      totalAmount: order.totalAmount,
      status: order.status,
    },
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;

  const filter = { user: req.user.userId };
  if (status) {
    filter.status = status;
  }

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const orders = await Order.find(filter)
    .populate("items.book", "title author images.frontCover")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limitNum);

  const total = await Order.countDocuments(filter);

  res.json({
    success: true,
    orders,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

export const getOrder = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const order = await Order.findById(id)
    .populate("items.book")
    .populate("user", "firstName lastName email phone");

  if (!order) {
    throw new NotFoundError("Order");
  }

  if (
    order.user._id.toString() !== req.user.userId &&
    req.user.role !== "admin"
  ) {
    throw new ValidationError("Unauthorized access to this order");
  }

  res.json({
    success: true,
    order,
  });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, note } = req.body;

  const validStatuses = [
    "Pending",
    "Confirmed",
    "Shipped",
    "Delivered",
    "Cancelled",
    "Refunded",
  ];
  if (!validStatuses.includes(status)) {
    throw new ValidationError("Invalid order status");
  }

  const order = await Order.findByIdAndUpdate(
    id,
    {
      status,
      $push: {
        statusHistory: {
          status,
          timestamp: new Date(),
          note: note || "",
        },
      },
    },
    { new: true },
  );

  if (!order) {
    throw new NotFoundError("Order");
  }

  res.json({
    success: true,
    message: "Order status updated",
    order,
  });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const order = await Order.findById(id);
  if (!order) {
    throw new NotFoundError("Order");
  }

  if (order.user.toString() !== req.user.userId) {
    throw new ValidationError("Unauthorized to cancel this order");
  }

  if (order.status !== "Pending" && order.status !== "Confirmed") {
    throw new ConflictError("Cannot cancel order in current status");
  }

  order.status = "Cancelled";
  order.statusHistory.push({
    status: "Cancelled",
    timestamp: new Date(),
    note: "Cancelled by user",
  });
  await order.save();

  for (const item of order.items) {
    await Book.findByIdAndUpdate(item.book, {
      $inc: { stock: item.quantity },
    });
  }

  res.json({
    success: true,
    message: "Order cancelled successfully",
    order,
  });
});

export const getOrderStats = asyncHandler(async (req, res) => {
  const totalOrders = await Order.countDocuments();
  const pendingOrders = await Order.countDocuments({ status: "Pending" });
  const completedOrders = await Order.countDocuments({ status: "Delivered" });
  const totalRevenue = await Order.aggregate([
    { $group: { _id: null, total: { $sum: "$totalAmount" } } },
  ]);

  res.json({
    success: true,
    stats: {
      totalOrders,
      pendingOrders,
      completedOrders,
      totalRevenue: totalRevenue[0]?.total || 0,
    },
  });
});
