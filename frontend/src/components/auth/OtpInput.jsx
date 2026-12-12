import { useRef } from "react";
import { motion } from "framer-motion";
import { itemVariants } from "./animations";

export default function OtpInput({ label, value, onChange, error, invalid = false, disabled = false, length = 6 }) {  const refs = useRef([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");

  const focusAt = (i) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus();

  const handleChange = (i, e) => {
    const d = e.target.value.replace(/\D/g, "").slice(-1);
    if (!d) return;
    const pos = Math.min(i, value.length);
    onChange((value.slice(0, pos) + d + value.slice(pos + 1)).slice(0, length));
    focusAt(pos + 1);
  };

  const handleKeyDown = (i, e) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (digits[i]) {
        onChange(value.slice(0, i) + value.slice(i + 1));
      } else if (i > 0) {
        onChange(value.slice(0, i - 1) + value.slice(i));
        focusAt(i - 1);
      }
    } else if (e.key === "ArrowRight") {
      focusAt(i + 1);
    } else if (e.key === "ArrowLeft") {
      focusAt(i - 1);
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!text) return;
    onChange(text);
    focusAt(text.length);
  };

  return (
    <motion.div className="field" variants={itemVariants}>
      <label htmlFor="otp-0">{label}</label>
      <div className="otp" role="group" aria-label={label}>
        {digits.map((d, i) => (
          <input
            key={i}
            id={`otp-${i}`}
            ref={(el) => { refs.current[i] = el; }}
            className="otp__box"
            type="text"
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            dir="ltr"
            value={d}
            aria-label={`الرقم ${i + 1}`}
            aria-invalid={!!error || invalid}
            disabled={disabled}
            onChange={(e) => handleChange(i, e)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            onPaste={handlePaste}
            onFocus={(e) => e.target.select()}
          />
        ))}
      </div>
      {error && <span className="field__error" role="alert">{error}</span>}
    </motion.div>
  );
}