import nodemailer from "nodemailer";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { readFileSync } from "fs";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const transporter = nodemailer.createTransport({
  service: process.env.SMTP_SERVICE,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const getEmailTemplate = (templateName) => {
  try {
    const templatePath = join(
      __dirname,
      `../views/emails/${templateName}.html`,
    );
    return readFileSync(templatePath, "utf-8");
  } catch (error) {
    console.error(`Email template not found: ${templateName}`);
    return "";
  }
};

export const sendEmail = async (to, subject, html) => {
  try {
    const mailOptions = {
      from: process.env.SMTP_FROM,
      to,
      subject,
      html,
      replyTo: process.env.SMTP_FROM,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent: ${info.response}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error(`Error sending email: ${error.message}`);
    return { success: false, error: error.message };
  }
};

export const sendWelcomeEmail = async (email, name) => {
  const template = getEmailTemplate("welcomeEmail");
  const html = template
    .replace("{{userName}}", name)
    .replace("{{appName}}", "MyBook Store");

  return sendEmail(email, "Welcome to MyBook Store", html);
};

export const sendOTPEmail = async (email, otp, name) => {
  const template = getEmailTemplate("otpEmail");
  const html = template
    .replace("{{otp}}", otp)
    .replace("{{userName}}", name)
    .replace("{{expiryTime}}", "10 minutes");

  return sendEmail(email, "Your OTP for MyBook Store", html);
};

export const sendPasswordResetEmail = async (email, resetLink, name) => {
  const template = getEmailTemplate("resetEmail");
  const html = template
    .replace("{{resetLink}}", resetLink)
    .replace("{{userName}}", name)
    .replace("{{expiryTime}}", "1 hour");

  return sendEmail(email, "Reset Your Password - MyBook Store", html);
};

export const sendOrderConfirmationEmail = async (email, orderDetails) => {
  const template = getEmailTemplate("orderEmail");
  const html = template
    .replace("{{orderNumber}}", orderDetails.orderNumber)
    .replace("{{userName}}", orderDetails.userName)
    .replace("{{totalAmount}}", orderDetails.totalAmount)
    .replace("{{orderDate}}", orderDetails.orderDate)
    .replace("{{deliveryDate}}", orderDetails.deliveryDate);

  return sendEmail(email, `Order Confirmation - MyBook Store`, html);
};

export const verifyConnection = async () => {
  try {
    await transporter.verify();
    console.log("SMTP connection verified successfully");
    return true;
  } catch (error) {
    console.error("SMTP connection failed:", error.message);
    return false;
  }
};
