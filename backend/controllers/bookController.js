import cloudinary from '../config/cloudinary.js'
import Book from '../models/Book.js'
import Review from '../models/Review.js'
import { ApiError } from '../utils/ApiError.js'
import { ApiResponse } from '../utils/ApiResponse.js'

const parseFilters = (query) => {
  const filter = { isDeleted: false }

  if (query.category) filter.genre = { $in: String(query.category).split(',') }
  if (query.author) filter.author = { $in: String(query.author).split(',') }
  if (query.variant) filter['variants.type'] = { $in: String(query.variant).split(',') }
  if (query.language) filter.language = { $in: String(query.language).split(',') }

  const min = Number(query.priceMin || 0)
  const max = Number(query.priceMax || 500000)
  filter.price = { $gte: min, $lte: max }

  if (query.search) {
    filter.$text = { $search: String(query.search).trim() }
  }

  return filter
}

const parseSort = (sort) => {
  switch (sort) {
    case 'price_asc': return { price: 1 }
    case 'price_desc': return { price: -1 }
    case 'newest': return { createdAt: -1 }
    case 'popular': return { totalSales: -1 }
    case 'topRated': return { averageRating: -1 }
    default: return { createdAt: -1 }
  }
}

const uploadBookImages = async (files = {}) => {
  const allowed = ['image/jpeg', 'image/png']
  const keys = ['front', 'inside', 'back']
  const images = { front: '', inside: '', back: '' }

  for (const key of keys) {
    const file = files[key]
    if (!file) continue
    if (!allowed.includes(file.mimetype)) throw new ApiError(400, `Invalid ${key} image type`)
    if (file.size > 5 * 1024 * 1024) throw new ApiError(400, `${key} image exceeds 5MB`)

    const result = await cloudinary.uploader.upload(file.tempFilePath, {
      folder: 'bookstore/books'
    })
    images[key] = result.secure_url
  }

  return images
}

export const getBooks = async (req, res) => {
  const page = Number(req.query.page || 1)
  const limit = Number(req.query.limit || 12)
  const skip = (page - 1) * limit
  const filter = parseFilters(req.query)
  const sort = parseSort(req.query.sort)

  const [items, total] = await Promise.all([
    Book.find(filter).sort(sort).skip(skip).limit(limit),
    Book.countDocuments(filter)
  ])

  res.json(new ApiResponse(200, {
    books: items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) }
  }, 'Books fetched'))
}

export const getBookById = async (req, res) => {
  const book = await Book.findOne({ _id: req.params.id, isDeleted: false })
  if (!book) throw new ApiError(404, 'Book not found')

  const [summary] = await Review.aggregate([
    { $match: { book: book._id, status: 'Approved' } },
    {
      $group: {
        _id: '$book',
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 }
      }
    }
  ])

  res.json(new ApiResponse(200, { book, reviewSummary: summary || { averageRating: 0, totalReviews: 0 } }, 'Book fetched'))
}

export const createBook = async (req, res) => {
  const body = { ...req.body }
  if (typeof body.genre === 'string') body.genre = JSON.parse(body.genre)
  if (typeof body.language === 'string') body.language = JSON.parse(body.language)
  if (typeof body.variants === 'string') body.variants = JSON.parse(body.variants)

  const images = await uploadBookImages(req.files)

  const book = await Book.create({ ...body, images })
  res.status(201).json(new ApiResponse(201, { book }, 'Book created'))
}

export const updateBook = async (req, res) => {
  const payload = { ...req.body }
  if (typeof payload.genre === 'string') payload.genre = JSON.parse(payload.genre)
  if (typeof payload.language === 'string') payload.language = JSON.parse(payload.language)
  if (typeof payload.variants === 'string') payload.variants = JSON.parse(payload.variants)

  const images = await uploadBookImages(req.files)
  const merged = { ...payload }
  if (images.front || images.inside || images.back) {
    const current = await Book.findById(req.params.id)
    merged.images = {
      front: images.front || current?.images?.front || '',
      inside: images.inside || current?.images?.inside || '',
      back: images.back || current?.images?.back || ''
    }
  }

  const book = await Book.findByIdAndUpdate(req.params.id, merged, { new: true })
  if (!book) throw new ApiError(404, 'Book not found')
  res.json(new ApiResponse(200, { book }, 'Book updated'))
}

export const deleteBook = async (req, res) => {
  const book = await Book.findByIdAndUpdate(req.params.id, { isDeleted: true }, { new: true })
  if (!book) throw new ApiError(404, 'Book not found')
  res.json(new ApiResponse(200, { bookId: book._id }, 'Book deleted'))
}

export const getCategories = async (req, res) => {
  const categories = await Book.distinct('genre', { isDeleted: false })
  res.json(new ApiResponse(200, { categories }, 'Categories fetched'))
}

export const getAuthors = async (req, res) => {
  const page = Number(req.query.page || 1)
  const limit = Number(req.query.limit || 20)
  const search = String(req.query.search || '').trim()

  const pipeline = [
    { $match: { isDeleted: false } },
    { $group: { _id: '$author' } },
    ...(search ? [{ $match: { _id: { $regex: search, $options: 'i' } } }] : []),
    { $sort: { _id: 1 } },
    { $skip: (page - 1) * limit },
    { $limit: limit }
  ]

  const authors = (await Book.aggregate(pipeline)).map((x) => x._id)
  res.json(new ApiResponse(200, { authors, page, limit }, 'Authors fetched'))
}
