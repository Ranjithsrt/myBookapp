import mongoose from 'mongoose'

const variantSchema = new mongoose.Schema({
  type: { type: String, enum: ['Hardcover', 'Paperback', 'eBook', 'AudioBook'], required: true },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0 }
}, { _id: false })

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  author: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  genre: [{ type: String, required: true }],
  language: [{ type: String, required: true }],
  variants: [variantSchema],
  price: { type: Number, required: true, min: 0 },
  originalPrice: { type: Number, min: 0 },
  images: {
    front: { type: String, default: '' },
    inside: { type: String, default: '' },
    back: { type: String, default: '' }
  },
  isbn: { type: String, unique: true, sparse: true },
  publisher: { type: String, default: '' },
  publishDate: { type: Date },
  pages: { type: Number, min: 1 },
  youtubeLink: { type: String, default: '' },
  averageRating: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  totalSales: { type: Number, default: 0 },
  isDeleted: { type: Boolean, default: false },
  isFeatured: { type: Boolean, default: false },
  offerDiscount: { type: Number, default: 0 }
}, { timestamps: true })

bookSchema.index({ title: 'text', author: 'text', description: 'text' })

export default mongoose.model('Book', bookSchema)
