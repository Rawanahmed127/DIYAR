// بيانات تجريبية (Mock) لحد ما الـ Backend يجهز
import villaImg from '../assets/Modern-villa.png';
import { getProperty as mainProperty, formatPrice } from './properties';

const today = new Date();
const dayOffset = (n) => {
  const d = new Date(today);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

export const properties = [
  {
    id: 1,
    title: 'فيلا مستقلة بحديقة خاصة',
    location: 'الشيخ زايد، الجيزة',
    price: '12,500,000 ج.م',
    beds: 5,
    area: 420,
    image: villaImg,
    owner: 'أحمد سمير',
  },
  {
    id: 2,
    title: 'شقة 3 غرف بفيو مفتوح',
    location: 'التجمع الخامس، القاهرة',
    price: '25,000 ج.م / شهر',
    beds: 3,
    area: 180,
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=70',
    owner: 'منى خالد',
  },
  {
    id: 3,
    title: 'دوبلكس في كمباوند هادئ',
    location: '6 أكتوبر، الجيزة',
    price: '7,800,000 ج.م',
    beds: 4,
    area: 260,
    image: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=70',
    owner: 'كريم عادل',
  },
];

export const getProperty = (id) => {
  const x = mainProperty(id);
  if (!x) return properties.find((p) => p.id === Number(id)) || properties[0];
  return { id: Number(x.id), title: x.title, location: `${x.district}، ${x.city}`, price: formatPrice(x), beds: x.beds, area: x.area, image: x.image, owner: 'مالك العقار' };
};

export const timeSlots = ['10:00 ص', '11:00 ص', '12:00 م', '1:00 م', '3:00 م', '4:00 م', '5:00 م', '7:00 م'];

export const initialViewings = [
  { id: 101, propertyId: 1, date: dayOffset(2), time: '11:00 ص', type: 'in-person', status: 'confirmed', name: 'محمد علي', phone: '01012345678', notes: '' },
  { id: 102, propertyId: 2, date: dayOffset(5), time: '4:00 م', type: 'video', status: 'pending', name: 'محمد علي', phone: '01012345678', notes: 'ياريت أشوف المطبخ كويس' },
  { id: 103, propertyId: 3, date: dayOffset(-6), time: '12:00 م', type: 'in-person', status: 'done', name: 'محمد علي', phone: '01012345678', notes: '' },
  { id: 104, propertyId: 2, date: dayOffset(-2), time: '5:00 م', type: 'in-person', status: 'cancelled', name: 'محمد علي', phone: '01012345678', notes: '', cancelReason: 'تغيير في المواعيد' },
];

export const initialNotifications = [
  { id: 1, type: 'viewing', title: 'تم تأكيد موعد المعاينة', body: 'المالك أكد معاينتك لفيلا الشيخ زايد.', time: 'منذ 10 دقائق', read: false, link: '/my-viewings' },
  { id: 3, type: 'search', title: 'عقارات جديدة تطابق بحثك', body: '4 عقارات جديدة في 6 أكتوبر تطابق "دوبلكس أقل من 8 مليون".', time: 'منذ 3 ساعات', read: false, link: '/saved-searches' },
  { id: 4, type: 'viewing', title: 'تذكير بموعد معاينة', body: 'عندك معاينة بعد يومين الساعة 11:00 ص.', time: 'أمس', read: true, link: '/my-viewings' },
  { id: 5, type: 'system', title: 'تسجيل دخول من جهاز جديد', body: 'تم تسجيل الدخول لحسابك من Chrome على Windows.', time: 'منذ 3 أيام', read: true, link: '/account/security' },
];

// تنبيهات البائع: استفسارات وحالة الإعلانات (من غير معاينات)
export const initialOwnerNotifications = [
  { id: 1, type: 'message', title: 'استفسار جديد', body: 'سارة محمود أرسلت استفسارًا عن فيلا بالم هيلز.', time: 'منذ 10 دقائق', read: false, link: '/inbox' },
  { id: 2, type: 'system', title: 'إعلانك قيد المراجعة', body: 'فريق الإدارة بيراجع إعلانك وهيتم نشره بعد الموافقة.', time: 'منذ ساعتين', read: false, link: '/owner' },
  { id: 3, type: 'message', title: 'استفسار جديد', body: 'يوسف حسن سأل عن رسوم الصيانة السنوية.', time: 'أمس', read: true, link: '/inbox' },
  { id: 4, type: 'system', title: 'تسجيل دخول من جهاز جديد', body: 'تم تسجيل الدخول لحسابك من Chrome على Windows.', time: 'منذ 3 أيام', read: true, link: '/account/security' },
];

export const initialSavedSearches = [
  { id: 1, title: 'دوبلكس في أكتوبر', filters: { purpose: 'للبيع', category: 'سكني', location: '6 أكتوبر', rooms: '4+', price: 'حتى 8 مليون' }, newCount: 4, alerts: true, createdAt: 'منذ أسبوع' },
  { id: 2, title: 'شقة إيجار بالتجمع', filters: { purpose: 'للايجار', category: 'سكني', location: 'التجمع الخامس', rooms: '3', price: 'حتى 30 ألف' }, newCount: 0, alerts: true, createdAt: 'منذ أسبوعين' },
  { id: 3, title: 'محل تجاري في زايد', filters: { purpose: 'للبيع', category: 'تجاري', location: 'الشيخ زايد', price: 'حتى 5 مليون' }, newCount: 1, alerts: false, createdAt: 'منذ شهر' },
];

export const initialInquiries = [
  {
    id: 1,
    propertyId: 1,
    from: 'سارة محمود',
    email: 'sara@example.com',
    read: false,
    time: '10:24 ص',
    messages: [
      { id: 1, sender: 'them', text: 'السلام عليكم، هل السعر قابل للتفاوض؟ وهل الفيلا متشطبة بالكامل؟', time: '10:24 ص' },
    ],
  },
  {
    id: 2,
    propertyId: 3,
    from: 'يوسف حسن',
    email: 'youssef@example.com',
    read: false,
    time: 'أمس',
    messages: [
      { id: 1, sender: 'them', text: 'ممكن أعرف رسوم الصيانة السنوية للكمباوند؟', time: 'أمس' },
    ],
  },
  {
    id: 3,
    propertyId: 2,
    from: 'ندى إبراهيم',
    email: 'nada@example.com',
    read: true,
    time: 'الإثنين',
    messages: [
      { id: 1, sender: 'them', text: 'هل الشقة مناسبة لعائلة فيها أطفال؟ وفي جراج؟', time: 'الإثنين' },
      { id: 2, sender: 'me', text: 'أيوه، فيه جراج خاص ومنطقة ألعاب داخل الكمباوند.', time: 'الإثنين' },
    ],
  },
];

export const statusLabels = {
  pending: { label: 'قيد المراجعة', className: 'badge-pending' },
  confirmed: { label: 'مؤكدة', className: 'badge-confirmed' },
  cancelled: { label: 'ملغاة', className: 'badge-cancelled' },
  done: { label: 'تمت', className: 'badge-done' },
};

export const formatDate = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' });
