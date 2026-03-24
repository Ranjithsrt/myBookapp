import express from 'express'
import * as controller from '../controllers/orderController.js'
import { verifyToken } from '../middlewares/authMiddleware.js'
import { isAdmin } from '../middlewares/isAdmin.js'
import { asyncHandler } from '../middlewares/errorHandler.js'

const router = express.Router()

router.post('/', verifyToken, asyncHandler(controller.createOrder))
router.get('/my', verifyToken, asyncHandler(controller.getMyOrders))
router.post('/apply-coupon', verifyToken, asyncHandler(controller.applyCoupon))
router.get('/:id/invoice', verifyToken, asyncHandler(controller.getInvoice))
router.post('/:id/reorder', verifyToken, asyncHandler(controller.reorder))
router.get('/:id', verifyToken, asyncHandler(controller.getOrderById))
router.put('/:id/status', verifyToken, isAdmin, asyncHandler(controller.updateOrderStatus))

export default router
