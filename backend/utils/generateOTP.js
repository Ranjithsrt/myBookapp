import crypto from 'crypto'
import bcrypt from 'bcryptjs'

export const generateOTP = () => String(Math.floor(100000 + Math.random() * 900000))

export const hashOtp = async (otp) => bcrypt.hash(otp, 12)

export const compareOtp = async (otp, hash) => bcrypt.compare(otp, hash)

export const generateResetToken = () => {
  const raw = crypto.randomBytes(32).toString('hex')
  const hashed = crypto.createHash('sha256').update(raw).digest('hex')
  return { raw, hashed }
}
