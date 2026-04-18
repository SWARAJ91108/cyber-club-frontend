// src/components/AuthModal.jsx — UPDATED
// After register → shows OTPModal for email verification

import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { OTPModal } from "./OTPModal";

const BRANCHES = [
  "Computer Engineering",
  "Artificial Intelligence and Data Science",
  "Mechanical Engineering",
  "Electronics and Telecommunication",
  "Information Technology",
  "Electrical Engineering",
  "Civil Engineering",
  "Chemical Engineering",
];

const YEARS = [
  { label: "First Year (FE)",  value: 1 },
  { label: "Second Year (SE)", value: 2 },
  { label: "Third Year (TE)",  value: 3 },
  { label: "Fourth Year (BE)", value: 4 },
];

const iStyle = {
  width: "100%", background: "#0d0d1a",
  border: "1px solid rgba(0,245,255,0.2)", color: "#e0e0ff",
  padding: "12px 16px", fontFamily: "'Rajdhani',sans-serif",
  fontSize: "15px", outline: "none", transition: "border-color 0.3s",
  boxSizing: "border-box",
};
const lStyle = {
  fontFamily: "Share Tech Mono,monospace", fontSize: 10,
  color: "#7070a0", letterSpacing: 2, display: "block",
  marginBottom: 6, textTransform: "uppercase",
};

const F = ({ label, ...p }) => (
  <div style={{ marginBottom: 14 }}>
    <label style={lStyle}>{label}</label>
    <input style={iStyle}
      onFocus={e => e.target.style.borderColor = "#00f5ff"}
      onBlur={e  => e.target.style.borderColor = "rgba(0,245,255,0.2)"}
      {...p} />
  </div>
);

const S = ({ label, value, onChange, opts, required }) => (
  <div style={{ marginBottom: 14 }}>
    <label style={lStyle}>{label}</label>
    <select value={value} onChange={onChange} required={required}
      style={{ ...iStyle, appearance: "none", cursor: "pointer" }}
      onFocus={e => e.target.style.borderColor = "#00f5ff"}
      onBlur={e  => e.target.style.borderColor = "rgba(0,245,255,0.2)"}
    >
      <option value="" disabled>-- Select --</option>
      {opts.map(o => (
        <option key={o.value ?? o} value={o.value ?? o}
          style={{ background: "#0d0d1a", color: "#e0e0ff" }}>
          {o.label ?? o}
        </option>
      ))}
    </select>
  </div>
);

