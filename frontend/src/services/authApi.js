import { post } from "./api";

// بترجّع { ok:true } أو { ok:false, reason:"invalid"|"expired" }
export async function verifyCode({ email, code, purpose }) {
  return post("/auth/verify-code", { email, code, purpose });
}

export async function resendCode({ email, purpose }) {
  return post("/auth/resend-code", { email, purpose });
}

export const registerBuyer = (form) => post("/auth/register", form);
export const registerOwnerApi = (form) => post("/auth/register-owner", form);
export const forgotPassword = (email) => post("/auth/forgot-password", { email });
export const resetPassword = ({ email, code, password, confirmPassword }) =>
  post("/auth/reset-password", { email, code, password, confirmPassword });
