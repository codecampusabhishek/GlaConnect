import nodemailer from 'nodemailer';

export function isSmtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      !process.env.SMTP_USER.includes('your-email@')
  );
}

export async function sendCampusOtpEmail({ toEmail, fullName, otp }) {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = String(process.env.SMTP_SECURE || 'false') === 'true';

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const from =
    process.env.SMTP_FROM || `"GlaConnect Campus" <${process.env.SMTP_USER}>`;

  await transporter.sendMail({
    from,
    to: toEmail,
    subject: `${otp} is your GlaConnect @gla.ac.in verification code`,
    text: `Hi ${fullName},\n\nYour GlaConnect campus verification code is: ${otp}\n\nThis code expires in 5 minutes. Never share it with anyone.\n\n- GlaConnect (GLA University Campus Network)`,
    html: `
      <div style="font-family: Inter, Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
        <h2 style="margin: 0 0 8px; color: #111827;">GlaConnect Campus Verification</h2>
        <p style="color: #4b5563; font-size: 14px; line-height: 1.5;">
          Hi <strong>${fullName}</strong>, use the code below to verify your active <code>@gla.ac.in</code> email and create your GlaConnect account:
        </p>
        <div style="margin: 20px 0; padding: 16px; background: #f3f4f6; border-radius: 10px; text-align: center; font-size: 30px; font-weight: 800; letter-spacing: 6px; color: #0095f6;">
          ${otp}
        </div>
        <p style="color: #6b7280; font-size: 12px;">
          This code expires in 5 minutes. If you didn't request a GlaConnect account, you can safely ignore this email.
        </p>
      </div>
    `,
  });
}
