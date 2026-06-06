import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.qq.com",
  port: Number(process.env.SMTP_PORT) || 465,
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendVerificationCode(email: string, code: string) {
  const mailOptions = {
    from: `"SpeakEasy" <${process.env.SMTP_USER}>`,
    to: email,
    subject: "SpeakEasy 登录验证码",
    html: `
      <div style="font-family: sans-serif; max-width: 400px; margin: 0 auto; padding: 20px;">
        <h2 style="color: #333;">SpeakEasy 登录验证码</h2>
        <p>您的验证码是：</p>
        <div style="font-size: 32px; font-weight: bold; color: #007bff; letter-spacing: 8px; padding: 20px; background: #f5f5f5; text-align: center; border-radius: 8px;">
          ${code}
        </div>
        <p style="color: #666; margin-top: 20px;">验证码 5 分钟内有效，请勿泄露给他人。</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
}

export function generateCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}
