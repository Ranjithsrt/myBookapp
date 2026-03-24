import Contact from '../models/Contact.js'
import Feedback from '../models/Feedback.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { sendEmail } from '../utils/sendEmail.js'

export const submitContact = async (req, res) => {
  const contact = await Contact.create(req.body)

  await sendEmail({
    to: process.env.EMAIL_USER,
    subject: `Contact: ${contact.subject}`,
    template: 'welcome.html',
    replacements: {
      name: 'Admin',
      browseUrl: `${process.env.FRONTEND_URL}/admin`
    }
  })

  res.status(201).json(new ApiResponse(201, { contact }, 'Contact request submitted'))
}

export const submitFeedback = async (req, res) => {
  const feedback = await Feedback.create({ ...req.body, user: req.user?.userId })
  res.status(201).json(new ApiResponse(201, { feedback }, 'Feedback submitted'))
}