export const AuthModal = ({ onClose }) => {
  const { login, register } = useAuth();
  const [tab,     setTab]     = useState("login");
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState("");

  // OTP flow state
  const [showOTP,    setShowOTP]    = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");

  const [lf, setLf] = useState({ email: "", password: "" });
  const [rf, setRf] = useState({ full_name: "", email: "", password: "", branch: "", year: "" });

  const switchTab = t => { setTab(t); setError(""); setSuccess(""); };

  const handleLogin = async e => {
    e.preventDefault(); setLoading(true); setError(""); setSuccess("");
    try {
      await login(lf);
      setSuccess("Login successful!");
      setTimeout(onClose, 800);
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Check your credentials.");
    } finally { setLoading(false); }
  };

  const handleRegister = async e => {
    e.preventDefault(); setLoading(true); setError(""); setSuccess("");
    const payload = {
      full_name: rf.full_name.trim(),
      email:     rf.email.trim().toLowerCase(),
      password:  rf.password,
      branch:    rf.branch || undefined,
      year:      rf.year ? parseInt(rf.year) : undefined,
    };
    try {
      await register(payload);
      // register now returns requiresVerification: true
      // Show OTP modal
      setPendingEmail(payload.email);
      setShowOTP(true);
    } catch (err) {
      const res = err.response?.data;
      // If backend says verification required (account exists but unverified)
      if (res?.data?.requiresVerification) {
        setPendingEmail(payload.email);
        setShowOTP(true);
        return;
      }
      const errs = res?.errors;
      if (errs?.length) setError(errs.map(e => `• ${e.message}`).join("\n"));
      else setError(res?.message || "Registration failed. Please try again.");
    } finally { setLoading(false); }
  };

  // Called when OTP is verified successfully
  const handleVerified = (user) => {
    setShowOTP(false);
    onClose();
    // AuthContext will pick up the token from window.__cypher_token__
    window.location.reload(); // simplest way to refresh auth state
  };

  const btnBase = {
    width: "100%", background: "transparent",
    fontFamily: "Orbitron,monospace", fontSize: 12, letterSpacing: 2,
    padding: "14px", cursor: "pointer", textTransform: "uppercase",
    transition: "all 0.3s", marginTop: 4,
  };

  // Show OTP modal on top
  if (showOTP) {
    return (
      <OTPModal
        email={pendingEmail}
        onClose={() => setShowOTP(false)}
        onVerified={handleVerified}
      />
    );
  }

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.88)", zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, backdropFilter: "blur(10px)", overflowY: "auto" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: "rgba(10,10,20,0.98)", border: "1px solid rgba(0,245,255,0.2)", padding: "36px 32px", width: "100%", maxWidth: 460, position: "relative", margin: "auto" }}>

        <button onClick={onClose} style={{ position: "absolute", top: 14, right: 14, background: "none", border: "1px solid rgba(0,245,255,0.2)", color: "#7070a0", cursor: "pointer", padding: "4px 12px", fontFamily: "monospace" }}>✕</button>

        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontFamily: "Orbitron,monospace", fontSize: 22, fontWeight: 900, color: "#00f5ff", letterSpacing: 4, textShadow: "0 0 20px rgba(0,245,255,0.5)" }}>CYPHER</div>
          <div style={{ fontFamily: "Share Tech Mono,monospace", fontSize: 10, color: "#7070a0", letterSpacing: 2, marginTop: 4 }}>&gt; ACCESS PORTAL</div>
        </div>

        <div style={{ display: "flex", marginBottom: 24, border: "1px solid rgba(0,245,255,0.15)" }}>
          {["login","register"].map(t => (
            <button key={t} onClick={() => switchTab(t)} style={{ flex: 1, padding: "10px", fontFamily: "Orbitron,monospace", fontSize: 11, letterSpacing: 2, textTransform: "uppercase", cursor: "pointer", border: "none", transition: "all 0.3s", background: tab===t?"#00f5ff":"transparent", color: tab===t?"#0a0a0f":"#7070a0" }}>{t}</button>
          ))}
        </div>

        {error && <div style={{ background: "rgba(255,45,120,0.1)", border: "1px solid rgba(255,45,120,0.4)", color: "#ff2d78", padding: "10px 14px", marginBottom: 16, fontFamily: "Share Tech Mono,monospace", fontSize: 12, whiteSpace: "pre-line", lineHeight: 1.8 }}>{error}</div>}
        {success && <div style={{ background: "rgba(0,245,255,0.1)", border: "1px solid rgba(0,245,255,0.3)", color: "#00f5ff", padding: "10px 14px", marginBottom: 16, fontFamily: "Share Tech Mono,monospace", fontSize: 12 }}>✓ {success}</div>}

        {tab === "login" && (
          <form onSubmit={handleLogin}>
            <F label="Email" type="email" placeholder="you@mmcoe.edu.in" value={lf.email} onChange={e=>setLf(p=>({...p,email:e.target.value}))} required />
            <F label="Password" type="password" placeholder="••••••••" value={lf.password} onChange={e=>setLf(p=>({...p,password:e.target.value}))} required />
            <button type="submit" disabled={loading} style={{ ...btnBase, border: "1px solid #00f5ff", color: loading?"#7070a0":"#00f5ff" }}>
              {loading ? "Authenticating..." : "Login →"}
            </button>
          </form>
        )}

        {tab === "register" && (
          <form onSubmit={handleRegister}>
            <F label="Full Name" type="text" placeholder="Arjun Sharma" value={rf.full_name} onChange={e=>setRf(p=>({...p,full_name:e.target.value}))} required />
            <F label="Email" type="email" placeholder="you@mmcoe.edu.in" value={rf.email} onChange={e=>setRf(p=>({...p,email:e.target.value}))} required />
            <F label="Password" type="password" placeholder="Min 8 chars, A, 1, @" value={rf.password} onChange={e=>setRf(p=>({...p,password:e.target.value}))} required />
            <S label="Branch" value={rf.branch} onChange={e=>setRf(p=>({...p,branch:e.target.value}))} opts={BRANCHES} required />
            <S label="Year" value={rf.year} onChange={e=>setRf(p=>({...p,year:e.target.value}))} opts={YEARS} />
            <div style={{ fontFamily:"Share Tech Mono,monospace", fontSize:10, color:"#7070a0", marginBottom:14, lineHeight:1.8 }}>
              &gt; Password: 8+ chars · 1 Uppercase · 1 Number · 1 Special (!@#$)<br/>
              &gt; OTP will be sent to your email after registration
            </div>
            <button type="submit" disabled={loading} style={{ ...btnBase, border: "1px solid #8a2be2", color: loading?"#7070a0":"#8a2be2" }}>
              {loading ? "Sending OTP..." : "Register & Get OTP →"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
