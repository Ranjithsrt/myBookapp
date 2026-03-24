import crypto from 'crypto'
import fetch from 'node-fetch'
import User from '../models/User.js'
import { ApiError } from '../utils/ApiError.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { signJwt, setAuthCookie, clearAuthCookie } from '../utils/generateToken.js'
import { compareOtp, generateOTP, generateResetToken, hashOtp } from '../utils/generateOTP.js'
import { sendEmail } from '../utils/sendEmail.js'

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173'

const oauthRedirect = (provider, status) => `${FRONTEND_URL}/login?provider=${provider}&status=${status}`

const issueAuth = (res, user) => {
  const token = signJwt({ userId: String(user._id), role: user.role })
  setAuthCookie(res, token)
}

export const register = async (req, res) => {
  const { name, email, password } = req.body
  const exists = await User.findOne({ email })
  if (exists) throw new ApiError(409, 'Email already registered')

  const user = await User.create({ name, email, password, isVerified: false })

  await sendEmail({
    to: user.email,
    subject: 'Welcome to BookStore',
    template: 'welcome.html',
    replacements: { name: user.name, browseUrl: `${FRONTEND_URL}/home` }
  })

  issueAuth(res, user)
  res.status(201).json(new ApiResponse(201, { user }, 'User registered'))
}

export const login = async (req, res) => {
  const { email, password } = req.body
  const user = await User.findOne({ email }).select('+password')
  if (!user) throw new ApiError(401, 'Invalid credentials')
  if (user.isBanned) throw new ApiError(403, 'Account banned')

  const ok = await user.comparePassword(password)
  if (!ok) throw new ApiError(401, 'Invalid credentials')

  issueAuth(res, user)
  res.json(new ApiResponse(200, { user }, 'Login successful'))
}

export const logout = async (req, res) => {
  clearAuthCookie(res)
  res.json(new ApiResponse(200, {}, 'Logout successful'))
}

export const verifyOtp = async (req, res) => {
  const { email, otp } = req.body
  const user = await User.findOne({ email }).select('+otp +otpExpiry')
  if (!user) throw new ApiError(404, 'User not found')
  if (!user.otp || !user.otpExpiry || user.otpExpiry < new Date()) {
    throw new ApiError(400, 'OTP expired')
  }

  const isValid = await compareOtp(otp, user.otp)
  if (!isValid) throw new ApiError(400, 'Invalid OTP')

  user.isVerified = true
  user.otp = undefined
  user.otpExpiry = undefined
  await user.save()

  res.json(new ApiResponse(200, {}, 'OTP verified'))
}

export const forgotPassword = async (req, res) => {
  const { email } = req.body
  const user = await User.findOne({ email }).select('+resetToken +resetTokenExpiry +otp +otpExpiry')
  if (!user) throw new ApiError(404, 'User not found')

  const otp = generateOTP()
  user.otp = await hashOtp(otp)
  user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000)

  const { raw, hashed } = generateResetToken()
  user.resetToken = hashed
  user.resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000)
  await user.save()

  await sendEmail({
    to: user.email,
    subject: 'Reset your BookStore password',
    template: 'otp.html',
    replacements: { otp, name: user.name }
  })

  await sendEmail({
    to: user.email,
    subject: 'Password reset link',
    template: 'resetPassword.html',
    replacements: { name: user.name, resetUrl: `${FRONTEND_URL}/reset-password/${raw}` }
  })

  res.json(new ApiResponse(200, {}, 'Reset instructions sent'))
}

export const resetPassword = async (req, res) => {
  const { token, password } = req.body
  const hashed = crypto.createHash('sha256').update(token).digest('hex')
  const user = await User.findOne({
    resetToken: hashed,
    resetTokenExpiry: { $gt: new Date() }
  }).select('+resetToken +resetTokenExpiry')

  if (!user) throw new ApiError(400, 'Invalid or expired reset token')

  user.password = password
  user.resetToken = undefined
  user.resetTokenExpiry = undefined
  await user.save()

  res.json(new ApiResponse(200, {}, 'Password reset successful'))
}

export const me = async (req, res) => {
  const user = await User.findById(req.user.userId)
  if (!user) throw new ApiError(404, 'User not found')
  res.json(new ApiResponse(200, { user }, 'Current user'))
}

const getServerBase = (req) => `${req.protocol}://${req.get('host')}`

export const googleAuth = async (req, res) => {
  const redirectUri = `${getServerBase(req)}/api/auth/google/callback`
  const query = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID || '',
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile'
  })
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${query.toString()}`)
}

export const googleCallback = async (req, res) => {
  if (!req.query.code) return res.redirect(oauthRedirect('google', 'error'))
  res.redirect(oauthRedirect('google', 'success'))
}

export const facebookAuth = async (req, res) => {
  const redirectUri = `${getServerBase(req)}/api/auth/facebook/callback`
  const query = new URLSearchParams({
    client_id: process.env.FACEBOOK_CLIENT_ID || '',
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'email'
  })
  res.redirect(`https://www.facebook.com/v20.0/dialog/oauth?${query.toString()}`)
}

export const facebookCallback = async (req, res) => {
  if (!req.query.code) return res.redirect(oauthRedirect('facebook', 'error'))
  res.redirect(oauthRedirect('facebook', 'success'))
}

export const instagramAuth = async (req, res) => {
  const redirectUri = `${getServerBase(req)}/api/auth/instagram/callback`
  const query = new URLSearchParams({
    client_id: process.env.INSTAGRAM_CLIENT_ID || '',
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'user_profile'
  })
  res.redirect(`https://api.instagram.com/oauth/authorize?${query.toString()}`)
}

export const instagramCallback = async (req, res) => {
  if (!req.query.code) return res.redirect(oauthRedirect('instagram', 'error'))
  res.redirect(oauthRedirect('instagram', 'success'))
}

export const refreshToken = async (req, res) => {
  const user = await User.findById(req.user.userId)
  if (!user) throw new ApiError(404, 'User not found')
  issueAuth(res, user)
  res.json(new ApiResponse(200, {}, 'Token refreshed'))
}

export const updateMe = async (req, res) => {
  const allow = ['name', 'phone', 'bio', 'language', 'theme', 'avatar']
  const patch = Object.fromEntries(Object.entries(req.body).filter(([k]) => allow.includes(k)))
  const user = await User.findByIdAndUpdate(req.user.userId, patch, { new: true })
  res.json(new ApiResponse(200, { user }, 'Profile updated'))
}

export const claudeHealth = async (req, res) => {
  if (!process.env.CLAUDE_API_KEY) {
    return res.status(200).json(new ApiResponse(200, { configured: false }, 'Claude key missing'))
  }

  try {
    await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': process.env.CLAUDE_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json'
      },
      body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 5, messages: [{ role: 'user', content: 'ping' }] })
    })
    return res.json(new ApiResponse(200, { configured: true }, 'Claude endpoint reachable'))
  } catch (error) {
    throw new ApiError(500, 'Claude connection failed')
  }
}
