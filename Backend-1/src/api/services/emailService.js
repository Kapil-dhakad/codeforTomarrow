import nodemailer from "nodemailer";
import config from "../../config/config.js";

export const sendPasswordResetEmail = async (toEmail, resetUrl) => {
  const transporter = nodemailer.createTransport({
    host: config.emailHost,
    port: Number(config.emailPort) || 587,
    secure: config.env === "production", 
    auth: {
      user: config.emailUser,
      pass: config.emailPass,
    },
  });

  const mailOptions = {
    from: `Your App Name <${config.emailUser}>`,
    to: toEmail,
    subject: "Password Reset Request (Valid for 5 Minutes)",
    html: `
            <div style="font-family: sans-serif; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
                <h2 style="color: #333;">Password Reset</h2>
                <p>We received a request to reset the password for your account.</p>
                <p>Click the link below to set a new password:</p>
                <a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; margin-top: 15px; background-color: #4f46e5; color: white; text-decoration: none; border-radius: 6px;">
                    Reset Your Password
                </a>
                <p style="margin-top: 20px; font-size: 0.9em; color: #777;">
                    This link is only valid for <strong>${config.resetTokenExpiresInMinutes} minutes</strong>. 
                    If you did not request a password reset, please ignore this email.
                </p>
                <p style="margin-top: 30px; font-size: 0.8em; color: #aaa;">Team Backend-1</p>
            </div>
        `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`Password reset link sent successfully to ${toEmail}. Message ID: ${info.messageId}`);
  } catch (error) {
    console.error("Error sending password reset email:", error);
    throw new Error("Failed to send email.");
  }
};
