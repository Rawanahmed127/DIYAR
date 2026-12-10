import { Route } from 'react-router-dom';
import Member4Layout from './Layout.jsx';
import { SuccessState } from './components/ui.jsx';
import BookViewing from './pages/BookViewing.jsx';
import Inbox from './pages/Inbox.jsx';
import MyViewings from './pages/MyViewings.jsx';
import Notifications from './pages/Notifications.jsx';
import SavedSearches from './pages/SavedSearches.jsx';

const pages = [
  { path: '/appointments/book', element: <BookViewing /> }, // 16
  { path: '/appointments', element: <MyViewings /> }, // 17 + 35
  { path: '/account/saved-searches', element: <SavedSearches /> }, // 18
  { path: '/notifications', element: <Notifications /> }, // 19 + 27
  { path: '/inbox', element: <Inbox /> }, // 28
  { path: '/inbox/sent', element: <SuccessState title="تم إرسال الرد" text="ردك وصل لصاحب الاستفسار." to="/inbox" action="الرجوع للوارد" /> }, // 29
  { path: '/appointments/sent', element: <SuccessState title="تم إرسال طلب المعاينة" text="هنبعتلك تنبيه أول ما الميعاد يتأكد." to="/appointments" action="عرض معايناتي" /> }, // 43
  { path: '/appointments/cancelled', element: <SuccessState title="تم إلغاء المعاينة" text="تقدر تحجز ميعاد جديد في أي وقت." to="/appointments" action="الرجوع لمعايناتي" /> }, // 54
];

export const member4Routes = (
  <Route element={<Member4Layout />}>
    {pages.map((p) => <Route key={p.path} path={p.path} element={p.element} />)}
  </Route>
);
