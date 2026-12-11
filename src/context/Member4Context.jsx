import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  initialViewings,
  initialNotifications,
  initialOwnerNotifications,
  initialSavedSearches,
  initialInquiries,
} from '../data/member4Data';

import { useAuth } from './AuthContext';

const Member4Context = createContext(null);

// App.jsx بيعمل remount للـ Routes مع كل تنقل، فبنحفظ البيانات برا الـ component
// (وفي sessionStorage كمان علشان تفضل بعد الـ refresh)
const cache = {};
function usePersisted(key, initial) {
  const [value, setValue] = useState(() => {
    if (key in cache) return cache[key];
    try {
      const saved = sessionStorage.getItem('m4:' + key);
      if (saved) return JSON.parse(saved);
    } catch { /* ignore */ }
    return initial;
  });
  useEffect(() => {
    cache[key] = value;
    try { sessionStorage.setItem('m4:' + key, JSON.stringify(value)); } catch { /* ignore */ }
  }, [key, value]);
  return [value, setValue];
}

export function Member4Provider({ children }) {
  const [viewings, setViewings] = usePersisted('viewings', initialViewings);
  const { user } = useAuth();
  const isOwner = user?.role === 'owner';
  // تنبيهات كل دور محفوظة لوحدها
  const [notifications, setNotifications] = usePersisted(
    isOwner ? 'notifications:owner' : 'notifications',
    isOwner ? initialOwnerNotifications : initialNotifications
  );
  const [savedSearches, setSavedSearches] = usePersisted('savedSearches', initialSavedSearches);
  const [inquiries, setInquiries] = usePersisted('inquiries', initialInquiries);

  // ===== Notifications =====
  const pushNotification = useCallback((n) => {
    setNotifications((prev) => [{ id: Date.now(), time: 'الآن', read: false, ...n }, ...prev]);
  }, []);
  const markRead = (id) => setNotifications((p) => p.map((n) => (n.id === id ? { ...n, read: true } : n)));
  const markAllRead = () => setNotifications((p) => p.map((n) => ({ ...n, read: true })));
  const removeNotification = (id) => setNotifications((p) => p.filter((n) => n.id !== id));
  const clearNotifications = () => setNotifications([]);

  // ===== Viewings =====
  const addViewing = (data) => {
    const viewing = { ...data, id: Date.now(), status: 'pending' };
    setViewings((p) => [viewing, ...p]);
    pushNotification({
      type: 'viewing',
      title: 'تم إرسال طلب المعاينة',
      body: 'طلبك وصل للمالك وهيتم الرد عليك قريبًا.',
      link: '/my-viewings',
    });
    return viewing;
  };
  const cancelViewing = (id, reason) => {
    setViewings((p) => p.map((v) => (v.id === id ? { ...v, status: 'cancelled', cancelReason: reason } : v)));
    pushNotification({ type: 'viewing', title: 'تم إلغاء المعاينة', body: 'تم إلغاء موعد المعاينة بنجاح.', link: '/my-viewings' });
  };

  // ===== Saved searches =====
  const toggleSearchAlert = (id) =>
    setSavedSearches((p) => p.map((s) => (s.id === id ? { ...s, alerts: !s.alerts } : s)));
  const removeSearch = (id) => setSavedSearches((p) => p.filter((s) => s.id !== id));

  // ===== Inquiries =====
  const markInquiryRead = (id) => setInquiries((p) => p.map((q) => (q.id === id ? { ...q, read: true } : q)));
  const sendReply = (id, text) =>
    setInquiries((p) =>
      p.map((q) =>
        q.id === id
          ? { ...q, read: true, messages: [...q.messages, { id: Date.now(), sender: 'me', text, time: 'الآن' }] }
          : q
      )
    );

  const unreadCount = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const value = {
    viewings, addViewing, cancelViewing,
    notifications, unreadCount, pushNotification, markRead, markAllRead, removeNotification, clearNotifications,
    savedSearches, toggleSearchAlert, removeSearch,
    inquiries, markInquiryRead, sendReply,
  };

  return <Member4Context.Provider value={value}>{children}</Member4Context.Provider>;
}

export const useMember4 = () => {
  const ctx = useContext(Member4Context);
  if (!ctx) throw new Error('useMember4 must be used inside <Member4Provider>');
  return ctx;
};
