// ثوابت ودوال عرض الإعلانات (من غير أي بيانات — كله بييجي من الـ API)
export const money = (n) => `${Number(n || 0).toLocaleString('en-US')} ج.م`;
export const shortDate = (d) => (d ? new Date(String(d).replace(' ', 'T')).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }) : '');
export const STATUS = { active: 'نشط', pending: 'قيد المراجعة', inactive: 'غير نشط', rejected: 'مرفوض', draft: 'مسودة' };
export const REQUESTS = { new: 'إعلان جديد', edit: 'تعديل إعلان', delete: 'طلب حذف', deactivate: 'طلب إيقاف', activate: 'طلب تفعيل' };
export const needsReview = (x) => x.status === 'pending' || !!x.request;
export const kindOf = (x) => x.request || 'new';

// عشان عدّادات الأدمن تتحدّث بعد أي إجراء
export const ADMIN_CHANGED = 'diyar:admin-changed';
export const adminChanged = () => window.dispatchEvent(new Event(ADMIN_CHANGED));
