import nodemailer from 'nodemailer';
import 'dotenv/config';

const { SMTP_HOST, SMTP_USER, SMTP_PASS } = process.env;
const port = Number(process.env.SMTP_PORT || 587);

export const mailEnabled = Boolean(SMTP_HOST && SMTP_USER && SMTP_PASS);

const transporter = mailEnabled
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465, // 465 = SSL مباشر، 587 = STARTTLS
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    })
  : null;

// بيتنادى عند تشغيل السيرفر عشان نعرف من أول لحظة لو الإيميل شغال ولا لأ
export async function checkMail() {
  if (!mailEnabled) {
    console.warn('📧 الإيميل مش متظبط (SMTP_HOST / SMTP_USER / SMTP_PASS في .env) — أكواد التحقق هتتطبع هنا في الـ Terminal بس ومش هتتبعت لأي إيميل.');
    return false;
  }
  try {
    await transporter.verify();
    console.log(`📧 الإيميل شغال → ${SMTP_HOST}:${port} (${SMTP_USER})`);
    return true;
  } catch (e) {
    console.error(`📧 فشل الاتصال بسيرفر الإيميل: ${e.message}\n   راجعي SMTP_HOST / SMTP_PORT / SMTP_USER / SMTP_PASS (في جيميل لازم App Password مش الباسورد العادي).`);
    return false;
  }
}

const SUBJECTS = { verify_email: 'كود تأكيد البريد - ديار', reset_password: 'كود استرجاع كلمة المرور - ديار', login: 'كود تسجيل الدخول - ديار' };

export async function sendCode(email, code, purpose) {
  const subject = SUBJECTS[purpose] || SUBJECTS.verify_email;
  const devPrint = (why) => console.log(`\n📧  [DEV${why ? ' - ' + why : ''}] ${subject}\n    to: ${email}\n    code: ${code}\n`);
  if (!transporter) return devPrint();
  try {
    await transporter.sendMail({
      from: process.env.MAIL_FROM || SMTP_USER, to: email, subject,
      text: `الكود الخاص بك: ${code} (صالح لمدة 10 دقايق)`,
      html: `<div dir="rtl" style="font-family:Tahoma"><h2>ديار</h2><p>الكود الخاص بك:</p><h1 style="letter-spacing:6px">${code}</h1><p>صالح لمدة 10 دقايق.</p></div>`,
    });
    console.log(`📧 اتبعت كود ${purpose} إلى ${email}`);
  } catch (e) {
    // منفشّلش التسجيل بسبب الإيميل: نطبع الخطأ والكود في الـ Terminal ويقدر المستخدم يطلب "إعادة إرسال"
    console.error(`❌ فشل إرسال الإيميل إلى ${email}: ${e.message}`);
    devPrint('الإرسال فشل');
  }
}
