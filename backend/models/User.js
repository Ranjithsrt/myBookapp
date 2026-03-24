import mongoose from 'mongoose'
import validator from 'validator'
import bcrypt from 'bcryptjs'

const addressSchema = new mongoose.Schema({
  name: { type: String, trim: true },
  line1: { type: String, trim: true },
  line2: { type: String, trim: true },
  city: { type: String, trim: true },
  state: { type: String, trim: true },
  pincode: { type: String, trim: true },
  country: { type: String, trim: true },
  isDefault: { type: Boolean, default: false }
}, { _id: true })

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2 },
  email: { type: String, required: true, unique: true, lowercase: true, validate: validator.isEmail },
  password: { type: String, minlength: 8, select: false },
  avatar: { type: String, default: '' },
  phone: { type: String, default: '' },
  bio: { type: String, default: '' },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  isVerified: { type: Boolean, default: false },
  otp: { type: String, select: false },
  otpExpiry: { type: Date, select: false },
  resetToken: { type: String, select: false },
  resetTokenExpiry: { type: Date, select: false },
  isBanned: { type: Boolean, default: false },
  language: { type: String, default: 'en' },
  theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
  oauthProvider: { type: String },
  oauthId: { type: String },
  addresses: [addressSchema]
}, { timestamps: true })

userSchema.pre('save', async function userPreSave(next) {
  if (!this.isModified('password') || !this.password) return next()
  this.password = await bcrypt.hash(this.password, 12)
  return next()
})

userSchema.methods.comparePassword = function comparePassword(value) {
  return bcrypt.compare(value, this.password)
}

export default mongoose.model('User', userSchema)
