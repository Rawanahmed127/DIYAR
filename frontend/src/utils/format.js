// دوال تنسيق مشتركة للواجهة (مفيش بيانات هنا)

export const statusLabels = {
  pending: { label: 'قيد المراجعة', className: 'badge-pending' },
  confirmed: { label: 'مؤكدة', className: 'badge-confirmed' },
  cancelled: { label: 'ملغاة', className: 'badge-cancelled' },
  done: { label: 'تمت', className: 'badge-done' },
};

// "2026-12-20" → "السبت 20 ديسمبر"
export const formatDate = (iso) =>
  new Date(String(iso).slice(0, 10) + 'T00:00:00').toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });

// timestamp من الداتابيز ("2026-12-12 12:04:00") → "منذ 10 دقائق"
export const timeAgo = (ts) => {
  if (!ts) return '';
  const d = new Date(String(ts).replace(' ', 'T'));
  if (isNaN(d)) return String(ts);
  const mins = Math.max(0, Math.round((Date.now() - d.getTime()) / 60000));
  if (mins < 1) return 'الآن';
  if (mins < 60) return `منذ ${mins.toLocaleString('ar-EG')} دقيقة`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `منذ ${hrs.toLocaleString('ar-EG')} ساعة`;
  const days = Math.round(hrs / 24);
  if (days === 1) return 'أمس';
  if (days < 30) return `منذ ${days.toLocaleString('ar-EG')} يوم`;
  return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
};
