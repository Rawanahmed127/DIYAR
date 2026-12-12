# DIYAR

```
DIYAR/
├── frontend/   React + Vite   (npm run dev → http://localhost:5173)
└── backend/    Express + MySQL (npm run dev → http://localhost:5000)
```

## تشغيل المشروع
1. MySQL Workbench: افتحي `backend/database/schema.sql` ونفّذيه ⚡
2. Backend: `cd backend && npm install && cp .env.example .env` (عدّلي DB_PASSWORD و JWT_SECRET و ADMIN_EMAIL/ADMIN_PASSWORD) ثم `npm run seed && npm run dev`
3. Frontend: `cd frontend && npm install && npm run dev`

القاعدة بتبدأ فاضية وفيها حساب الأدمن بس (الإيميل والباسورد من `.env`). كل الباقي (بائعين، مشترين، عقارات) بيتعمل من الموقع نفسه.
لمسح كل البيانات والبدء من الصفر في أي وقت: `cd backend && npm run reset -- --yes`
أكواد التحقق بتظهر في Terminal الباك إند لو SMTP مش مضبوط.

## حالة الربط
- [x] المرحلة 1: الهيكل + API client + تسجيل الدخول/التسجيل/التحقق/استعادة الباسورد
- [x] المرحلة 2: العقارات العامة والمفضلة والوكلاء
- [x] المرحلة 3: لوحة البائع والأدمن
- [x] المرحلة 4: المعاينات والاستفسارات والتنبيهات والحساب والبحث المحفوظ + صفحة تواصل معنا
- [x] المرحلة 5: تنظيف نهائي (فولدرات `pages/dashboard` · `pages/activity` · `pages/support`، نقل صور base64 لـ `assets`، حذف الملفات المكررة والمكتبة غير المستخدمة)

## ملاحظات النشر
- الفرونت: في GitHub Actions ضيفي Variable اسمها `VITE_API_URL` برابط الباك إند. لو الموقع على `username.github.io/repo` لازم تضبطي `base` في `vite.config.js`.
- الباك: لازم يتنشر على استضافة Node (مش GitHub Pages) وتضبطي `CLIENT_URL` على رابط الفرونت.
