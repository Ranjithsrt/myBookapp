import Order from '../models/Order.js'
import Book from '../models/Book.js'
import Coupon from '../models/Coupon.js'
import { ApiError } from '../utils/ApiError.js'
import { ApiResponse } from '../utils/ApiResponse.js'

const GST = 0.18

const calcDiscount = (coupon, subtotal) => {
  if (!coupon) return 0
  if (coupon.discountType === 'percentage') return Math.round((subtotal * coupon.discountValue) / 100)
  return Math.min(subtotal, coupon.discountValue)
}

export const createOrder = async (req, res) => {
  const { items, shippingAddress, paymentMethod, couponCode } = req.body
  if (!Array.isArray(items) || !items.length) throw new ApiError(400, 'Order items are required')

  let subtotal = 0
  const builtItems = []

  for (const item of items) {
    const book = await Book.findOne({ _id: item.book, isDeleted: false })
    if (!book) throw new ApiError(404, `Book not found: ${item.book}`)

    const variant = book.variants.find((v) => v.type === item.variant)
    if (!variant || variant.stock < item.qty) throw new ApiError(400, `Stock unavailable for ${book.title}`)

    variant.stock -= item.qty
    await book.save()

    subtotal += variant.price * item.qty
    builtItems.push({
      book: book._id,
      title: book.title,
      image: book.images.front,
      variant: item.variant,
      qty: item.qty,
      price: variant.price
    })
  }

  let coupon
  if (couponCode) {
    coupon = await Coupon.findOne({ code: String(couponCode).toUpperCase(), isActive: true })
    if (!coupon) throw new ApiError(404, 'Coupon not found')
    if (coupon.validFrom > new Date() || coupon.validTo < new Date()) throw new ApiError(400, 'Coupon expired')
    if (coupon.usageCount >= coupon.maxUsage) throw new ApiError(400, 'Coupon usage limit reached')
    if (subtotal < coupon.minCartValue) throw new ApiError(400, 'Minimum cart value not met')
    coupon.usageCount += 1
    await coupon.save()
  }

  const discount = calcDiscount(coupon, subtotal)
  const tax = Math.round((subtotal - discount) * GST)
  const total = subtotal - discount + tax

  const order = await Order.create({
    user: req.user.userId,
    items: builtItems,
    shippingAddress,
    subtotal,
    discount,
    couponCode: coupon?.code,
    tax,
    total,
    paymentMethod,
    statusHistory: [{ status: 'Pending', note: 'Order created' }],
    estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  })

  res.status(201).json(new ApiResponse(201, { order }, 'Order created'))
}

export const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user.userId }).sort({ createdAt: -1 })
  res.json(new ApiResponse(200, { orders }, 'Orders fetched'))
}

export const getOrderById = async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email')
  if (!order) throw new ApiError(404, 'Order not found')
  if (String(order.user._id) !== req.user.userId && req.user.role !== 'admin') {
    throw new ApiError(403, 'Forbidden')
  }

  res.json(new ApiResponse(200, { order }, 'Order fetched'))
}

export const updateOrderStatus = async (req, res) => {
  const { status, note = '' } = req.body
  const order = await Order.findById(req.params.id)
  if (!order) throw new ApiError(404, 'Order not found')

  order.status = status
  order.statusHistory.push({ status, note, updatedAt: new Date() })
  await order.save()

  res.json(new ApiResponse(200, { order }, 'Order status updated'))
}

export const applyCoupon = async (req, res) => {
  const { code, subtotal } = req.body
  const coupon = await Coupon.findOne({ code: String(code || '').toUpperCase(), isActive: true })
  if (!coupon) throw new ApiError(404, 'Coupon not found')
  if (coupon.validFrom > new Date() || coupon.validTo < new Date()) throw new ApiError(400, 'Coupon invalid or expired')
  if (subtotal < coupon.minCartValue) throw new ApiError(400, 'Minimum cart value not met')

  const discount = calcDiscount(coupon, subtotal)
  res.json(new ApiResponse(200, { discount, coupon }, 'Coupon applied'))
}

export const getInvoice = async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email')
  if (!order) throw new ApiError(404, 'Order not found')

  const html = `<!doctype html><html><body><h1>Invoice #${order._id}</h1><p>Total: INR ${order.total}</p></body></html>`
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.send(html)
}

export const reorder = async (req, res) => {
  const prev = await Order.findById(req.params.id)
  if (!prev) throw new ApiError(404, 'Order not found')
  if (String(prev.user) !== req.user.userId && req.user.role !== 'admin') throw new ApiError(403, 'Forbidden')

  const cloned = await Order.create({
    user: req.user.userId,
    items: prev.items,
    shippingAddress: prev.shippingAddress,
    subtotal: prev.subtotal,
    discount: prev.discount,
    couponCode: prev.couponCode,
    tax: prev.tax,
    total: prev.total,
    paymentMethod: prev.paymentMethod,
    paymentStatus: 'Pending',
    status: 'Re-ordered',
    statusHistory: [{ status: 'Re-ordered', note: `Copied from ${prev._id}` }],
    estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  })

  res.status(201).json(new ApiResponse(201, { order: cloned }, 'Order re-created'))
}
