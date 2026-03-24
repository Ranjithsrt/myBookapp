import jwt from 'jsonwebtoken'

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000
}

export const signJwt = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: process.env.JWT_EXPIRY || '7d'
  })
}

export const setAuthCookie = (res, token) => {
  res.cookie('token', token, cookieOptions)
}

export const clearAuthCookie = (res) => {
  res.clearCookie('token', { ...cookieOptions, maxAge: 0 })
}

export const verifyJwt = (token) => jwt.verify(token, process.env.JWT_SECRET)
