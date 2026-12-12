// الفرونت بيبعت أحيانًا عربي (فورم البائع) وأحيانًا keys (البحث) — بنقبل الاتنين
const DEAL = { sale: 'sale', rent: 'rent', 'للبيع': 'sale', 'للإيجار': 'rent', 'للايجار': 'rent' };
const TYPE = {
  villa: 'villa', apartment: 'apartment', duplex: 'duplex', townhouse: 'townhouse', studio: 'studio',
  'فيلا': 'villa', 'شقة': 'apartment', 'دوبلكس': 'duplex', 'تاون هاوس': 'townhouse', 'ستوديو': 'studio', 'منزل': 'townhouse',
};
export const DEAL_LABEL = { sale: 'للبيع', rent: 'للإيجار' };
export const TYPE_LABEL = { villa: 'فيلا', apartment: 'شقة', duplex: 'دوبلكس', townhouse: 'تاون هاوس', studio: 'ستوديو' };
export const normDeal = (v) => DEAL[v] || null;
export const normType = (v) => TYPE[v] || null;

const parseJson = (v, d) => {
  if (v == null) return d;
  if (typeof v !== 'string') return v;
  try { return JSON.parse(v); } catch { return d; }
};

export const publicProperty = (r, images = []) => ({
  id: r.id,
  ref: `DAR-${r.id}`,
  title: r.title,
  deal: r.deal, dealLabel: DEAL_LABEL[r.deal],
  type: r.type, typeLabel: TYPE_LABEL[r.type],
  city: r.city, district: r.district,
  price: r.price, beds: r.beds, baths: r.baths, area: r.area,
  condition: r.condition, furnished: r.furnished, payment: r.payment, flex: r.flex,
  description: r.description,
  amenities: parseJson(r.amenities, []),
  featured: !!r.featured,
  views: r.views,
  image: images[0] || null,
  images,
  owner: r.owner_name ? { id: r.owner_id, name: r.owner_name } : undefined,
  createdAt: r.created_at,
});

export const ownerProperty = (r, images = []) => ({
  ...publicProperty(r, images),
  status: r.status,
  request: r.request_type,
  rejectReason: r.reject_reason,
  rejectNote: r.reject_note,
  decision: r.decision_note,
  inquiries: r.inquiries_count ?? 0,
});

export const userDto = (u) => ({
  id: u.id,
  firstName: u.first_name,
  lastName: u.last_name,
  name: `${u.first_name} ${u.last_name}`.trim(),
  email: u.email,
  phone: u.phone,
  city: u.city,
  language: u.language,
  role: u.role,
  status: u.status,
  emailVerified: !!u.email_verified,
  joined: u.created_at,
});
