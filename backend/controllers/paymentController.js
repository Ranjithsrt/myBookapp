import Order from '../models/Order.js'
import { ApiError } from '../utils/ApiError.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { sendEmail } from '../utils/sendEmail.js'

export const createPayment = async (req, res) => {
  const { orderId, method } = req.body
  const order = await Order.findById(orderId).populate('user', 'name email')
  if (!order) throw new ApiError(404, 'Order not found')

  const transactionId = `TXN-${Date.now()}-${Math.floor(Math.random() * 10000)}`

  order.paymentMethod = method
  order.transactionId = transactionId
  order.paymentStatus = 'Pending'
  await order.save()

  const upiUri = `upi://pay?pa=${encodeURIComponent(process.env.UPI_ID || 'bookstore@upi')}&pn=BookStore&am=${order.total}&cu=INR&tn=${transactionId}`
  res.status(201).json(new ApiResponse(201, { transactionId, upiUri, amount: order.total }, 'Payment intent created'))
}

export const verifyPayment = async (req, res) => {
  const { orderId, success } = req.body
  const order = await Order.findById(orderId).populate('user', 'name email')
  if (!order) throw new ApiError(404, 'Order not found')

  order.paymentStatus = success ? 'Paid' : 'Failed'
  if (success) {
    order.status = 'Processing'
    order.statusHistory.push({ status: 'Processing', note: 'Payment verified' })

    const rows = order.items
      .map((i) => `<tr><td style="padding:8px;border:1px solid #ddd;">${i.title}</td><td style="padding:8px;border:1px solid #ddd;">${i.qty}</td><td style="padding:8px;border:1px solid #ddd;">INR ${i.price}</td></tr>`)
      .join('')

    await sendEmail({
      to: order.user.email,
      subject: 'Order Confirmed',
      template: 'orderConfirmation.html',
      replacements: {
        name: order.user.name,
        orderId: order._id,
        itemsRows: rows,
        subtotal: order.subtotal,
        tax: order.tax,
        total: order.total,
        address: `${order.shippingAddress?.line1 || ''}, ${order.shippingAddress?.city || ''}`,
        trackUrl: `${process.env.FRONTEND_URL}/orders`
      }
    })
  }

  await order.save()
  res.json(new ApiResponse(200, { order }, success ? 'Payment successful' : 'Payment failed'))
}
