import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { get, post, patch, del, assetUrl } from '../services/api';
import { timeAgo } from '../utils/format';
import { useAuth } from './AuthContext';

const ActivityContext = createContext(null);

// ---------- تحويل رد الـ API لشكل الصفحات ----------
const mapViewing = (v) => ({ ...v, date: String(v.date).slice(0, 10), image: assetUrl(v.image) });
const mapNotification = (n) => ({ ...n, time: timeAgo(n.createdAt) });
const mapSearch = (s) => ({ ...s, newCount: s.newCount || 0, createdAt: timeAgo(s.created_at) });
const mapInquiry = (q) => ({
  ...q,
  image: assetUrl(q.image),
  time: timeAgo(q.time),
  messages: q.messages.map((m) => ({ ...m, time: timeAgo(m.time) })),
});

const EMPTY = { viewings: [], notifications: [], savedSearches: [], inquiries: [] };
// App.jsx بيعمل remount للـ Routes مع كل تنقل، فبنحتفظ بآخر بيانات برا الـ component عشان ما يحصلش وميض
const cache = { uid: null, data: EMPTY };

export function ActivityProvider({ children }) {
  const { user } = useAuth();
  const uid = user?.id ?? null;
  const role = user?.role;
  const [data, setData] = useState(() => (cache.uid === uid ? cache.data : EMPTY));
  const [loading, setLoading] = useState(!(cache.uid === uid && uid));
  const alive = useRef(true);

  const update = useCallback((key, fn) => {
    setData((d) => {
      const next = { ...d, [key]: typeof fn === 'function' ? fn(d[key]) : fn };
      cache.uid = uid;
      cache.data = next;
      return next;
    });
  }, [uid]);

  const loaders = useMemo(() => ({
    notifications: () => get('/notifications').then((d) => d.items.map(mapNotification)),
    viewings: () => get('/viewings').then((l) => l.map(mapViewing)),
    savedSearches: () => get('/saved-searches').then((l) => l.map(mapSearch)),
    inquiries: () => get('/inquiries').then((l) => l.map(mapInquiry)),
  }), []);

  const reload = useCallback(async (...keys) => {
    await Promise.all(keys.map(async (k) => {
      try { const v = await loaders[k](); if (alive.current) update(k, v); } catch { /* بنسيب آخر بيانات */ }
    }));
  }, [loaders, update]);

  const keysForRole = useMemo(
    () => ['notifications', ...(role === 'buyer' ? ['viewings', 'savedSearches'] : []), ...(role === 'owner' ? ['inquiries'] : [])],
    [role]
  );

  useEffect(() => {
    alive.current = true;
    if (!uid) return undefined;
    if (cache.uid !== uid) { cache.uid = uid; cache.data = EMPTY; setData(EMPTY); }
    reload(...keysForRole).finally(() => alive.current && setLoading(false));
    const t = setInterval(() => reload('notifications'), 60000); // تنبيهات جديدة كل دقيقة
    return () => { alive.current = false; clearInterval(t); };
  }, [uid, keysForRole, reload]);

  // ===== Notifications =====
  const markRead = async (id) => {
    update('notifications', (p) => p.map((n) => (n.id === id ? { ...n, read: true } : n)));
    try { await patch(`/notifications/${id}/read`); } catch { reload('notifications'); }
  };
  const markAllRead = async () => {
    update('notifications', (p) => p.map((n) => ({ ...n, read: true })));
    try { await patch('/notifications/read-all'); } catch { reload('notifications'); }
  };
  const removeNotification = async (id) => {
    update('notifications', (p) => p.filter((n) => n.id !== id));
    try { await del(`/notifications/${id}`); } catch { reload('notifications'); }
  };
  const clearNotifications = async () => {
    update('notifications', []);
    try { await del('/notifications'); } catch { reload('notifications'); }
  };

  // ===== Viewings (بتـ throw لو السيرفر رفض — الصفحة بتعرض الرسالة) =====
  const addViewing = async ({ propertyId, date, time, type, name, phone, notes }) => {
    const { id } = await post('/viewings', { propertyId, date, time, type, name, phone, notes });
    await reload('viewings', 'notifications');
    return { id, propertyId, date, time, type, name, phone, notes, status: 'pending' };
  };
  const cancelViewing = async (id, reason) => {
    await patch(`/viewings/${id}/cancel`, { reason });
    update('viewings', (p) => p.map((v) => (v.id === id ? { ...v, status: 'cancelled', cancelReason: reason } : v)));
    reload('notifications');
  };

  // ===== Saved searches =====
  const toggleSearchAlert = async (id) => {
    update('savedSearches', (p) => p.map((s) => (s.id === id ? { ...s, alerts: !s.alerts } : s)));
    try { await patch(`/saved-searches/${id}/alerts`); } catch { reload('savedSearches'); }
  };
  const removeSearch = async (id) => {
    update('savedSearches', (p) => p.filter((s) => s.id !== id));
    try { await del(`/saved-searches/${id}`); } catch { reload('savedSearches'); }
  };
  const addSearch = async (title, filters) => {
    await post('/saved-searches', { title, filters });
    await reload('savedSearches');
  };

  // ===== Inquiries (البائع) =====
  const markInquiryRead = async (id) => {
    const q = data.inquiries.find((x) => x.id === id);
    if (!q || q.read) return;
    update('inquiries', (p) => p.map((x) => (x.id === id ? { ...x, read: true } : x)));
    try { await patch(`/inquiries/${id}/read`); } catch { /* مش حرج */ }
  };
  const sendReply = async (id, text) => {
    await post(`/inquiries/${id}/reply`, { text });
    await reload('inquiries');
  };

  const unreadCount = useMemo(() => data.notifications.filter((n) => !n.read).length, [data.notifications]);

  const value = {
    loading,
    viewings: data.viewings, addViewing, cancelViewing,
    notifications: data.notifications, unreadCount, markRead, markAllRead, removeNotification, clearNotifications,
    savedSearches: data.savedSearches, toggleSearchAlert, removeSearch, addSearch,
    inquiries: data.inquiries, markInquiryRead, sendReply,
  };

  return <ActivityContext.Provider value={value}>{children}</ActivityContext.Provider>;
}

export const useActivity = () => {
  const ctx = useContext(ActivityContext);
  if (!ctx) throw new Error('useActivity must be used inside <ActivityProvider>');
  return ctx;
};
