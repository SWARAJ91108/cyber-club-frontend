// src/App.jsx
// CYPHER Club – Full Stack React App
// Integrates AuthContext, live API data, and AuthModal into all pages

import { useState, useEffect, useRef, useCallback } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AuthModal } from "./components/AuthModal";
import { eventsAPI, resourcesAPI, contactAPI, galleryAPI } from "./api/services";
import AdminDashboard from "./pages/AdminDashboard";

// ─── Global Styles ────────────────────────────────────────────────────────────
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Share+Tech+Mono&family=Rajdhani:wght@300;400;600;700&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    :root {
      --cyan: #00f5ff; --purple: #8a2be2; --pink: #ff2d78;
      --bg: #0a0a0f; --bg2: #0d0d1a; --bg3: #111128;
      --text: #e0e0ff; --muted: #7070a0;
      --card: rgba(13,13,30,0.85); --border: rgba(0,245,255,0.15);
    }
    html { scroll-behavior: smooth; }
    body { background: var(--bg); color: var(--text); font-family: 'Rajdhani', sans-serif; overflow-x: hidden; }
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: var(--bg); }
    ::-webkit-scrollbar-thumb { background: var(--purple); border-radius: 3px; }
    .font-orbitron { font-family: 'Orbitron', monospace; }
    .font-mono { font-family: 'Share Tech Mono', monospace; }
    .glow-cyan { text-shadow: 0 0 10px var(--cyan), 0 0 30px var(--cyan), 0 0 60px rgba(0,245,255,0.4); }
    .glow-purple { text-shadow: 0 0 10px var(--purple), 0 0 30px var(--purple); }
    .card-glow { border: 1px solid var(--border); background: var(--card); backdrop-filter: blur(12px); transition: all 0.3s ease; }
    .card-glow:hover { border-color: var(--cyan); box-shadow: 0 0 20px rgba(0,245,255,0.2), inset 0 0 20px rgba(0,245,255,0.03); transform: translateY(-4px); }
    .btn-cyan { background: transparent; border: 1px solid var(--cyan); color: var(--cyan); font-family: 'Orbitron', monospace; font-size: 13px; letter-spacing: 2px; padding: 12px 32px; cursor: pointer; position: relative; overflow: hidden; transition: all 0.3s ease; text-transform: uppercase; }
    .btn-cyan:hover { color: var(--bg); box-shadow: 0 0 30px rgba(0,245,255,0.5); background: var(--cyan); }
    .btn-purple { background: transparent; border: 1px solid var(--purple); color: var(--purple); font-family: 'Orbitron', monospace; font-size: 13px; letter-spacing: 2px; padding: 12px 32px; cursor: pointer; transition: all 0.3s ease; text-transform: uppercase; }
    .btn-purple:hover { color: #fff; box-shadow: 0 0 30px rgba(138,43,226,0.5); background: var(--purple); }
    .nav-link { font-family: 'Orbitron', monospace; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: var(--muted); cursor: pointer; position: relative; padding-bottom: 4px; transition: color 0.3s; background: none; border: none; }
    .nav-link::after { content: ''; position: absolute; bottom: 0; left: 0; width: 0; height: 1px; background: var(--cyan); transition: width 0.3s; box-shadow: 0 0 8px var(--cyan); }
    .nav-link:hover, .nav-link.active { color: var(--cyan); }
    .nav-link:hover::after, .nav-link.active::after { width: 100%; }
    .section-title { font-family: 'Orbitron', monospace; font-size: clamp(1.8rem, 4vw, 3rem); font-weight: 700; text-transform: uppercase; letter-spacing: 4px; }
    .cyber-input { width: 100%; background: rgba(0,245,255,0.03); border: 1px solid rgba(0,245,255,0.2); color: var(--text); padding: 14px 18px; font-family: 'Rajdhani', sans-serif; font-size: 16px; outline: none; transition: all 0.3s; }
    .cyber-input:focus { border-color: var(--cyan); box-shadow: 0 0 15px rgba(0,245,255,0.2); }
    .cyber-input::placeholder { color: var(--muted); }
    .tag { display: inline-block; font-family: 'Share Tech Mono', monospace; font-size: 11px; letter-spacing: 1px; padding: 4px 12px; border: 1px solid; }
    .tag-cyan { border-color: var(--cyan); color: var(--cyan); }
    .tag-purple { border-color: var(--purple); color: var(--purple); }
    .tag-pink { border-color: var(--pink); color: var(--pink); }
    .corner-decoration { position: relative; }
    .corner-decoration::before, .corner-decoration::after { content: ''; position: absolute; width: 16px; height: 16px; border-color: var(--cyan); border-style: solid; }
    .corner-decoration::before { top: -1px; left: -1px; border-width: 2px 0 0 2px; }
    .corner-decoration::after { bottom: -1px; right: -1px; border-width: 0 2px 2px 0; }
    @keyframes pulse-glow { 0%,100%{opacity:1} 50%{opacity:0.5} }
    @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
    @keyframes flicker { 0%,100%{opacity:1} 92%{opacity:1} 93%{opacity:0.4} 94%{opacity:1} 96%{opacity:0.6} 97%{opacity:1} }
    @keyframes slide-up { from{opacity:0;transform:translateY(40px)} to{opacity:1;transform:translateY(0)} }
    @keyframes slide-from-right { from{opacity:0;transform:translateX(140px)} to{opacity:1;transform:translateX(0)} }
    .animate-slide-up { animation: slide-up 0.8s ease forwards; }
    .animate-slide-right { animation: slide-from-right 1s cubic-bezier(0.22,1,0.36,1) forwards; opacity:0; }
    .animate-float { animation: float 4s ease-in-out infinite; }
    .animate-flicker { animation: flicker 4s infinite; }
    .animate-pulse-glow { animation: pulse-glow 2s ease-in-out infinite; }
    .cyber-input select, select.cyber-input option { background: #0d0d1a; color: #e0e0ff; }
    @media (max-width: 768px) { .hide-mobile { display: none !important; } }
    @media (min-width: 769px) { .hide-desktop { display: none !important; } }
  `}</style>
);

// ─── Particle Canvas ──────────────────────────────────────────────────────────
const ParticleCanvas = () => {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); let animId;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize(); window.addEventListener("resize", resize);
    const particles = Array.from({ length: 80 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.5 + 0.5,
      color: Math.random() > 0.6 ? "#00f5ff" : Math.random() > 0.5 ? "#8a2be2" : "#ff2d78",
      alpha: Math.random() * 0.6 + 0.2,
    }));
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "rgba(0,245,255,0.04)"; ctx.lineWidth = 0.5;
      for (let x = 0; x < canvas.width; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke(); }
      for (let y = 0; y < canvas.height; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke(); }
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x, dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          if (dist < 120) { ctx.strokeStyle = `rgba(0,245,255,${0.08*(1-dist/120)})`; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(particles[i].x, particles[i].y); ctx.lineTo(particles[j].x, particles[j].y); ctx.stroke(); }
        }
      }
      particles.forEach(p => {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
        ctx.fillStyle = p.color; ctx.globalAlpha = p.alpha; ctx.fill(); ctx.globalAlpha = 1;
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      });
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }} />;
};

// ─── Typing Hook ──────────────────────────────────────────────────────────────
const useTyping = (texts, speed = 80, pause = 2200) => {
  const [display, setDisplay] = useState("");
  const [idx, setIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);
  useEffect(() => {
    const current = texts[idx];
    const timeout = setTimeout(() => {
      if (!deleting) {
        setDisplay(current.slice(0, charIdx + 1));
        if (charIdx + 1 === current.length) setTimeout(() => setDeleting(true), pause);
        else setCharIdx(c => c + 1);
      } else {
        setDisplay(current.slice(0, charIdx - 1));
        if (charIdx - 1 === 0) { setDeleting(false); setIdx(i => (i+1) % texts.length); setCharIdx(0); }
        else setCharIdx(c => c - 1);
      }
    }, deleting ? speed/2 : speed);
    return () => clearTimeout(timeout);
  }, [charIdx, deleting, idx, texts, speed, pause]);
  return display;
};

// ─── Counter ──────────────────────────────────────────────────────────────────
const Counter = ({ end, suffix = "" }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null); const started = useRef(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) {
        started.current = true;
        const start = Date.now();
        const tick = () => {
          const p = Math.min((Date.now() - start) / 2000, 1);
          setCount(Math.round((1 - Math.pow(1-p, 3)) * end));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [end]);
  return <span ref={ref}>{count}{suffix}</span>;
};

// ─── useReveal ────────────────────────────────────────────────────────────────
const useReveal = () => {
  const ref = useRef(null); const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } }, { threshold: 0.15 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return [ref, visible];
};

// ─── Spinner ──────────────────────────────────────────────────────────────────
const Spinner = () => (
  <div style={{ textAlign: "center", padding: "60px 0" }}>
    <div className="font-mono animate-pulse-glow" style={{ color: "var(--cyan)", fontSize: 14, letterSpacing: 3 }}>&gt; LOADING...</div>
  </div>
);

// ─── Navbar ───────────────────────────────────────────────────────────────────
const Navbar = ({ page, setPage, setShowAuth, setAdminMode }) => {
  const { user, logout, isLoggedIn, isAdmin } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const links = ["Home","About","Events","Resources","Gallery","Contact"];

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const navigate = (p) => { setPage(p); setMobileOpen(false); window.scrollTo(0,0); };

  return (
    <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 1000, background: scrolled ? "rgba(10,10,15,0.95)" : "transparent", borderBottom: scrolled ? "1px solid rgba(0,245,255,0.1)" : "none", backdropFilter: scrolled ? "blur(20px)" : "none", transition: "all 0.4s", padding: "0 5%" }}>
      <div style={{ maxWidth: 1400, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 72 }}>

        <button onClick={() => navigate("Home")} style={{ background: "none", border: "none", cursor: "pointer" }}>
          <span className="font-orbitron glow-cyan" style={{ fontSize: 22, fontWeight: 900, color: "var(--cyan)", letterSpacing: 4 }}>CYPHER</span>
          <span className="font-mono" style={{ fontSize: 10, color: "var(--muted)", display: "block", letterSpacing: 2, marginTop: -4 }}>&gt; CYBERSECURITY CLUB</span>
        </button>

        <div className="hide-mobile" style={{ display: "flex", gap: 28, alignItems: "center" }}>
          {links.map(l => <button key={l} className={`nav-link ${page===l?"active":""}`} onClick={() => navigate(l)}>{l}</button>)}

          {isLoggedIn ? (
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              {/* Admin Panel Button — only for admins */}
              {isAdmin && (
                <button
                  onClick={() => setAdminMode(true)}
                  style={{ background: "rgba(255,45,120,0.1)", border: "1px solid #ff2d78", color: "#ff2d78", fontFamily: "Orbitron,monospace", fontSize: 9, letterSpacing: 1.5, padding: "7px 14px", cursor: "pointer", textTransform: "uppercase", transition: "all 0.3s" }}
                  onMouseEnter={e => { e.currentTarget.style.background="#ff2d78"; e.currentTarget.style.color="#fff"; }}
                  onMouseLeave={e => { e.currentTarget.style.background="rgba(255,45,120,0.1)"; e.currentTarget.style.color="#ff2d78"; }}
                >
                  ⚙ Admin
                </button>
              )}
              <div style={{ textAlign: "right" }}>
                <div className="font-orbitron" style={{ fontSize: 10, color: "var(--cyan)", letterSpacing: 1 }}>{user.full_name}</div>
                <div className="font-mono" style={{ fontSize: 9, color: isAdmin ? "#ff2d78" : "var(--muted)", textTransform: "uppercase" }}>{user.role}</div>
              </div>
              <button className="btn-purple" style={{ padding: "8px 20px", fontSize: 10 }} onClick={logout}>Logout</button>
            </div>
          ) : (
            <button className="btn-cyan" style={{ padding: "8px 20px", fontSize: 10 }} onClick={() => setShowAuth(true)}>Login</button>
          )}
        </div>

        <button className="hide-desktop" onClick={() => setMobileOpen(m => !m)} style={{ background: "none", border: "1px solid var(--border)", color: "var(--cyan)", padding: "8px 12px", cursor: "pointer", fontFamily: "monospace" }}>
          {mobileOpen ? "✕" : "☰"}
        </button>
      </div>

      {mobileOpen && (
        <div style={{ background: "rgba(10,10,15,0.98)", borderTop: "1px solid var(--border)", padding: "20px 5%" }}>
          {links.map(l => <button key={l} className="nav-link" onClick={() => navigate(l)} style={{ display: "block", marginBottom: 20, fontSize: 14 }}>{l}</button>)}
          {isLoggedIn ? (
            <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
              {isAdmin && <button onClick={() => { setAdminMode(true); setMobileOpen(false); }} style={{ background:"rgba(255,45,120,0.1)", border:"1px solid #ff2d78", color:"#ff2d78", fontFamily:"Orbitron,monospace", fontSize:10, padding:"10px", cursor:"pointer" }}>⚙ Admin Panel</button>}
              <button className="btn-purple" style={{ fontSize: 11 }} onClick={logout}>Logout</button>
            </div>
          ) : (
            <button className="btn-cyan" style={{ fontSize: 11 }} onClick={() => { setShowAuth(true); setMobileOpen(false); }}>Login / Register</button>
          )}
        </div>
      )}
    </nav>
  );
};

// ─── Footer ───────────────────────────────────────────────────────────────────
const Footer = ({ setPage }) => (
  <footer style={{ background: "rgba(5,5,12,0.95)", borderTop: "1px solid var(--border)", padding: "60px 5% 30px" }}>
    <div style={{ maxWidth: 1400, margin: "0 auto" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 40, marginBottom: 40 }}>
        <div>
          <div className="font-orbitron glow-cyan" style={{ fontSize: 20, fontWeight: 900, color: "var(--cyan)", marginBottom: 12 }}>CYPHER</div>
          <p className="font-mono" style={{ color: "var(--muted)", fontSize: 13, lineHeight: 1.8 }}>Marathwada Mitra Mandal's<br/>College of Engineering<br/>Karvenagar, Pune, Maharashtra</p>
        </div>
        <div>
          <div className="font-orbitron" style={{ fontSize: 12, color: "var(--cyan)", marginBottom: 16, letterSpacing: 2 }}>QUICK LINKS</div>
          {["Home","About","Events","Resources","Gallery","Contact"].map(l => (
            <button key={l} onClick={() => { setPage(l); window.scrollTo(0,0); }} style={{ display: "block", background: "none", border: "none", color: "var(--muted)", cursor: "pointer", fontFamily: "Rajdhani", fontSize: 15, marginBottom: 8, textAlign: "left", transition: "color 0.2s" }} onMouseEnter={e => e.target.style.color="var(--cyan)"} onMouseLeave={e => e.target.style.color="var(--muted)"}>{l}</button>
          ))}
        </div>
        <div>
          <div className="font-orbitron" style={{ fontSize: 12, color: "var(--cyan)", marginBottom: 16, letterSpacing: 2 }}>CONNECT</div>
          {[
            { icon: "📸", label: "@cypher_mmcoe", href: "https://www.instagram.com/cypher_mmcoe?igsh=MWh0eDJtcTdjYmt1OA==", color: "#ff2d78" },
            { icon: "💼", label: "Cypher Club MMCOE", href: "https://www.linkedin.com/company/cybersecurity-club-ainds-mmcoe/", color: "#0077b5" },
            { icon: "✉️", label: "cybersecclub.ainds@mmcoe.edu.in", href: "mailto:cybersecclub.ainds@mmcoe.edu.in", color: "var(--cyan)" },
            { icon: "🏫", label: "mmcoe@mmcoe.edu.in", href: "mailto:mmcoe@mmcoe.edu.in", color: "var(--purple)" },
          ].map((s, i) => (
            <a key={i} href={s.href} target={s.href.startsWith("mailto") ? "_self" : "_blank"} rel="noopener noreferrer"
              style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--muted)", fontFamily: "Share Tech Mono", fontSize: 12, marginBottom: 10, textDecoration: "none", transition: "color 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.color = s.color}
              onMouseLeave={e => e.currentTarget.style.color = "var(--muted)"}
            >
              <span style={{ fontSize: 14 }}>{s.icon}</span> {s.label}
            </a>
          ))}
        </div>
        <div>
          <div className="font-orbitron" style={{ fontSize: 12, color: "var(--cyan)", marginBottom: 16, letterSpacing: 2 }}>STATUS</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <div className="animate-pulse-glow" style={{ width: 8, height: 8, borderRadius: "50%", background: "#00ff88" }} />
            <span className="font-mono" style={{ color: "#00ff88", fontSize: 12 }}>SYSTEMS ONLINE</span>
          </div>
          <div className="font-mono" style={{ color: "var(--muted)", fontSize: 11, lineHeight: 2.2 }}>
            &gt; Club: ACTIVE<br/>&gt; Season: 2024-25<br/>&gt; Location: Karvenagar, Pune
          </div>
        </div>
      </div>
      <div style={{ borderTop: "1px solid var(--border)", paddingTop: 24, textAlign: "center" }}>
        <p className="font-mono" style={{ color: "var(--muted)", fontSize: 12 }}>© 2025 CYPHER – Cybersecurity Club of MMCOE &nbsp;|&nbsp; Decode. Defend. Dominate.</p>
      </div>
    </div>
  </footer>
);

// ─── HOME PAGE ────────────────────────────────────────────────────────────────
const HomePage = ({ setPage, setShowAuth }) => {
  const { isLoggedIn } = useAuth();
  const typed = useTyping(["Decode. Defend. Dominate.", "Hack the Planet. Ethically.", "Secure the Future.", "Break. Build. Repeat.", "Think Like a Hacker.", "Defend Like a Pro."]);
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState({ members: 0, events: 0 });
  const [ref1, v1] = useReveal();
  const [ref2, v2] = useReveal();
  const [ref3, v3] = useReveal();

  useEffect(() => {
    eventsAPI.getAll({ status: "UPCOMING", limit: 3 })
      .then(r => setEvents(r.data.data.events))
      .catch(() => {});
  }, []);

  const whyCards = [
    { icon: "⚡", title: "Ethical Hacking", desc: "Master penetration testing, vulnerability assessment, and responsible disclosure.", color: "var(--cyan)" },
    { icon: "🔬", title: "Workshops", desc: "Hands-on sessions covering web security, malware analysis, and network forensics.", color: "var(--purple)" },
    { icon: "🏆", title: "CTF Competitions", desc: "Compete in Capture The Flag events locally and globally. Build your portfolio.", color: "var(--pink)" },
    { icon: "🌐", title: "Community", desc: "A tight-knit crew of security enthusiasts, mentors, alumni, and professionals.", color: "#ffd700" },
  ];

  const statCards = [
    { label: "Active Members", value: 200, suffix: "+" },
    { label: "Events Hosted",  value: 45,  suffix: "+" },
    { label: "Workshops Done", value: 30,  suffix: "+" },
    { label: "CTF Wins",       value: 12,  suffix: "" },
  ];

  return (
    <div style={{ position: "relative" }}>
      {/* Hero */}
      <section style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "120px 5% 80px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "30%", left: "50%", transform: "translate(-50%,-50%)", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(138,43,226,0.12) 0%, transparent 70%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 900, textAlign: "center", position: "relative", zIndex: 1 }}>
          <div className="font-mono animate-slide-up" style={{ color: "var(--cyan)", fontSize: 13, letterSpacing: 4, marginBottom: 24, opacity: 0.8 }}>&gt; INITIALIZING CYPHER PROTOCOL...</div>
          <h1 className="font-orbitron animate-flicker" style={{ fontSize: "clamp(3.5rem,12vw,8rem)", fontWeight: 900, color: "var(--cyan)", lineHeight: 1, marginBottom: 8 }}>CYPHER</h1>
          <div className="animate-slide-right" style={{ fontSize: "clamp(0.7rem,1.5vw,0.95rem)", fontFamily: "Orbitron", letterSpacing: 4, color: "var(--purple)", marginBottom: 40, textTransform: "uppercase", textShadow: "0 0 10px rgba(138,43,226,0.7), 0 0 30px rgba(138,43,226,0.3)" }}>Cybersecurity Club of MMCOE</div>
          <div style={{ height: 50, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 48 }}>
            <span className="font-mono glow-cyan" style={{ fontSize: "clamp(1rem,2.5vw,1.4rem)", color: "var(--cyan)" }}>
              {typed}<span className="animate-pulse-glow" style={{ color: "var(--cyan)" }}>_</span>
            </span>
          </div>
          <div style={{ display: "flex", gap: 20, justifyContent: "center", flexWrap: "wrap" }}>
            {isLoggedIn
              ? <button className="btn-cyan" onClick={() => { setPage("Events"); window.scrollTo(0,0); }}>View Events</button>
              : <button className="btn-cyan" onClick={() => setShowAuth(true)}>Join Now</button>
            }
            <button className="btn-purple" onClick={() => { setPage("Events"); window.scrollTo(0,0); }}>Explore Events</button>
          </div>
        </div>
      </section>

      {/* Why Join */}
      <section ref={ref1} style={{ padding: "100px 5%", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <div className="font-mono" style={{ color: "var(--purple)", fontSize: 12, letterSpacing: 4, marginBottom: 12 }}>&gt; WHY.JOIN(CYPHER)</div>
            <h2 className="section-title">Why <span style={{ color: "var(--cyan)" }}>Join</span> Us?</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px,1fr))", gap: 24 }}>
            {whyCards.map((c, i) => (
              <div key={i} className="card-glow corner-decoration" style={{ padding: 32, borderRadius: 4, opacity: v1?1:0, transform: v1?"translateY(0)":"translateY(40px)", transition: `all 0.6s ease ${i*0.15}s` }}>
                <div style={{ fontSize: 36, marginBottom: 16 }}>{c.icon}</div>
                <h3 className="font-orbitron" style={{ fontSize: 14, color: c.color, letterSpacing: 2, marginBottom: 12 }}>{c.title}</h3>
                <p style={{ color: "var(--muted)", lineHeight: 1.7, fontSize: 15 }}>{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Events – LIVE from API */}
      <section ref={ref2} style={{ padding: "100px 5%", background: "rgba(13,13,26,0.6)", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 48, flexWrap: "wrap", gap: 16 }}>
            <div>
              <div className="font-mono" style={{ color: "var(--cyan)", fontSize: 12, letterSpacing: 4, marginBottom: 8 }}>&gt; EVENTS.UPCOMING() // LIVE</div>
              <h2 className="section-title">Upcoming <span style={{ color: "var(--purple)" }}>Events</span></h2>
            </div>
            <button className="btn-cyan" style={{ fontSize: 11 }} onClick={() => { setPage("Events"); window.scrollTo(0,0); }}>View All</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px,1fr))", gap: 24 }}>
            {events.length === 0
              ? <div className="font-mono" style={{ color: "var(--muted)", fontSize: 13 }}>&gt; No upcoming events found. Check back soon.</div>
              : events.map((ev, i) => (
                <div key={ev.id} className="card-glow" style={{ padding: 28, borderRadius: 4, opacity: v2?1:0, transform: v2?"translateY(0)":"translateY(40px)", transition: `all 0.6s ease ${i*0.2}s` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <span className={`tag tag-${ev.type==="CTF"?"cyan":ev.type==="LECTURE"?"pink":"purple"}`}>{ev.type}</span>
                    <span className="font-mono" style={{ fontSize: 11, color: "var(--muted)" }}>{new Date(ev.event_date).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })}</span>
                  </div>
                  <h3 className="font-orbitron" style={{ fontSize: 14, color: "var(--text)", marginBottom: 10, letterSpacing: 1 }}>{ev.title}</h3>
                  <p style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.7, marginBottom: 20 }}>{ev.description}</p>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span className="font-mono" style={{ fontSize: 11, color: ev.reg_open?"#00ff88":"var(--muted)" }}>
                      {ev.reg_open ? "REG: OPEN" : "REG: CLOSED"}
                    </span>
                    <button className="btn-purple" style={{ fontSize: 10, padding: "8px 20px" }} onClick={() => { setPage("Events"); window.scrollTo(0,0); }}>Details</button>
                  </div>
                </div>
              ))
            }
          </div>
        </div>
      </section>

      {/* Stats */}
      <section ref={ref3} style={{ padding: "100px 5%", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 1000, margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px,1fr))", gap: 24 }}>
            {statCards.map((s, i) => (
              <div key={i} className="card-glow corner-decoration" style={{ padding: 32, textAlign: "center", borderRadius: 4, opacity: v3?1:0, transition: `all 0.6s ease ${i*0.15}s` }}>
                <div className="font-orbitron glow-cyan" style={{ fontSize: 44, fontWeight: 900, color: "var(--cyan)", marginBottom: 8 }}>
                  {v3 ? <Counter end={s.value} suffix={s.suffix} /> : "0"}
                </div>
                <div className="font-mono" style={{ fontSize: 11, color: "var(--muted)", letterSpacing: 2 }}>{s.label.toUpperCase()}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: "120px 5%", textAlign: "center", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 700, margin: "0 auto" }}>
          <div className="font-mono" style={{ color: "var(--cyan)", fontSize: 12, letterSpacing: 4, marginBottom: 20 }}>&gt; ACCESS.GRANT_REQUEST()</div>
          <h2 className="section-title" style={{ marginBottom: 20 }}>Ready to <span className="glow-cyan" style={{ color: "var(--cyan)" }}>Hack</span> the Future?</h2>
          <p style={{ color: "var(--muted)", fontSize: 18, marginBottom: 48, lineHeight: 1.8 }}>Join CYPHER and get access to exclusive workshops, CTFs, mentorships and a community that speaks your language.</p>
          {isLoggedIn
            ? <button className="btn-cyan" style={{ fontSize: 13, padding: "16px 48px" }} onClick={() => { setPage("Events"); window.scrollTo(0,0); }}>Browse Events</button>
            : <button className="btn-cyan" style={{ fontSize: 13, padding: "16px 48px" }} onClick={() => setShowAuth(true)}>Request Access</button>
          }
        </div>
      </section>
    </div>
  );
};

// ─── EVENTS PAGE – Live from API ──────────────────────────────────────────────
const EventsPage = () => {
  const { isLoggedIn } = useAuth();
  const [events,  setEvents]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState("ALL");
  const [feedback, setFeedback] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = filter !== "ALL" ? { type: filter } : {};
      const r = await eventsAPI.getAll(params);
      setEvents(r.data.data.events);
    } catch { setEvents([]); }
    finally { setLoading(false); }
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const handleRegister = async (ev) => {
    try {
      await eventsAPI.register(ev.id);
      setFeedback(p => ({ ...p, [ev.id]: { type: "success", msg: "Registered!" } }));
      load();
    } catch (err) {
      setFeedback(p => ({ ...p, [ev.id]: { type: "error", msg: err.response?.data?.message || "Failed." } }));
    }
  };

  const types = ["ALL","CTF","WORKSHOP","LECTURE","HACKATHON"];

  return (
    <div style={{ padding: "120px 5% 80px", position: "relative", zIndex: 1 }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 60 }}>
          <div className="font-mono" style={{ color: "var(--cyan)", fontSize: 12, letterSpacing: 4, marginBottom: 12 }}>&gt; EVENTS.LOAD() // LIVE DATA</div>
          <h1 className="section-title">Club <span style={{ color: "var(--cyan)" }}>Events</span></h1>
        </div>
        <div style={{ display: "flex", gap: 12, marginBottom: 48, flexWrap: "wrap", justifyContent: "center" }}>
          {types.map(t => (
            <button key={t} onClick={() => setFilter(t)} style={{ background: filter===t?"var(--cyan)":"transparent", border: "1px solid "+(filter===t?"var(--cyan)":"rgba(0,245,255,0.3)"), color: filter===t?"var(--bg)":"var(--muted)", fontFamily: "Orbitron", fontSize: 11, letterSpacing: 2, padding: "10px 24px", cursor: "pointer", transition: "all 0.3s" }}>{t}</button>
          ))}
        </div>
        {loading ? <Spinner /> : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px,1fr))", gap: 24 }}>
            {events.length === 0
              ? <div className="font-mono" style={{ color: "var(--muted)" }}>&gt; No events found.</div>
              : events.map(ev => (
                <div key={ev.id} className="card-glow" style={{ padding: 28, borderRadius: 4, position: "relative" }}>
                  {ev.status === "UPCOMING" && (
                    <div style={{ position: "absolute", top: 16, right: 16, background: "rgba(0,255,136,0.1)", border: "1px solid #00ff88", color: "#00ff88", fontFamily: "Share Tech Mono", fontSize: 10, padding: "3px 10px" }}>UPCOMING</div>
                  )}
                  <div style={{ marginBottom: 16 }}>
                    <span className={`tag tag-${ev.type==="CTF"?"cyan":ev.type==="LECTURE"?"pink":"purple"}`}>{ev.type}</span>
                  </div>
                  <h3 className="font-orbitron" style={{ fontSize: 14, color: "var(--text)", marginBottom: 8, letterSpacing: 1 }}>{ev.title}</h3>
                  <div className="font-mono" style={{ color: "var(--muted)", fontSize: 12, marginBottom: 8 }}>
                    {new Date(ev.event_date).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                  </div>
                  {ev.venue && <div className="font-mono" style={{ color: "var(--muted)", fontSize: 11, marginBottom: 12 }}>📍 {ev.venue}</div>}
                  <p style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.7, marginBottom: 20 }}>{ev.description}</p>
                  {ev.max_seats && <div className="font-mono" style={{ fontSize: 11, color: "var(--muted)", marginBottom: 12 }}>Seats: {ev.registrations}/{ev.max_seats}</div>}

                  {feedback[ev.id] && (
                    <div style={{ background: feedback[ev.id].type==="success"?"rgba(0,255,136,0.1)":"rgba(255,45,120,0.1)", border: `1px solid ${feedback[ev.id].type==="success"?"#00ff88":"var(--pink)"}`, color: feedback[ev.id].type==="success"?"#00ff88":"var(--pink)", padding: "8px 12px", fontFamily: "Share Tech Mono", fontSize: 11, marginBottom: 12 }}>
                      {feedback[ev.id].msg}
                    </div>
                  )}

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span className="font-mono" style={{ fontSize: 11, color: ev.reg_open?"#00ff88":"var(--muted)" }}>
                      REG: {ev.reg_open ? "OPEN" : "CLOSED"}
                    </span>
                    {isLoggedIn && ev.reg_open && ev.status === "UPCOMING" && (
                      <button className="btn-cyan" style={{ fontSize: 10, padding: "8px 20px" }} onClick={() => handleRegister(ev)}>Register</button>
                    )}
                  </div>
                </div>
              ))
            }
          </div>
        )}
      </div>
    </div>
  );
};

// ─── RESOURCES PAGE – Live from API ──────────────────────────────────────────
const ResourcesPage = () => {
  const [resources, setResources] = useState([]);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    resourcesAPI.getAll()
      .then(r => setResources(r.data.data.resources))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const grouped = resources.reduce((acc, r) => {
    if (!acc[r.category]) acc[r.category] = [];
    acc[r.category].push(r);
    return acc;
  }, {});

  const colors = { BEGINNER: "var(--cyan)", INTERMEDIATE: "var(--purple)", ADVANCED: "var(--pink)", TOOL: "#ffd700" };

  return (
    <div style={{ padding: "120px 5% 80px", position: "relative", zIndex: 1 }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 72 }}>
          <div className="font-mono" style={{ color: "var(--purple)", fontSize: 12, letterSpacing: 4, marginBottom: 12 }}>&gt; RESOURCES.INDEX() // LIVE DATA</div>
          <h1 className="section-title">Learning <span style={{ color: "var(--cyan)" }}>Resources</span></h1>
        </div>
        {loading ? <Spinner /> : (
          Object.entries(grouped).map(([cat, items]) => (
            <div key={cat} style={{ marginBottom: 64 }}>
              <div style={{ marginBottom: 28 }}>
                <div className="font-mono" style={{ color: colors[cat] || "var(--cyan)", fontSize: 11, letterSpacing: 3, marginBottom: 8 }}>&gt; LEVEL::{cat}</div>
                <h2 className="font-orbitron" style={{ fontSize: "clamp(1.2rem,2.5vw,1.8rem)", color: "var(--text)", letterSpacing: 2 }}>{cat.charAt(0)+cat.slice(1).toLowerCase()} Track</h2>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px,1fr))", gap: 20 }}>
                {items.map((item, i) => (
                  <div key={i} className="card-glow" style={{ padding: 24, borderRadius: 4 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                      <h3 className="font-orbitron" style={{ fontSize: 13, color: colors[cat] || "var(--cyan)", letterSpacing: 1 }}>{item.title}</h3>
                      {item.tag && <span style={{ fontFamily: "Share Tech Mono", fontSize: 9, color: colors[cat], border: `1px solid ${colors[cat]}`, padding: "2px 8px", letterSpacing: 1, flexShrink: 0, marginLeft: 8 }}>{item.tag}</span>}
                    </div>
                    <p style={{ color: "var(--muted)", fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>{item.description}</p>
                    {item.url && (
                      <a href={item.url} target="_blank" rel="noopener noreferrer" style={{ color: colors[cat], fontFamily: "Share Tech Mono", fontSize: 11, textDecoration: "none", letterSpacing: 1 }}>
                        &gt; OPEN LINK ↗
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// ─── GALLERY PAGE – Live from API ─────────────────────────────────────────────
const GalleryPage = () => {
  const [gallery,  setGallery]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [selected, setSelected] = useState(null);
  const colors = ["var(--cyan)","var(--purple)","var(--pink)","#ffd700","#00ff88"];

  useEffect(() => {
    galleryAPI.getAll()
      .then(r => setGallery(r.data.data.gallery))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ padding: "120px 5% 80px", position: "relative", zIndex: 1 }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 72 }}>
          <div className="font-mono" style={{ color: "var(--cyan)", fontSize: 12, letterSpacing: 4, marginBottom: 12 }}>&gt; GALLERY.RENDER() // LIVE DATA</div>
          <h1 className="section-title">Our <span style={{ color: "var(--purple)" }}>Gallery</span></h1>
        </div>
        {loading ? <Spinner /> : gallery.length === 0
          ? <div className="font-mono" style={{ color: "var(--muted)", textAlign: "center" }}>&gt; No gallery items yet.</div>
          : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px,1fr))", gap: 16 }}>
              {gallery.map((item, i) => {
                const color = colors[i % colors.length];
                return (
                  <div key={item.id} onClick={() => setSelected({ ...item, color })}
                    style={{ background: `linear-gradient(135deg, ${color}10, rgba(13,13,26,0.8))`, border: `1px solid ${color}30`, borderRadius: 4, padding: 24, cursor: "pointer", minHeight: 180, display: "flex", flexDirection: "column", justifyContent: "space-between", transition: "all 0.3s" }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = "scale(1.02)"; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = color+"30"; e.currentTarget.style.transform = "scale(1)"; }}
                  >
                    <div>
                      <div style={{ width: 32, height: 2, background: color, marginBottom: 16 }} />
                      <span className="font-mono" style={{ fontSize: 10, color, letterSpacing: 2 }}>IMG_{String(i+1).padStart(2,"0")}</span>
                    </div>
                    <div>
                      <h3 className="font-orbitron" style={{ fontSize: 14, color: "var(--text)", marginBottom: 8 }}>{item.title}</h3>
                      <p style={{ color: "var(--muted)", fontSize: 13 }}>{item.description}</p>
                      {item.event_title && <div className="font-mono" style={{ fontSize: 10, color, marginTop: 8 }}>{item.event_title}</div>}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        }
      </div>

      {selected && (
        <div onClick={() => setSelected(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, backdropFilter: "blur(10px)" }}>
          <div onClick={e => e.stopPropagation()} className="card-glow" style={{ maxWidth: 600, width: "100%", padding: 48, borderRadius: 4, border: `1px solid ${selected.color}60`, background: "rgba(10,10,20,0.95)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 24 }}>
              <span className="font-mono" style={{ color: selected.color, fontSize: 11 }}>GALLERY // {selected.title}</span>
              <button onClick={() => setSelected(null)} style={{ background: "none", border: "1px solid var(--border)", color: "var(--muted)", cursor: "pointer", padding: "4px 12px", fontFamily: "monospace" }}>✕</button>
            </div>
            <div style={{ height: 200, background: `linear-gradient(135deg, ${selected.color}15, transparent)`, border: `1px solid ${selected.color}30`, borderRadius: 4, marginBottom: 24, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span className="font-orbitron" style={{ color: selected.color, fontSize: 48, fontWeight: 900, opacity: 0.3 }}>IMG</span>
            </div>
            <h3 className="font-orbitron" style={{ fontSize: 18, color: "var(--text)", marginBottom: 12 }}>{selected.title}</h3>
            <p style={{ color: "var(--muted)", lineHeight: 1.8 }}>{selected.description}</p>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── CONTACT PAGE – Live from API ────────────────────────────────────────────
const ContactPage = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user?.full_name||"", email: user?.email||"", branch: user?.branch||"", message: "" });
  const [loading,   setLoading]   = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error,     setError]     = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError("");
    try {
      await contactAPI.submit(form);
      setSubmitted(true);
      setForm({ name:"", email:"", branch:"", message:"" });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send message.");
    } finally { setLoading(false); }
  };

  return (
    <div style={{ padding: "120px 5% 80px", position: "relative", zIndex: 1 }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 72 }}>
          <div className="font-mono" style={{ color: "var(--pink)", fontSize: 12, letterSpacing: 4, marginBottom: 12 }}>&gt; CONTACT.INIT()</div>
          <h1 className="section-title">Get In <span style={{ color: "var(--cyan)" }}>Touch</span></h1>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px,1fr))", gap: 48 }}>
          <div className="card-glow corner-decoration" style={{ padding: 40, borderRadius: 4 }}>
            <div className="font-orbitron" style={{ fontSize: 12, color: "var(--cyan)", letterSpacing: 2, marginBottom: 28 }}>SEND MESSAGE</div>
            {error && <div style={{ background: "rgba(255,45,120,0.1)", border: "1px solid var(--pink)", color: "var(--pink)", padding: "10px 14px", marginBottom: 16, fontFamily: "Share Tech Mono", fontSize: 12 }}>{error}</div>}
            {submitted ? (
              <div style={{ textAlign: "center", padding: "48px 0" }}>
                <div style={{ fontSize: 48, marginBottom: 20 }}>✓</div>
                <div className="font-orbitron glow-cyan" style={{ color: "var(--cyan)", fontSize: 14, letterSpacing: 2 }}>MESSAGE SENT</div>
                <p style={{ color: "var(--muted)", marginTop: 12 }}>We'll get back to you soon.</p>
                <button className="btn-cyan" style={{ marginTop: 20, fontSize: 11 }} onClick={() => setSubmitted(false)}>Send Another</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                {[{key:"name",label:"Full Name",placeholder:"Your name"},{key:"email",label:"Email",type:"email",placeholder:"your@email.com"}].map(f => (
                  <div key={f.key}>
                    <label className="font-mono" style={{ fontSize: 10, color: "var(--muted)", letterSpacing: 2, display: "block", marginBottom: 8 }}>{f.label.toUpperCase()}</label>
                    <input className="cyber-input" type={f.type||"text"} placeholder={f.placeholder} value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))} required />
                  </div>
                ))}
                <div>
                  <label className="font-mono" style={{ fontSize: 10, color: "var(--muted)", letterSpacing: 2, display: "block", marginBottom: 8 }}>BRANCH</label>
                  <select className="cyber-input" value={form.branch} onChange={e => setForm(p => ({ ...p, branch: e.target.value }))} required style={{ appearance: "none", cursor: "pointer", background: "#0d0d1a" }}>
                    <option value="" disabled>-- Select Your Branch --</option>
                    <option>Computer Engineering</option>
                    <option>Artificial Intelligence and Data Science</option>
                    <option>Mechanical Engineering</option>
                    <option>Electronics and Telecommunication</option>
                    <option>Information Technology</option>
                    <option>Electrical Engineering</option>
                  </select>
                </div>
                <div>
                  <label className="font-mono" style={{ fontSize: 10, color: "var(--muted)", letterSpacing: 2, display: "block", marginBottom: 8 }}>MESSAGE</label>
                  <textarea className="cyber-input" placeholder="Your message..." rows={5} value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} required style={{ resize: "vertical" }} />
                </div>
                <button type="submit" disabled={loading} className="btn-cyan" style={{ opacity: loading ? 0.6 : 1 }}>
                  {loading ? "Transmitting..." : "Transmit Message"}
                </button>
              </form>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {[
              { label: "Club Email",    value: "cybersecclub.ainds@mmcoe.edu.in", href: "mailto:cybersecclub.ainds@mmcoe.edu.in", color: "var(--cyan)"   },
              { label: "College Email", value: "mmcoe@mmcoe.edu.in",              href: "mailto:mmcoe@mmcoe.edu.in",              color: "var(--purple)" },
              { label: "Instagram",     value: "@cypher_mmcoe",                   href: "https://www.instagram.com/cypher_mmcoe?igsh=MWh0eDJtcTdjYmt1OA==", color: "var(--pink)" },
              { label: "LinkedIn",      value: "Cypher Club MMCOE",               href: "https://www.linkedin.com/company/cybersecurity-club-ainds-mmcoe/",  color: "#0077b5"    },
              { label: "Location",      value: "MMCOE, Karvenagar, Pune – 411052",href: null,                                     color: "var(--purple)" },
            ].map((item, i) => (
              <div key={i} className="card-glow" style={{ padding: 24, borderRadius: 4, transition: "border-color 0.3s" }}
                onMouseEnter={e => e.currentTarget.style.borderColor = item.color}
                onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(0,245,255,0.15)"}
              >
                <div className="font-mono" style={{ fontSize: 10, color: item.color, letterSpacing: 3, marginBottom: 6 }}>{item.label.toUpperCase()}</div>
                {item.href
                  ? <a href={item.href} target={item.href.startsWith("mailto") ? "_self" : "_blank"} rel="noopener noreferrer"
                      style={{ color: "var(--text)", fontSize: 14, textDecoration: "none", transition: "color 0.2s" }}
                      onMouseEnter={e => e.target.style.color = item.color}
                      onMouseLeave={e => e.target.style.color = "var(--text)"}
                    >{item.value} ↗</a>
                  : <div style={{ color: "var(--text)", fontSize: 14 }}>{item.value}</div>
                }
              </div>
            ))}
            <div className="card-glow" style={{ padding: 28, borderRadius: 4 }}>
              <div className="font-orbitron" style={{ fontSize: 11, color: "var(--cyan)", letterSpacing: 2, marginBottom: 16 }}>MEETING HOURS</div>
              <div className="font-mono" style={{ color: "var(--muted)", fontSize: 13, lineHeight: 2.2 }}>
                &gt; Wednesday: 5:00 PM – 7:00 PM<br/>
                &gt; Saturday: 10:00 AM – 1:00 PM<br/>
                &gt; Location: Room 204, CS Dept.<br/>
                &gt; Online: Discord Server
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── ABOUT PAGE ───────────────────────────────────────────────────────────────
const AboutPage = () => {
  const [ref1, v1] = useReveal();
  const team = [
    { name: "Arjun Sharma",    role: "President",       year: "BE Computer", initials: "AS", color: "var(--cyan)"   },
    { name: "Priya Kulkarni",  role: "Vice President",  year: "BE IT",       initials: "PK", color: "var(--purple)" },
    { name: "Rahul Deshmukh",  role: "Technical Lead",  year: "TE Computer", initials: "RD", color: "var(--pink)"   },
    { name: "Sneha Patil",     role: "CTF Captain",     year: "TE IT",       initials: "SP", color: "#ffd700"       },
    { name: "Karan Joshi",     role: "Workshop Lead",   year: "SE Computer", initials: "KJ", color: "var(--cyan)"   },
    { name: "Ananya Mehta",    role: "Events Manager",  year: "TE ENTC",     initials: "AM", color: "var(--purple)" },
  ];
  const learn = ["Penetration Testing & Ethical Hacking","Web Application Security (OWASP Top 10)","Network Security & Protocol Analysis","Digital Forensics & Incident Response","Malware Analysis & Reverse Engineering","Cryptography & Steganography","OSINT & Social Engineering","Cloud & DevSecOps Practices"];

  return (
    <div style={{ padding: "120px 5% 80px", position: "relative", zIndex: 1 }}>
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 80 }}>
          <div className="font-mono" style={{ color: "var(--purple)", fontSize: 12, letterSpacing: 4, marginBottom: 12 }}>&gt; ABOUT.CYPHER</div>
          <h1 className="section-title">About <span style={{ color: "var(--cyan)" }}>Us</span></h1>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px,1fr))", gap: 40, marginBottom: 80 }}>
          <div className="card-glow" style={{ padding: 36, borderRadius: 4 }}>
            <div className="font-orbitron" style={{ fontSize: 12, color: "var(--cyan)", letterSpacing: 2, marginBottom: 16 }}>WHO WE ARE</div>
            <p style={{ color: "var(--muted)", lineHeight: 1.9, fontSize: 16 }}>CYPHER is the official cybersecurity club of Marathwada Mitra Mandal's College of Engineering, Pune. We create an environment where curiosity drives learning and ethical hacking becomes a superpower.</p>
          </div>
          <div className="card-glow" style={{ padding: 36, borderRadius: 4, borderColor: "rgba(138,43,226,0.3)" }}>
            <div className="font-orbitron" style={{ fontSize: 12, color: "var(--purple)", letterSpacing: 2, marginBottom: 16 }}>OUR MISSION</div>
            <p style={{ color: "var(--muted)", lineHeight: 1.9, fontSize: 16 }}>To cultivate the next generation of cybersecurity professionals through hands-on education, real-world experience, and a collaborative community that pushes the boundaries of ethical hacking.</p>
          </div>
        </div>
        <div ref={ref1} style={{ marginBottom: 80 }}>
          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <h2 className="section-title" style={{ fontSize: "clamp(1.4rem,3vw,2.2rem)" }}>What You'll <span style={{ color: "var(--cyan)" }}>Learn</span></h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px,1fr))", gap: 16 }}>
            {learn.map((item, i) => (
              <div key={i} className="card-glow" style={{ padding: "16px 20px", display: "flex", alignItems: "center", gap: 14, borderRadius: 4, opacity: v1?1:0, transform: v1?"translateX(0)":"translateX(-20px)", transition: `all 0.5s ease ${i*0.08}s` }}>
                <div style={{ width: 8, height: 8, background: i%2===0?"var(--cyan)":"var(--purple)", transform: "rotate(45deg)", flexShrink: 0 }} />
                <span style={{ color: "var(--text)", fontSize: 14 }}>{item}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <h2 className="section-title" style={{ fontSize: "clamp(1.4rem,3vw,2.2rem)" }}>Meet the <span style={{ color: "var(--purple)" }}>Team</span></h2>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px,1fr))", gap: 24 }}>
          {team.map((m, i) => (
            <div key={i} className="card-glow" style={{ padding: 28, textAlign: "center", borderRadius: 4 }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", border: `2px solid ${m.color}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", boxShadow: `0 0 20px ${m.color}40` }}>
                <span className="font-orbitron" style={{ color: m.color, fontSize: 18, fontWeight: 700 }}>{m.initials}</span>
              </div>
              <h3 className="font-orbitron" style={{ fontSize: 13, color: "var(--text)", marginBottom: 8 }}>{m.name}</h3>
              <div style={{ color: m.color, fontSize: 13, marginBottom: 4 }}>{m.role}</div>
              <div className="font-mono" style={{ color: "var(--muted)", fontSize: 11 }}>{m.year}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── ROOT ─────────────────────────────────────────────────────────────────────
const AppInner = () => {
  const [page,      setPage]      = useState("Home");
  const [showAuth,  setShowAuth]  = useState(false);
  const [adminMode, setAdminMode] = useState(false);
  const { loading, isLoggedIn, isAdmin } = useAuth();

  // Auto-enter admin mode when admin logs in
  useEffect(() => {
    if (isLoggedIn && isAdmin) setAdminMode(true);
    if (!isLoggedIn) setAdminMode(false);
  }, [isLoggedIn, isAdmin]);

  const renderPage = () => {
    switch (page) {
      case "Home":      return <HomePage      setPage={setPage} setShowAuth={setShowAuth} />;
      case "About":     return <AboutPage />;
      case "Events":    return <EventsPage />;
      case "Resources": return <ResourcesPage />;
      case "Gallery":   return <GalleryPage />;
      case "Contact":   return <ContactPage />;
      default:          return <HomePage      setPage={setPage} setShowAuth={setShowAuth} />;
    }
  };

  if (loading) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0a0a0f" }}>
      <div>
        <div style={{ fontFamily:"Orbitron,monospace", fontSize: 32, color: "#00f5ff", textAlign: "center", marginBottom: 16, textShadow:"0 0 20px rgba(0,245,255,0.5)" }}>CYPHER</div>
        <div style={{ fontFamily:"Share Tech Mono,monospace", color: "#7070a0", fontSize: 13, letterSpacing: 3, textAlign: "center" }}>&gt; AUTHENTICATING...</div>
      </div>
    </div>
  );

  // Show admin dashboard if admin is logged in and in admin mode
  if (adminMode && isAdmin) {
    return <AdminDashboard onExit={() => setAdminMode(false)} />;
  }

  return (
    <>
      <ParticleCanvas />
      <Navbar page={page} setPage={setPage} setShowAuth={setShowAuth} setAdminMode={setAdminMode} />
      <main style={{ position: "relative", zIndex: 1 }}>{renderPage()}</main>
      <Footer setPage={setPage} />
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </>
  );
};

export default function App() {
  return (
    <>
      <GlobalStyles />
      <AuthProvider>
        <AppInner />
      </AuthProvider>
    </>
  );
}