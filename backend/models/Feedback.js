import mongoose from 'mongoose'

const feedbackSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  experience: { type: Number, min: 1, max: 5, required: true },
  loved: [{ type: String }],
  improve: { type: String, default: '' },
  recommend: { type: Boolean, required: true }
}, { timestamps: true })

export default mongoose.model('Feedback', feedbackSchema)
