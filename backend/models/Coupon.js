import mongoose from 'mongoose'

const couponSchema = new mongoose.Schema({
  code: { type: String, unique: true, uppercase: true, required: true },
  discountType: { type: String, enum: ['percentage', 'flat'], required: true },
  discountValue: { type: Number, required: true },
  minCartValue: { type: Number, default: 0 },
  maxUsage: { type: Number, default: 100 },
  usageCount: { type: Number, default: 0 },
  validFrom: { type: Date, required: true },
  validTo: { type: Date, required: true },
  applicableTo: { type: String, enum: ['all', 'category', 'book'], default: 'all' },
  categories: [{ type: String }],
  books: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Book' }],
  isActive: { type: Boolean, default: true }
}, { timestamps: true })

export default mongoose.model('Coupon', couponSchema)
