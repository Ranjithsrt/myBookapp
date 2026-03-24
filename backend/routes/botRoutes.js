import express from 'express'
import * as controller from '../controllers/botController.js'
import { asyncHandler } from '../middlewares/errorHandler.js'

const router = express.Router()

router.post('/bot', asyncHandler(controller.chat))

export default router
