import express from 'express';
import { authenticate, isAdmin } from '../middlewares/authMiddleware.js';
import { validateReview } from '../middlewares/validation.js';
import { asyncHandler } from '../middlewares/errorHandler.js';
import * as reviewController from '../controllers/reviewController.js';

const router = express.Router();

router.get('/admin/pending', authenticate, isAdmin, reviewController.getPendingReviews);
router.post('/:id/approve', authenticate, isAdmin, reviewController.approveReview);
router.post('/:id/reject', authenticate, isAdmin, reviewController.rejectReview);

router.post('/:bookId', authenticate, asyncHandler(validateReview), reviewController.createReview);
router.get('/:bookId', reviewController.getBookReviews);
router.put('/:id', authenticate, asyncHandler(validateReview), reviewController.updateReview);
router.delete('/:id', authenticate, reviewController.deleteReview);

router.post('/:id/helpful', reviewController.markHelpful);
router.post('/:id/unhelpful', reviewController.markUnhelpful);

export default router;
