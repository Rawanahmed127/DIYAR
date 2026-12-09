import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import AuthLayout from "./components/auth/AuthLayout";
import LoginPage from "./pages/public/LoginPage";
import RegisterPage from "./pages/public/RegisterPage";
import ContactPage from "./pages/member 5/ContactPage";
import SentPage from "./pages/member 5/SentPage";
import PrivacyPage from "./pages/member 5/PrivacyPage";
import { Link } from "react-router-dom";
import TermsPage from "./pages/member 5/TermsPage";
import ReportPage from "./pages/member 5/ReportPage";
import ReportSentPage from "./pages/member 5/ReportSentPage";
import OwnerRegisterPage from "./pages/member 5/OwnerRegisterPage";
import DeletedPage from "./pages/member 5/DeletedPage";
import SessionEndedPage from "./pages/member 5/SessionEndedPage";
import InquirySentPage from "./pages/member 5/InquirySentPage";
import ForgotPasswordPage from "./pages/public/ForgotPasswordPage";
import VerifyCodePage from "./pages/public/VerifyCodePage";
import ResetPasswordPage from "./pages/public/ResetPasswordPage";
import PasswordUpdatedPage from "./pages/public/PasswordUpdatedPage";
import VerifyEmailPage from "./pages/public/VerifyEmailPage";
import EmailVerifiedPage from "./pages/public/EmailVerifiedPage";

export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  // return <ReportPage />;

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>

        <Route
          path="/login"
          element={
            <AuthLayout>
              <LoginPage />
            </AuthLayout>
          }
        />

        <Route
          path="/register"
          element={
            <AuthLayout>
              <RegisterPage />
            </AuthLayout>
          }
        />

        <Route
  path="/contact"
  element={<ContactPage onSuccess={() => navigate("/sent")} />}
/>

<Route
  path="/sent"
  element={
    <SentPage
      onHome={() => navigate("/")}
      onExplore={() => navigate("/search")}
    />
  }
/>
<Route
  path="/privacy"
  element={
    <PrivacyPage
      onContact={() => navigate("/contact")}
      onHome={() => navigate("/")}
    />
  }
/>
<Route
  path="/terms"
  element={
    <TermsPage
      onContact={() => navigate("/contact")}
      onHome={() => navigate("/")}
    />
  }
/>
<Route
  path="/report"
  element={
    <ReportPage
      onSubmitted={() => navigate("/report-sent", { replace: true })}
      onBack={() => navigate(-1)}
    />
  }
/>

<Route
  path="/report-sent"
  element={
    <ReportSentPage
      onExplore={() => navigate("/")}
      onBack={() => navigate(-1)}
    />
  }
/>
<Route
  path="/register-owner"
  element={
    <OwnerRegisterPage
      onSubmit={async (data) => {
        navigate("/login");
      }}
    />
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
      securityPath="/settings/security"
      accountPath="/account"
    />
  }
/>
<Route
  path="/inquiry-sent"
  element={
    <InquirySentPage
      propertyTitle="فيلا عصرية في بالم هيلز"
      onBack={() => navigate(-1)}
      onBook={() => navigate("/contact")}
    />
  }
/>
        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
        

      </Routes>
    </AnimatePresence>
  );
}