import { verifyJwt } from '../utils/generateToken.js'
import { ApiError } from '../utils/ApiError.js'
import User from '../models/User.js'

export const verifyToken = async (req, res, next) => {
  try {
    const bearer = req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.split(' ')[1] : ''
    const token = req.cookies.token || bearer

    if (!token) throw new ApiError(401, 'Unauthorized')

    const decoded = verifyJwt(token)
    const user = await User.findById(decoded.userId).select('_id email role isBanned')
    if (!user || user.isBanned) throw new ApiError(401, 'Unauthorized')

    req.user = { userId: String(user._id), role: user.role, email: user.email }
    next()
  } catch (error) {
    next(new ApiError(401, 'Invalid or expired token'))
  }
}
