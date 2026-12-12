// بيجرّب الإرسال الحقيقي:  npm run test-mail -- you@gmail.com
import { checkMail, sendCode, mailEnabled } from './utils/mail.js';
const to = process.argv[2];
if (!to) { console.error('اكتبي الإيميل:  npm run test-mail -- you@gmail.com'); process.exit(1); }
if (!(await checkMail())) process.exit(1);
await sendCode(to, '123456', 'verify_email');
console.log(mailEnabled ? '✅ لو مفيش خطأ فوق، شوفي الـ Inbox (وراجعي Spam).' : '');
