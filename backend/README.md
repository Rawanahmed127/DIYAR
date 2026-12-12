# Diyar Backend — Node.js + Express + MySQL

## 1) تجهيز الداتابيز في MySQL Workbench
1. افتحي Workbench واتصلي بالـ Local instance.
2. `File → Open SQL Script…` واختاري `database/schema.sql`.
3. اضغطي ⚡ **Execute** — هيعمل قاعدة `diyar` و13 جدول.
4. من الـ Navigator اضغطي 🔄 Refresh وهتلاقي `diyar` → Tables.

## 2) تشغيل السيرفر
```bash
cd backend
npm install
cp .env.example .env      # وعدّلي DB_PASSWORD و JWT_SECRET
npm run seed              # بيعمل حساب الأدمن بس (من ADMIN_* في .env)
npm run dev               # http://localhost:5000/api/health
```
الـ seed بيعمل حساب أدمن واحد بس، من غير أي بيانات تجريبية. للبدء من الصفر في أي وقت:
```bash
npm run reset -- --yes    # بيمسح كل الجداول + صور uploads/ ويرجّع الأدمن بس
```

> أكواد التحقق (تأكيد الإيميل / نسيت الباسورد) بتتطبع في الـ Terminal طالما SMTP مش مضبوط.

## 3) ربط الفرونت
العميل في `frontend/src/services/api.js`، والـ proxy متظبط في `frontend/vite.config.js`.

## 4) خريطة الـ API
| الفرونت | Endpoint |
|---|---|
| Register / Owner register | `POST /api/auth/register` · `POST /api/auth/register-owner` |
| Verify email / reset code | `POST /api/auth/verify-code` `{email,code,purpose}` → `{ok}` أو `{ok:false,reason:'invalid'|'expired'}` |
| Resend code | `POST /api/auth/resend-code` |
| Login / Logout / Me | `POST /api/auth/login` · `POST /api/auth/logout` · `GET /api/auth/me` |
| Forgot / Reset | `POST /api/auth/forgot-password` · `POST /api/auth/reset-password` `{email,code,password}` |
| Profile / Security | `GET /api/account` · `PUT /api/account/profile` · `PUT /api/account/password` · `GET/DELETE /api/account/sessions[/:id]` |
| Properties (بحث) | `GET /api/properties?deal=sale&type=villa&city=&min=&max=&beds=&q=&sort=&page=` |
| Property details | `GET /api/properties/:id` |
| Favorites | `GET /api/favorites` · `PUT /api/favorites/:id/toggle` |
| Owner dashboard | `GET/POST /api/owner/properties` · `PUT/DELETE /api/owner/properties/:id` · `POST /api/owner/properties/:id/request {type: delete|deactivate|activate}` |
| Viewings (مشتري) | `GET /api/viewings` · `POST /api/viewings` · `PATCH /api/viewings/:id/cancel` · `GET /api/viewings/slots` |
| Viewings (بائع) | `GET /api/owner/viewings` · `PATCH /api/owner/viewings/:id {status}` |
| Inquiries | `POST /api/inquiries/properties/:id` · `GET /api/inquiries` · `POST /api/inquiries/:id/reply` · `PATCH /api/inquiries/:id/read` |
| Notifications | `GET /api/notifications` · `PATCH /api/notifications/read-all` · `PATCH/DELETE /api/notifications/:id` |
| Saved searches | `GET/POST /api/saved-searches` · `PATCH /:id/alerts` · `DELETE /:id` |
| Contact / Report / Agents | `POST /api/contact` · `POST /api/reports` · `GET /api/agents` |
| Admin | `GET /api/admin/stats` · `/reviews` · `POST /reviews/:id/approve` · `POST /reviews/:id/reject {reason,note}` · `/users` · `PATCH /users/:id/status` · `DELETE /users/:id` · `/reports` · `PATCH /reports/:id` |

## 5) قواعد الشغل (زي الفرونت بالظبط)
- البائع الجديد حالته `pending` ويدخل كـ **مشتري** لحد ما الأدمن يفعّله.
- إعلان جديد/تعديل/حذف/إيقاف/تفعيل = **طلب معلّق** لحد موافقة الأدمن (`request_type`).
- الأدمن لما يوقف مستخدم، كل جلساته بتتقفل فورًا.
- الصور بتتبعت base64 (زي ما الفرونت بيعمل) وبتتحفظ في `uploads/` — الحد 10MB للصورة و12 صورة للإعلان.
- الباسورد bcrypt، والـ JWT مرتبط بجلسة في الداتابيز (تقدري تنهي أي جهاز).
