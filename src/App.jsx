import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { AnimatePresence } from "framer-motion";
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

import { member3Routes } from "./pages/member 3/routes";
import AccountLayout from "./components/account/AccountLayout";
import ProfilePage from "./pages/account/ProfilePage";
import SecurityPage from "./pages/account/SecurityPage";
import { member4Routes } from "./pages/member 4/routes";
import { AppointmentsProvider } from "./pages/member 4/store";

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
    <AppointmentsProvider>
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
              onSubmitted={() => navigate("/report-sent", { replace: true })}
              onBack={back}
            />
          }
        />
        <Route
          path="/report-sent"
          element={<ReportSentPage onExplore={home} onBack={back} />}
        />
        <Route
          path="/register-owner"
          element={
            <OwnerRegisterPage onSubmit={async () => navigate("/login")} />
          }
        />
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
        <Route path="/account" element={<AccountLayout />}>
          <Route index element={<ProfilePage />} />
          <Route path="security" element={<SecurityPage />} />
        </Route>
        {member3Routes}
        {member4Routes}
        <Route path="/dashboard" element={<Navigate to="/owner" replace />} />
        <Route path="/add-property" element={<Navigate to="/owner/properties/new" replace />} />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AnimatePresence>
    </AppointmentsProvider>
  );
}
