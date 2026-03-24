import mongoose from 'mongoose'

const siteSettingsSchema = new mongoose.Schema({
  whatsappNumber: { type: String, default: '+911234567890' },
  whatsappMessage: { type: String, default: 'Hello BookStore, I need help' },
  operationalCost: { type: Number, default: 0 }
}, { timestamps: true })

export default mongoose.model('SiteSettings', siteSettingsSchema)
