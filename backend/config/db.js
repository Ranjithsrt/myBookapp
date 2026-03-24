import mongoose from 'mongoose'

export const connectDB = async () => {
  mongoose.set('strictQuery', true)
  mongoose.set('sanitizeFilter', true)
  mongoose.set('strict', true)

  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is missing in environment variables')

  const conn = await mongoose.connect(uri, {
    autoIndex: process.env.NODE_ENV !== 'production'
  })

  // eslint-disable-next-line no-console
  console.log(`MongoDB connected: ${conn.connection.host}`)
}
