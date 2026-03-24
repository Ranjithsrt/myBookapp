import Book from '../models/Book.js'
import Order from '../models/Order.js'
import Review from '../models/Review.js'
import User from '../models/User.js'
import Coupon from '../models/Coupon.js'
import SiteSettings from '../models/SiteSettings.js'
import { ApiError } from '../utils/ApiError.js'
import { ApiResponse } from '../utils/ApiResponse.js'

export const getStats = async (req, res) => {
  const [totalBooks, totalOrders, totalCustomers, revenueAgg, recentOrders, topBooks] = await Promise.all([
    Book.countDocuments({ isDeleted: false }),
    Order.countDocuments(),
    User.countDocuments({ role: 'user' }),
    Order.aggregate([{ $match: { paymentStatus: 'Paid' } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
    Order.find().populate('user', 'name').sort({ createdAt: -1 }).limit(8),
    Book.find({ isDeleted: false }).sort({ totalSales: -1 }).limit(5)
  ])

  res.json(new ApiResponse(200, {
    totalBooks,
    totalOrders,
    totalRevenue: revenueAgg[0]?.total || 0,
    totalCustomers,
    recentOrders,
    topBooks
  }, 'Admin stats fetched'))
}

export const getOrders = async (req, res) => {
  const page = Number(req.query.page || 1)
  const limit = Number(req.query.limit || 20)
  const filter = {}

  if (req.query.status && req.query.status !== 'All') filter.status = req.query.status
  if (req.query.search) {
    filter.$or = [
      { _id: { $regex: req.query.search, $options: 'i' } }
    ]
  }
  if (req.query.from || req.query.to) {
    filter.createdAt = {}
    if (req.query.from) filter.createdAt.$gte = new Date(req.query.from)
    if (req.query.to) filter.createdAt.$lte = new Date(req.query.to)
  }

  const [orders, total] = await Promise.all([
    Order.find(filter).populate('user', 'name email').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Order.countDocuments(filter)
  ])

  res.json(new ApiResponse(200, { orders, total, page, limit }, 'Orders fetched'))
}

export const getUsers = async (req, res) => {
  const page = Number(req.query.page || 1)
  const limit = Number(req.query.limit || 20)
  const filter = {}

  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } }
    ]
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter)
  ])

  res.json(new ApiResponse(200, { users, total, page, limit }, 'Users fetched'))
}

export const toggleUserBan = async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) throw new ApiError(404, 'User not found')
  user.isBanned = !user.isBanned
  await user.save()
  res.json(new ApiResponse(200, { user }, user.isBanned ? 'User banned' : 'User unbanned'))
}

export const getDailySales = async (req, res) => {
  const from = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  const rows = await Order.aggregate([
    { $match: { paymentStatus: 'Paid', createdAt: { $gte: from } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$total' },
        orders: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ])

  res.json(new ApiResponse(200, { data: rows }, 'Daily sales fetched'))
}

export const getMonthlySales = async (req, res) => {
  const settings = await SiteSettings.findOne().sort({ createdAt: -1 })
  const expenses = settings?.operationalCost || 0
  const rows = await Order.aggregate([
    { $match: { createdAt: { $gte: new Date(new Date().getFullYear(), 0, 1) } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
        revenue: { $sum: '$total' },
        refunds: { $sum: { $cond: [{ $eq: ['$status', 'Refunded'] }, '$total', 0] } }
      }
    },
    { $sort: { _id: 1 } }
  ])

  const data = rows.map((row) => {
    const expense = expenses + row.refunds
    return {
      month: row._id,
      revenue: row.revenue,
      expenses: expense,
      netProfit: row.revenue - expense
    }
  })

  res.json(new ApiResponse(200, { data }, 'Monthly sales fetched'))
}

export const createCoupon = async (req, res) => {
  const coupon = await Coupon.create(req.body)
  res.status(201).json(new ApiResponse(201, { coupon }, 'Coupon created'))
}

export const getCoupons = async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 })
  res.json(new ApiResponse(200, { coupons }, 'Coupons fetched'))
}

export const updateCoupon = async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true })
  if (!coupon) throw new ApiError(404, 'Coupon not found')
  res.json(new ApiResponse(200, { coupon }, 'Coupon updated'))
}

export const deleteCoupon = async (req, res) => {
  const deleted = await Coupon.findByIdAndDelete(req.params.id)
  if (!deleted) throw new ApiError(404, 'Coupon not found')
  res.json(new ApiResponse(200, {}, 'Coupon deleted'))
}

export const updateSettings = async (req, res) => {
  let settings = await SiteSettings.findOne()
  if (!settings) settings = new SiteSettings({})

  settings.whatsappNumber = req.body.whatsappNumber ?? settings.whatsappNumber
  settings.whatsappMessage = req.body.whatsappMessage ?? settings.whatsappMessage
  settings.operationalCost = Number(req.body.operationalCost ?? settings.operationalCost)
  await settings.save()

  res.json(new ApiResponse(200, { settings }, 'Settings updated'))
}

export const getReviewQueue = async (req, res) => {
  const reviews = await Review.find().populate('book', 'title').populate('user', 'name').sort({ createdAt: -1 })
  res.json(new ApiResponse(200, { reviews }, 'Review queue fetched'))
}
