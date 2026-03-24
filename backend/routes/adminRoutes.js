import express from 'express'
import * as controller from '../controllers/adminController.js'
import { verifyToken } from '../middlewares/authMiddleware.js'
import { isAdmin } from '../middlewares/isAdmin.js'
import { asyncHandler } from '../middlewares/errorHandler.js'

const router = express.Router()

router.use(verifyToken, isAdmin)

router.get('/stats', asyncHandler(controller.getStats))
router.get('/orders', asyncHandler(controller.getOrders))
router.get('/users', asyncHandler(controller.getUsers))
router.put('/users/:id/ban', asyncHandler(controller.toggleUserBan))
router.get('/sales/daily', asyncHandler(controller.getDailySales))
router.get('/sales/monthly', asyncHandler(controller.getMonthlySales))
router.post('/coupons', asyncHandler(controller.createCoupon))
router.get('/coupons', asyncHandler(controller.getCoupons))
router.put('/coupons/:id', asyncHandler(controller.updateCoupon))
router.delete('/coupons/:id', asyncHandler(controller.deleteCoupon))
router.post('/settings', asyncHandler(controller.updateSettings))
router.get('/reviews', asyncHandler(controller.getReviewQueue))

export default router
