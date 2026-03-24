import mongoose from 'mongoose'

const orderItemSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  title: { type: String, required: true },
  image: { type: String, default: '' },
  variant: { type: String, required: true },
  qty: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true, min: 0 }
}, { _id: false })

const statusSchema = new mongoose.Schema({
  status: { type: String, required: true },
  updatedAt: { type: Date, default: Date.now },
  note: { type: String, default: '' }
}, { _id: false })

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [orderItemSchema],
  shippingAddress: {
    name: String,
    line1: String,
    line2: String,
    city: String,
    state: String,
    pincode: String,
    phone: String
  },
  subtotal: Number,
  discount: { type: Number, default: 0 },
  couponCode: String,
  tax: Number,
  total: Number,
  paymentMethod: { type: String, enum: ['UPI', 'Card', 'NetBanking', 'COD'] },
  paymentStatus: { type: String, enum: ['Pending', 'Paid', 'Failed'], default: 'Pending' },
  transactionId: String,
  status: {
    type: String,
    enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Refund Requested', 'Refunded', 'Re-ordered'],
    default: 'Pending'
  },
  statusHistory: [statusSchema],
  estimatedDelivery: Date
}, { timestamps: true })

export default mongoose.model('Order', orderSchema)
