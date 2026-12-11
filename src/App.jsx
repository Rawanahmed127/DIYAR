import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import RequireRole, { GuestOnly } from "./components/RequireRole";
import PropertiesPage from "./pages/public/PropertiesPage";
import PropertyDetailsPage from "./pages/public/PropertyDetailsPage";
import FavoritesPage from "./pages/public/FavoritesPage";
import AdminUsers from "./pages/admin/AdminUsers";
import { registerOwner } from "./data/users";
import AgentsPage from "./pages/public/AgentsPage";
import AboutPage from "./pages/public/AboutPage";
import AdminReports from "./pages/admin/AdminReports";
import { addReport } from "./data/reports";
import IndexPage from "./pages/public/IndexPage";
import AuthLayout from "./components/auth/AuthLayout";

import LoginPage from "./pages/public/LoginPage";
import RegisterPage from "./pages/public/RegisterPage";
import ForgotPasswordPage from "./pages/public/ForgotPasswordPage";
import VerifyCodePage from "./pages/public/VerifyCodePage";
import ResetPasswordPage from "./pages/public/ResetPasswordPage";
import PasswordUpdatedPage from "./pages/public/PasswordUpdatedPage";
import VerifyEmailPage from "./pages/public/VerifyEmailPage";
import EmailVerifiedPage from "./pages/public/EmailVerifiedPage";

import ContactPage from "./pages/member 5/ContactPage";
import SentPage from "./pages/member 5/SentPage";
import PrivacyPage from "./pages/member 5/PrivacyPage";
import TermsPage from "./pages/member 5/TermsPage";
import ReportPage from "./pages/member 5/ReportPage";
import ReportSentPage from "./pages/member 5/ReportSentPage";
import OwnerRegisterPage from "./pages/member 5/OwnerRegisterPage";
import DeletedPage from "./pages/member 5/DeletedPage";
import SessionEndedPage from "./pages/member 5/SessionEndedPage";
import InquirySentPage from "./pages/member 5/InquirySentPage";

import OwnerDashboard from './pages/member 3/OwnerDashboard';
import PropertyForm from './pages/member 3/PropertyForm';
import Submitted from './pages/member 3/Submitted';
import AdminDashboard from './pages/member 3/AdminDashboard';
import ReviewQueue from './pages/member 3/ReviewQueue';
import ReviewListing from './pages/member 3/ReviewListing';
import Member4Layout from './components/member4/Member4Layout';
import BookViewing from './pages/member 4/BookViewing';
import MyViewings from './pages/member 4/MyViewings';
import SavedSearches from './pages/member 4/SavedSearches';
import NotificationsCenter from './pages/member 4/NotificationsCenter';
import NoNotifications from './pages/member 4/NoNotifications';
import Inbox from './pages/member 4/Inbox';
import ReplySent from './pages/member 4/ReplySent';
import ConfirmEndSession from './pages/member 4/ConfirmEndSession';
import ViewingRequestSent from './pages/member 4/ViewingRequestSent';
import ViewingCancelled from './pages/member 4/ViewingCancelled';
import AccountLayout from "./components/account/AccountLayout";
import ProfilePage from "./pages/account/ProfilePage";
import SecurityPage from "./pages/account/SecurityPage";

