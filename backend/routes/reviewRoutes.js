import express from 'express'
import * as controller from '../controllers/reviewController.js'
import { verifyToken } from '../middlewares/authMiddleware.js'
import { isAdmin } from '../middlewares/isAdmin.js'
import { asyncHandler } from '../middlewares/errorHandler.js'

const router = express.Router()

router.post('/:bookId', verifyToken, asyncHandler(controller.createReview))
router.get('/:bookId', asyncHandler(controller.getReviews))
router.put('/:id', verifyToken, asyncHandler(controller.updateReview))
router.delete('/:id', verifyToken, asyncHandler(controller.deleteReview))
router.put('/:id/approve', verifyToken, isAdmin, asyncHandler(controller.approveReview))
router.put('/:id/reject', verifyToken, isAdmin, asyncHandler(controller.rejectReview))
router.post('/:id/helpful', verifyToken, asyncHandler(controller.markHelpful))

export default router
