import { Routes, Route, Navigate, useLocation } from "react-router-dom";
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

export default function App() {
  const location = useLocation();

  return (
    <AuthLayout>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/verify-code" element={<VerifyCodePage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/password-updated" element={<PasswordUpdatedPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/email-verified" element={<EmailVerifiedPage />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AnimatePresence>
    </AuthLayout>
  );
}