const authRoutes = [
  ["/login", LoginPage],
  ["/register", RegisterPage],
  ["/forgot-password", ForgotPasswordPage],
  ["/verify-code", VerifyCodePage],
  ["/reset-password", ResetPasswordPage],
  ["/password-updated", PasswordUpdatedPage],
  ["/verify-email", VerifyEmailPage],
  ["/email-verified", EmailVerifiedPage],
];

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const home = () => navigate("/");
  const back = () => navigate(-1);
  const contact = () => navigate("/contact");

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        {authRoutes.map(([path, Page]) => (
          <Route
            key={path}
            path={path}
            element={
              <AuthLayout>
                <Page />
              </AuthLayout>
            }
          />
        ))}

        <Route
          path="/contact"
          element={<ContactPage onSuccess={() => navigate("/sent")} />}
        />
        <Route
          path="/sent"
          element={
            <SentPage onHome={home} onExplore={() => navigate("/search")} />
          }
        />
        <Route
          path="/privacy"
          element={<PrivacyPage onContact={contact} onHome={home} />}
        />
        <Route
          path="/terms"
          element={<TermsPage onContact={contact} onHome={home} />}
        />
        <Route
          path="/report"
          element={
            <ReportPage
              onSubmitted={(f) => { addReport(f, new URLSearchParams(location.search).get("property") || ""); navigate("/report-sent", { replace: true }); }}
              onBack={back}
            />
          }
        />
        <Route
          path="/report-sent"
          element={<ReportSentPage onExplore={home} onBack={back} />}
        />
        <Route element={<GuestOnly />}>
          <Route
            path="/register-owner"
            element={
              <OwnerRegisterPage onSubmit={async (d) => { registerOwner(d); navigate("/login", { state: { notice: "تم استلام طلبك. سيتمكن حسابك من نشر الإعلانات بعد موافقة الإدارة." } }); }} />
            }
          />
        </Route>
        <Route
          path="/deleted"
          element={
            <DeletedPage
              onDashboard={() => navigate("/dashboard")}
              onAddNew={() => navigate("/add-property")}
            />
          }
        />
        <Route
          path="/session-ended"
          element={
            <SessionEndedPage
              deviceName="iPhone"
              currentBrowser="Chrome"
              securityPath="/account/security"
              accountPath="/account"
            />
          }
        />
        <Route
          path="/inquiry-sent"
          element={
            <InquirySentPage
              propertyTitle="فيلا عصرية في بالم هيلز"
              onBack={back}
              onBook={contact}
            />
          }
        />
        <Route element={<RequireRole roles={["buyer", "owner"]} />}>
          <Route path="/account" element={<AccountLayout />}>
            <Route index element={<ProfilePage />} />
            <Route path="security" element={<SecurityPage />} />
          </Route>
        </Route>

        {/* member 3: المالك والأدمن */}
        <Route path="/" element={<IndexPage />} />
        <Route path="/properties" element={<PropertiesPage />} />
        <Route path="/property/:id" element={<PropertyDetailsPage />} />
        <Route path="/agents" element={<AgentsPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route element={<RequireRole role="buyer" guest />}>
          <Route path="/favorites" element={<FavoritesPage />} />
        </Route>
        <Route path="/search" element={<Navigate to="/properties" replace />} />

        <Route element={<RequireRole role="owner" />}>
        <Route path="/owner" element={<OwnerDashboard />} />
        <Route path="/owner/properties/new" element={<PropertyForm />} />
        <Route path="/owner/properties/:id/edit" element={<PropertyForm />} />
        <Route path="/owner/submitted" element={<Submitted />} />
        </Route>
        <Route element={<RequireRole role="admin" />}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/reviews" element={<ReviewQueue />} />
        <Route path="/admin/reviews/:id" element={<ReviewListing />} />
        <Route path="/admin/users" element={<AdminUsers />} />
        <Route path="/admin/reports" element={<AdminReports />} />
        </Route>

        {/* member 4: المعاينات والتنبيهات */}
        <Route element={<RequireRole role="buyer" />}>
          <Route element={<Member4Layout />}>
            <Route path="/book-viewing/:propertyId?" element={<BookViewing />} />
            <Route path="/my-viewings" element={<MyViewings />} />
            <Route path="/saved-searches" element={<SavedSearches />} />
            <Route path="/viewing-request-sent" element={<ViewingRequestSent />} />
            <Route path="/viewing-cancelled" element={<ViewingCancelled />} />
          </Route>
        </Route>
        {/* البائع بس: الاستفسارات الواردة */}
        <Route element={<RequireRole role="owner" />}>
          <Route element={<Member4Layout />}>
            <Route path="/inbox" element={<Inbox />} />
            <Route path="/reply-sent" element={<ReplySent />} />
          </Route>
        </Route>
        {/* مشتري وبائع */}
        <Route element={<RequireRole roles={["buyer", "owner"]} />}>
          <Route element={<Member4Layout />}>
            <Route path="/notifications" element={<NotificationsCenter />} />
            <Route path="/notifications/empty" element={<NoNotifications />} />
            <Route path="/confirm-end-session" element={<ConfirmEndSession />} />
          </Route>
        </Route>

        {/* لينكات سايدبار الحساب */}
        <Route path="/account/notifications" element={<Navigate to="/notifications" replace />} />
        <Route path="/account/saved-searches" element={<Navigate to="/saved-searches" replace />} />
        <Route path="/account/properties" element={<Navigate to="/owner" replace />} />
        <Route path="/dashboard" element={<Navigate to="/owner" replace />} />
        <Route path="/add-property" element={<Navigate to="/owner/properties/new" replace />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}
