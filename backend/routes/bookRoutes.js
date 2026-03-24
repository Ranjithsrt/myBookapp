import express from 'express'
import fileUpload from 'express-fileupload'
import * as controller from '../controllers/bookController.js'
import { verifyToken } from '../middlewares/authMiddleware.js'
import { isAdmin } from '../middlewares/isAdmin.js'
import { asyncHandler } from '../middlewares/errorHandler.js'

const router = express.Router()

router.get('/', asyncHandler(controller.getBooks))
router.get('/categories', asyncHandler(controller.getCategories))
router.get('/authors', asyncHandler(controller.getAuthors))
router.get('/:id', asyncHandler(controller.getBookById))

router.post('/', verifyToken, isAdmin, fileUpload({ useTempFiles: true, tempFileDir: '/tmp' }), asyncHandler(controller.createBook))
router.put('/:id', verifyToken, isAdmin, fileUpload({ useTempFiles: true, tempFileDir: '/tmp' }), asyncHandler(controller.updateBook))
router.delete('/:id', verifyToken, isAdmin, asyncHandler(controller.deleteBook))

export default router
