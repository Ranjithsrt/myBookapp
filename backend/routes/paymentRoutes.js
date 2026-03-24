import express from 'express'
import * as controller from '../controllers/paymentController.js'
import { verifyToken } from '../middlewares/authMiddleware.js'
import { asyncHandler } from '../middlewares/errorHandler.js'

const router = express.Router()

router.post('/create', verifyToken, asyncHandler(controller.createPayment))
router.post('/verify', verifyToken, asyncHandler(controller.verifyPayment))

export default router
