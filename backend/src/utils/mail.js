import nodemailer from 'nodemailer';
import 'dotenv/config';

const transporter = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    })
  : null;

// لو مفيش SMTP: الكود بيتطبع في الـ Terminal (مناسب للتطوير)
export async function sendCode(email, code, purpose) {
  const subject = purpose === 'verify_email' ? 'كود تأكيد البريد - ديار' : 'كود استرجاع كلمة المرور - ديار';
  if (!transporter) {
    console.log(`\n📧  [DEV] ${subject}\n    to: ${email}\n    code: ${code}\n`);
    return;
  }
  await transporter.sendMail({
    from: process.env.MAIL_FROM, to: email, subject,
    html: `<div dir="rtl" style="font-family:Tahoma"><h2>ديار</h2><p>الكود الخاص بك:</p><h1 style="letter-spacing:6px">${code}</h1><p>صالح لمدة 10 دقايق.</p></div>`,
  });
}
