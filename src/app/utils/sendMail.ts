import nodemailer from 'nodemailer';
import config from '../config';

const transporter = nodemailer.createTransport({
  host: config.smtp_host,
  port: Number(config.smtp_port) || 587,
  secure: Number(config.smtp_port) === 465,
  auth: {
    user: config.smtp_user,
    pass: config.smtp_pass,
  },
});

/**
 * Generate professional HTML email for reset password
 * @param name User's name or email
 * @param resetLink Password reset URL
 */
const generateResetEmail = (name: string, resetLink: string) => {
  return `
  <div style="font-family: Arial, sans-serif; line-height:1.6; color:#333;">
    <h2 style="color:#1D4ED8;">Reset Your Password</h2>
    <p>Hello ${name},</p>
    <p>You requested to reset your password. Click the button below to proceed. This link is valid for 10 minutes only.</p>
    <p style="text-align:center; margin:30px 0;">
      <a href="${resetLink}" style="
        background-color:#1D4ED8;
        color:#ffffff;
        padding:12px 24px;
        text-decoration:none;
        border-radius:6px;
        display:inline-block;
        font-weight:bold;
      ">Reset Password</a>
    </p>
    <p>If you did not request a password reset, please ignore this email.</p>
    <p>Thanks,<br />Export corner</p>
  </div>
  `;
};

/**
 * Send email
 * @param to Recipient email
 * @param name User's name (or email)
 * @param resetLink Reset password link
 * @param subject Optional subject
 */
export const sendMail = async (
  to: string,
  name: string,
  resetLink: string,
  subject = 'Reset your password',
) => {
  try {
    const html = generateResetEmail(name, resetLink);

    await transporter.sendMail({
      from: config.smtp_form || 'no-reply@yourdomain.com',
      to,
      subject,
      text: `Hello ${name}, reset your password using this link: ${resetLink}`,
      html,
    });

    // console.log(`Email sent successfully to ${to}`);
  } catch {
    // console.error('Error sending email:', err);
    // throw new Error('Failed to send email. Please check SMTP configuration.');
  }
};
