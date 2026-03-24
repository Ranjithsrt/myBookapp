import express from 'express'
import * as authController from '../controllers/authController.js'
import { verifyToken } from '../middlewares/authMiddleware.js'
import { authValidation } from '../middlewares/validate.js'
import { authLimiter } from '../middlewares/rateLimiter.js'
import { asyncHandler } from '../middlewares/errorHandler.js'

const router = express.Router()

router.post('/register', authLimiter, authValidation.register, asyncHandler(authController.register))
router.post('/login', authLimiter, authValidation.login, asyncHandler(authController.login))
router.post('/logout', verifyToken, asyncHandler(authController.logout))
router.post('/verify-otp', authValidation.verifyOtp, asyncHandler(authController.verifyOtp))
router.post('/forgot-password', authLimiter, authValidation.forgotPassword, asyncHandler(authController.forgotPassword))
router.post('/reset-password', authValidation.resetPassword, asyncHandler(authController.resetPassword))
router.get('/me', verifyToken, asyncHandler(authController.me))
router.patch('/me', verifyToken, asyncHandler(authController.updateMe))

router.get('/google', asyncHandler(authController.googleAuth))
router.get('/google/callback', asyncHandler(authController.googleCallback))
router.get('/facebook', asyncHandler(authController.facebookAuth))
router.get('/facebook/callback', asyncHandler(authController.facebookCallback))
router.get('/instagram', asyncHandler(authController.instagramAuth))
router.get('/instagram/callback', asyncHandler(authController.instagramCallback))

router.post('/refresh-token', verifyToken, asyncHandler(authController.refreshToken))
router.get('/claude-health', asyncHandler(authController.claudeHealth))

export default router
