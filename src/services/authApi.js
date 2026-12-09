const delay = (ms = 400) => new Promise((r) => setTimeout(r, ms));

export async function verifyCode({ email, code, purpose }) {
  await delay();
  console.log("verifyCode", { email, code, purpose });
  if (code === "000000") return { ok: false, reason: "invalid" }; // رمز غير صحيح
  if (code === "999999") return { ok: false, reason: "expired" }; // رمز منتهي
  return { ok: true };
}

export async function resendCode({ email, purpose }) {
  await delay();
  console.log("resendCode", { email, purpose });
  return { ok: true };
}