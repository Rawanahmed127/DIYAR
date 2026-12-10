// TODO: استبدلي البيانات دي بالـ API (بيانات المستخدم والجلسات).
export const mockUser = {
  firstName: "مريم",
  lastName: "أحمد",
  email: "mariam@example.com",
  emailVerified: true,
  phone: "0100 000 0000",
  city: "القاهرة الجديدة",
  language: "العربية",
  accountType: "مشتري / مستأجر",
  memberSince: "يناير 2026",
  stats: { favorites: 3, viewings: 2, savedSearches: 2 },
};

export const mockSessions = [
  { id: 1, device: "Windows على Chrome", meta: "القاهرة، مصر · نشط الآن", current: true },
  { id: 2, device: "iPhone على Safari", meta: "الجيزة، مصر · آخر نشاط أمس، 08:15 م", current: false },
];

export const cities = ["القاهرة الجديدة", "القاهرة", "الجيزة", "الشيخ زايد", "الإسكندرية", "أخرى"];
export const languages = ["العربية", "English"];
export const accountTypes = ["مشتري / مستأجر", "مالك عقار", "وكيل عقارات"];