import { Route } from 'react-router-dom';
import Member4Layout from '../../components/member4/Member4Layout';
import BookViewing from './BookViewing';
import MyViewings from './MyViewings';
import SavedSearches from './SavedSearches';
import NotificationsCenter from './NotificationsCenter';
import NoNotifications from './NoNotifications';
import Inbox from './Inbox';
import ReplySent from './ReplySent';
import ConfirmEndSession from './ConfirmEndSession';
import ViewingRequestSent from './ViewingRequestSent';
import ViewingCancelled from './ViewingCancelled';

// Member 4 — Appointments & Notifications
// الاستخدام: <Routes>{member4Routes}</Routes>
export const member4Routes = (
  <Route element={<Member4Layout />}>
    <Route path="/book-viewing/:propertyId?" element={<BookViewing />} />     {/* 16 */}
    <Route path="/my-viewings" element={<MyViewings />} />                    {/* 17 + 35 */}
    <Route path="/saved-searches" element={<SavedSearches />} />              {/* 18 */}
    <Route path="/notifications" element={<NotificationsCenter />} />         {/* 19 */}
    <Route path="/notifications/empty" element={<NoNotifications />} />       {/* 27 */}
    <Route path="/inbox" element={<Inbox />} />                               {/* 28 */}
    <Route path="/reply-sent" element={<ReplySent />} />                      {/* 29 */}
    <Route path="/confirm-end-session" element={<ConfirmEndSession />} />     {/* 36 */}
    <Route path="/viewing-request-sent" element={<ViewingRequestSent />} />   {/* 43 */}
    <Route path="/viewing-cancelled" element={<ViewingCancelled />} />        {/* 54 */}
  </Route>
);
