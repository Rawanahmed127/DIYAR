// بيانات تجريبية لحد ما يبقى فيه API
export const property = { id: 1, title: 'فيلا مستقلة بحديقة', location: 'الشيخ زايد، الجيزة', price: '8,500,000 ج.م' };
export const timeSlots = ['10:00 ص', '12:00 م', '2:00 م', '4:00 م', '6:00 م'];

export const initialState = {
  appointments: [
    { id: 1, title: 'شقة 3 غرف', location: 'الحي المتميز، 6 أكتوبر', date: '2026-12-20', time: '12:00 م', status: 'مؤكدة' },
    { id: 2, title: 'دوبلكس بروف', location: 'التجمع الخامس، القاهرة', date: '2026-12-23', time: '4:00 م', status: 'في انتظار التأكيد' },
  ],
  searches: [
    { id: 1, name: 'شقق للبيع في 6 أكتوبر', details: '3 غرف · حتى 3,000,000 ج.م', alerts: true },
    { id: 2, name: 'محلات للإيجار في الشيخ زايد', details: 'تجاري · حتى 40,000 ج.م شهريًا', alerts: false },
  ],
  notifications: [
    { id: 1, title: 'تم تأكيد المعاينة', body: 'معاينة شقة 3 غرف يوم 20 ديسمبر.', read: false, to: '/appointments' },
    { id: 2, title: 'رد جديد على استفسارك', body: 'المالك رد على سؤالك عن السعر.', read: false, to: '/inbox' },
    { id: 3, title: 'عقارات جديدة', body: 'فيه 4 عقارات تطابق بحثك المحفوظ.', read: true, to: '/account/saved-searches' },
  ],
  messages: [
    { id: 1, from: 'أحمد سمير', subject: 'استفسار عن فيلا الشيخ زايد', text: 'السلام عليكم، هل السعر قابل للتفاوض؟', reply: '' },
    { id: 2, from: 'منى عادل', subject: 'موعد التسليم', text: 'الشقة جاهزة للاستلام فورًا؟', reply: '' },
  ],
};
