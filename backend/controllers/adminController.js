import Order from "../models/Order.js";
import Book from "../models/Book.js";
import Coupon from "../models/Coupon.js";
import Review from "../models/Review.js";
import { NotFoundError, ValidationError } from "../utils/ApiError.js";
import { asyncHandler } from "../middlewares/errorHandler.js";

export const getDashboardStats = asyncHandler(async (req, res) => {
  const totalOrders = await Order.countDocuments();
  const pendingOrders = await Order.countDocuments({ status: "Pending" });
  const deliveredOrders = await Order.countDocuments({ status: "Delivered" });
  const totalBooks = await Book.countDocuments({ isDeleted: false });
  const totalRevenue = await Order.aggregate([
    { $group: { _id: null, total: { $sum: "$totalAmount" } } },
  ]);

  const revenueByMonth = await Order.aggregate([
    {
      $match: { status: "Delivered" },
    },
    {
      $group: {
        _id: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
        },
        revenue: { $sum: "$totalAmount" },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  res.json({
    success: true,
    stats: {
      totalOrders,
      pendingOrders,
      deliveredOrders,
      totalBooks,
      totalRevenue: totalRevenue[0]?.total || 0,
      revenueByMonth,
    },
  });
});

export const getSalesAnalytics = asyncHandler(async (req, res) => {
  const { period = "daily" } = req.query;

  let groupBy;
  if (period === "daily") {
    groupBy = {
      date: {
        $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
      },
    };
  } else if (period === "weekly") {
    groupBy = {
      week: {
        $week: "$createdAt",
      },
      year: {
        $year: "$createdAt",
      },
    };
  } else {
    groupBy = {
      month: {
        $month: "$createdAt",
      },
      year: {
        $year: "$createdAt",
      },
    };
  }

  const sales = await Order.aggregate([
    {
      $match: { status: "Delivered" },
    },
    {
      $group: {
        _id: groupBy,
        totalSales: { $sum: "$totalAmount" },
        orderCount: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const categoryBreakdown = await Order.aggregate([
    { $match: { status: "Delivered" } },
    { $unwind: "$items" },
    {
      $lookup: {
        from: "books",
        localField: "items.book",
        foreignField: "_id",
        as: "bookDetails",
      },
    },
    { $unwind: "$bookDetails" },
    {
      $group: {
        _id: "$bookDetails.genre",
        sales: { $sum: "$items.price" },
        quantity: { $sum: "$items.quantity" },
      },
    },
    { $sort: { sales: -1 } },
  ]);

  res.json({
    success: true,
    sales,
    categoryBreakdown,
  });
});

export const getTopBooks = asyncHandler(async (req, res) => {
  const { limit = 10 } = req.query;

  const topBooks = await Order.aggregate([
    { $match: { status: "Delivered" } },
    { $unwind: "$items" },
    {
      $lookup: {
        from: "books",
        localField: "items.book",
        foreignField: "_id",
        as: "book",
      },
    },
    { $unwind: "$book" },
    {
      $group: {
        _id: "$items.book",
        title: { $first: "$book.title" },
        author: { $first: "$book.author" },
        totalQuantitySold: { $sum: "$items.quantity" },
        totalRevenue: {
          $sum: { $multiply: ["$items.price", "$items.quantity"] },
        },
      },
    },
    { $sort: { totalQuantitySold: -1 } },
    { $limit: parseInt(limit) },
  ]);

  res.json({
    success: true,
    topBooks,
  });
});

export const createCoupon = asyncHandler(async (req, res) => {
  const {
    code,
    discountType,
    discountValue,
    maxDiscount,
    minPurchase,
    validFrom,
    validUntil,
    applicableBooks,
    applicableGenres,
  } = req.body;

  const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() });
  if (existingCoupon) {
    throw new ValidationError("Coupon code already exists");
  }

  const coupon = await Coupon.create({
    code: code.toUpperCase(),
    discountType,
    discountValue: parseFloat(discountValue),
    maxDiscount: maxDiscount ? parseFloat(maxDiscount) : null,
    minPurchase: minPurchase ? parseFloat(minPurchase) : 0,
    validFrom: new Date(validFrom),
    validUntil: new Date(validUntil),
    applicableBooks: applicableBooks || [],
    applicableGenres: applicableGenres || [],
    createdBy: req.user.userId,
  });

  res.status(201).json({
    success: true,
    message: "Coupon created successfully",
    coupon,
  });
});

export const getCoupons = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, active } = req.query;

  const filter = {};
  if (active === "true") {
    filter.isActive = true;
    const now = new Date();
    filter.validFrom = { $lte: now };
    filter.validUntil = { $gte: now };
  }

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const coupons = await Coupon.find(filter)
    .skip(skip)
    .limit(limitNum)
    .sort({ createdAt: -1 });

  const total = await Coupon.countDocuments(filter);

  res.json({
    success: true,
    coupons,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    code,
    discountType,
    discountValue,
    maxDiscount,
    minPurchase,
    validUntil,
    isActive,
  } = req.body;

  const coupon = await Coupon.findByIdAndUpdate(
    id,
    {
      ...(code && { code: code.toUpperCase() }),
      ...(discountType && { discountType }),
      ...(discountValue && { discountValue: parseFloat(discountValue) }),
      ...(maxDiscount !== undefined && {
        maxDiscount: maxDiscount ? parseFloat(maxDiscount) : null,
      }),
      ...(minPurchase !== undefined && {
        minPurchase: parseFloat(minPurchase),
      }),
      ...(validUntil && { validUntil: new Date(validUntil) }),
      ...(isActive !== undefined && { isActive }),
    },
    { new: true },
  );

  if (!coupon) {
    throw new NotFoundError("Coupon");
  }

  res.json({
    success: true,
    message: "Coupon updated successfully",
    coupon,
  });
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const coupon = await Coupon.findByIdAndDelete(id);

  if (!coupon) {
    throw new NotFoundError("Coupon");
  }

  res.json({
    success: true,
    message: "Coupon deleted successfully",
  });
});

export const getMonthlySalesReport = asyncHandler(async (req, res) => {
  const monthlySales = await Order.aggregate([
    { $match: { status: "Delivered" } },
    {
      $group: {
        _id: {
          year: { $year: "$createdAt" },
          month: { $month: "$createdAt" },
        },
        revenue: { $sum: "$totalAmount" },
        expenses: { $sum: 0 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  const profit = monthlySales.map((item) => ({
    ...item,
    profit: item.revenue - item.expenses,
  }));

  res.json({
    success: true,
    monthlySales: profit,
  });
});

export const getOrderTracking = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;

  const filter = {};
  if (status) {
    filter.status = status;
  }

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  const orders = await Order.find(filter)
    .populate("user", "firstName lastName email")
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
