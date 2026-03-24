import { body, param, query, validationResult } from 'express-validator'
import { ApiError } from '../utils/ApiError.js'

export const handleValidation = (req, res, next) => {
  const result = validationResult(req)
  if (!result.isEmpty()) {
    return next(new ApiError(422, 'Validation failed', result.array()))
  }
  return next()
}

export const authValidation = {
  register: [
    body('name').trim().isLength({ min: 2, max: 80 }),
    body('email').isEmail().normalizeEmail(),
    body('password').isStrongPassword({ minLength: 8 }),
    handleValidation
  ],
  login: [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    handleValidation
  ],
  forgotPassword: [body('email').isEmail().normalizeEmail(), handleValidation],
  resetPassword: [
    body('token').isLength({ min: 20 }),
    body('password').isStrongPassword({ minLength: 8 }),
    handleValidation
  ],
  verifyOtp: [
    body('email').isEmail().normalizeEmail(),
    body('otp').isLength({ min: 6, max: 6 }).isNumeric(),
    handleValidation
  ]
}

export const idParamValidation = [param('id').isMongoId(), handleValidation]
export const bookIdParamValidation = [param('bookId').isMongoId(), handleValidation]
export const pagingValidation = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  handleValidation
]
