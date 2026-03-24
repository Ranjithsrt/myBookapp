import nodemailer from 'nodemailer'
import fs from 'fs/promises'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT || 587),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
})

const loadTemplate = async (fileName, replacements = {}) => {
  const fullPath = path.join(__dirname, '../views/emails', fileName)
  let html = await fs.readFile(fullPath, 'utf8')

  Object.entries(replacements).forEach(([key, value]) => {
    html = html.replace(new RegExp(`{{${key}}}`, 'g'), String(value ?? ''))
  })

  return html
}

export const sendEmail = async ({ to, subject, template, replacements }) => {
  const html = await loadTemplate(template, replacements)
  await transporter.sendMail({
    from: `BookStore <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html
  })
}
