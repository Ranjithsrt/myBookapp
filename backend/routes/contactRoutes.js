import express from 'express'
import * as controller from '../controllers/contactController.js'
import { verifyToken } from '../middlewares/authMiddleware.js'
import { asyncHandler } from '../middlewares/errorHandler.js'

const router = express.Router()

router.post('/contact', asyncHandler(controller.submitContact))
router.post('/feedback', verifyToken, asyncHandler(controller.submitFeedback))

export default router
