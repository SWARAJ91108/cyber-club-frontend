// src/components/OTPModal.jsx
// Shows after registration — user enters 6-digit OTP from email

import { useState, useRef, useEffect } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export const OTPModal = ({ email, onClose, onVerified }) => {
  const { login } = useAuth();
  const [otp,     setOtp]     = useState(["","","","","",""]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState("");
  const [resendTimer, setResendTimer] = useState(60);
  const [canResend,   setCanResend]   = useState(false);
  const inputs = useRef([]);

  // Countdown timer for resend
  useEffect(() => {
    if (resendTimer <= 0) { setCanResend(true); return; }
    const t = setTimeout(() => setResendTimer(r => r - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  // Auto-focus first input
  useEffect(() => { inputs.current[0]?.focus(); }, []);

  const handleChange = (i, val) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[i] = val;
    setOtp(next);
    if (val && i < 5) inputs.current[i + 1]?.focus();
  };

  const handleKeyDown = (i, e) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) {
      inputs.current[i - 1]?.focus();
    }
    if (e.key === "Enter") handleVerify();
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length === 6) {
      setOtp(pasted.split(""));
      inputs.current[5]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = otp.join("");
    if (code.length !== 6) { setError("Please enter the complete 6-digit OTP."); return; }
    setLoading(true); setError(""); setSuccess("");
    try {
      const res = await api.post("/auth/verify-otp", { email, otp: code });
      const data = res.data.data;
      // Store token + update auth state
      window.__cypher_token__ = data.accessToken;
      setSuccess("✓ Email verified! Welcome to CYPHER!");
      setTimeout(() => { onVerified(data.user); onClose(); }, 1200);
    } catch (err) {
      setError(err.response?.data?.message || "Invalid OTP. Please try again.");
      setOtp(["","","","","",""]);
      inputs.current[0]?.focus();
    } finally { setLoading(false); }
  };

  const handleResend = async () => {
    setError(""); setSuccess("");
    try {
      await api.post("/auth/resend-otp", { email });
      setSuccess("New OTP sent to your email!");
      setResendTimer(60); setCanResend(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to resend OTP.");
    }
  };

  const iStyle = {
    width: 48, height: 56, textAlign: "center", fontSize: 24, fontWeight: 700,
    background: "rgba(0,245,255,0.05)", border: "1px solid rgba(0,245,255,0.25)",
    color: "#00f5ff", outline: "none", fontFamily: "Orbitron,monospace",
    transition: "all 0.2s", borderRadius: 2,
  };

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.88)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, backdropFilter: "blur(10px)" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: "rgba(10,10,20,0.98)", border: "1px solid rgba(0,245,255,0.2)", padding: "40px 36px", width: "100%", maxWidth: 440, position: "relative" }}>

        {/* Close */}
        <button onClick={onClose} style={{ position: "absolute", top: 14, right: 14, background: "none", border: "1px solid rgba(0,245,255,0.2)", color: "#7070a0", cursor: "pointer", padding: "4px 12px", fontFamily: "monospace" }}>✕</button>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontFamily: "Orbitron,monospace", fontSize: 22, fontWeight: 900, color: "#00f5ff", letterSpacing: 4, textShadow: "0 0 20px rgba(0,245,255,0.5)", marginBottom: 8 }}>CYPHER</div>
          <div style={{ fontFamily: "Share Tech Mono,monospace", fontSize: 11, color: "#7070a0", letterSpacing: 2 }}>&gt; EMAIL VERIFICATION</div>
        </div>

        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ color: "#e0e0ff", fontSize: 15, lineHeight: 1.7, marginBottom: 8 }}>
            Enter the 6-digit OTP sent to:
          </div>
          <div style={{ color: "#00f5ff", fontFamily: "Share Tech Mono,monospace", fontSize: 14, letterSpacing: 1 }}>{email}</div>
        </div>

        {/* Error / Success */}
        {error   && <div style={{ background: "rgba(255,45,120,0.1)", border: "1px solid rgba(255,45,120,0.4)", color: "#ff2d78", padding: "10px 14px", marginBottom: 16, fontFamily: "Share Tech Mono,monospace", fontSize: 12 }}>{error}</div>}
        {success && <div style={{ background: "rgba(0,245,255,0.1)", border: "1px solid rgba(0,245,255,0.3)", color: "#00f5ff", padding: "10px 14px", marginBottom: 16, fontFamily: "Share Tech Mono,monospace", fontSize: 12 }}>{success}</div>}

        {/* OTP Inputs */}
        <div style={{ display: "flex", gap: 10, justifyContent: "center", marginBottom: 28 }} onPaste={handlePaste}>
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={el => inputs.current[i] = el}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={e => handleChange(i, e.target.value)}
              onKeyDown={e => handleKeyDown(i, e)}
              style={{ ...iStyle, borderColor: digit ? "#00f5ff" : "rgba(0,245,255,0.25)", boxShadow: digit ? "0 0 10px rgba(0,245,255,0.2)" : "none" }}
            />
          ))}
        </div>

        {/* Verify Button */}
        <button
          onClick={handleVerify}
          disabled={loading || otp.join("").length !== 6}
          style={{ width: "100%", background: otp.join("").length === 6 ? "transparent" : "transparent", border: "1px solid #00f5ff", color: otp.join("").length === 6 ? "#00f5ff" : "#7070a0", fontFamily: "Orbitron,monospace", fontSize: 12, letterSpacing: 2, padding: "14px", cursor: otp.join("").length === 6 ? "pointer" : "not-allowed", textTransform: "uppercase", transition: "all 0.3s", marginBottom: 16, opacity: loading ? 0.6 : 1 }}
        >
          {loading ? "Verifying..." : "Verify & Join CYPHER →"}
        </button>

        {/* Resend */}
        <div style={{ textAlign: "center" }}>
          {canResend ? (
            <button onClick={handleResend} style={{ background: "none", border: "none", color: "#8a2be2", fontFamily: "Share Tech Mono,monospace", fontSize: 12, cursor: "pointer", letterSpacing: 1, textDecoration: "underline" }}>
              Resend OTP
            </button>
          ) : (
            <span style={{ fontFamily: "Share Tech Mono,monospace", fontSize: 12, color: "#7070a0" }}>
              Resend OTP in {resendTimer}s
            </span>
          )}
        </div>

        {/* Hint */}
        <div style={{ marginTop: 20, background: "rgba(138,43,226,0.08)", border: "1px solid rgba(138,43,226,0.2)", padding: "12px 14px" }}>
          <div style={{ fontFamily: "Share Tech Mono,monospace", fontSize: 11, color: "#7070a0", lineHeight: 1.8 }}>
            &gt; Check your spam/junk folder if not received<br/>
            &gt; OTP expires in 10 minutes<br/>
            &gt; You can paste the OTP directly
          </div>
        </div>
      </div>
    </div>
  );
};
