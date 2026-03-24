import Review from '../models/Review.js'
import Book from '../models/Book.js'
import { ApiError } from '../utils/ApiError.js'
import { ApiResponse } from '../utils/ApiResponse.js'

const syncBookRating = async (bookId) => {
  const stats = await Review.aggregate([
    { $match: { book: bookId, status: 'Approved' } },
    { $group: { _id: '$book', avg: { $avg: '$rating' }, count: { $sum: 1 } } }
  ])

  await Book.findByIdAndUpdate(bookId, {
    averageRating: stats[0]?.avg || 0,
    totalReviews: stats[0]?.count || 0
  })
}

export const createReview = async (req, res) => {
  const payload = {
    book: req.params.bookId,
    user: req.user.userId,
    rating: req.body.rating,
    title: req.body.title,
    body: req.body.body
  }

  const review = await Review.create(payload)
  await syncBookRating(req.params.bookId)

  res.status(201).json(new ApiResponse(201, { review }, 'Review created'))
}

export const getReviews = async (req, res) => {
  const page = Number(req.query.page || 1)
  const limit = Number(req.query.limit || 10)
  const filter = { book: req.params.bookId, status: 'Approved' }
  if (req.query.rating) filter.rating = Number(req.query.rating)

  const sortMap = {
    recent: { createdAt: -1 },
    helpful: { helpfulCount: -1 },
    high: { rating: -1 },
    low: { rating: 1 }
  }

  const sort = sortMap[String(req.query.sort || 'recent')] || { createdAt: -1 }
  const reviews = await Review.find(filter)
    .populate('user', 'name avatar')
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(limit)

  res.json(new ApiResponse(200, { reviews, page, limit }, 'Reviews fetched'))
}

export const updateReview = async (req, res) => {
  const review = await Review.findById(req.params.id)
  if (!review) throw new ApiError(404, 'Review not found')
  if (String(review.user) !== req.user.userId) throw new ApiError(403, 'Forbidden')

  review.rating = req.body.rating ?? review.rating
  review.title = req.body.title ?? review.title
  review.body = req.body.body ?? review.body
  review.status = 'Pending'
  await review.save()

  await syncBookRating(review.book)
  res.json(new ApiResponse(200, { review }, 'Review updated'))
}

export const deleteReview = async (req, res) => {
  const review = await Review.findById(req.params.id)
  if (!review) throw new ApiError(404, 'Review not found')
  if (String(review.user) !== req.user.userId && req.user.role !== 'admin') {
    throw new ApiError(403, 'Forbidden')
  }

  await Review.deleteOne({ _id: req.params.id })
  await syncBookRating(review.book)
  res.json(new ApiResponse(200, {}, 'Review deleted'))
}

export const approveReview = async (req, res) => {
  const review = await Review.findByIdAndUpdate(req.params.id, { status: 'Approved' }, { new: true })
  if (!review) throw new ApiError(404, 'Review not found')
  await syncBookRating(review.book)
  res.json(new ApiResponse(200, { review }, 'Review approved'))
}

export const rejectReview = async (req, res) => {
  const review = await Review.findByIdAndUpdate(req.params.id, { status: 'Rejected' }, { new: true })
  if (!review) throw new ApiError(404, 'Review not found')
  await syncBookRating(review.book)
  res.json(new ApiResponse(200, { review }, 'Review rejected'))
}

export const markHelpful = async (req, res) => {
  const review = await Review.findById(req.params.id)
  if (!review) throw new ApiError(404, 'Review not found')

  const voter = req.user.userId
  if (!review.helpfulVoters.some((id) => String(id) === voter)) {
    review.helpfulVoters.push(voter)
    review.helpfulCount += 1
    await review.save()
  }

  res.json(new ApiResponse(200, { helpfulCount: review.helpfulCount }, 'Helpful updated'))
}
