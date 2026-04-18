// src/pages/AdminDashboard.jsx
// CYPHER Admin Dashboard — Full control panel for President/Admin role
// Features: Events CRUD, Gallery, Resources, Members, Registrations, Analytics

import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { eventsAPI, membersAPI, resourcesAPI, contactAPI, galleryAPI } from "../api/services";

// ─── Styles ───────────────────────────────────────────────────────────────────
const adminStyles = `
  .admin-wrap { min-height: 100vh; background: #0a0a0f; color: #e0e0ff; font-family: 'Rajdhani', sans-serif; }
  .admin-sidebar { position: fixed; top: 0; left: 0; width: 240px; height: 100vh; background: rgba(13,13,26,0.98); border-right: 1px solid rgba(0,245,255,0.1); z-index: 100; overflow-y: auto; }
  .admin-main { margin-left: 240px; padding: 32px; min-height: 100vh; }
  .sidebar-logo { padding: 24px 20px 20px; border-bottom: 1px solid rgba(0,245,255,0.1); }
  .sidebar-nav { padding: 16px 0; }
  .nav-item { display: flex; align-items: center; gap: 12px; padding: 12px 20px; cursor: pointer; transition: all 0.2s; border: none; background: none; width: 100%; text-align: left; color: #7070a0; font-family: 'Orbitron', monospace; font-size: 11px; letter-spacing: 1.5px; text-transform: uppercase; }
  .nav-item:hover { color: #00f5ff; background: rgba(0,245,255,0.05); }
  .nav-item.active { color: #00f5ff; background: rgba(0,245,255,0.08); border-right: 2px solid #00f5ff; }
  .nav-icon { font-size: 16px; width: 20px; text-align: center; }
  .admin-card { background: rgba(13,13,26,0.85); border: 1px solid rgba(0,245,255,0.12); padding: 24px; border-radius: 4px; margin-bottom: 20px; }
  .admin-card:hover { border-color: rgba(0,245,255,0.25); }
  .stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px,1fr)); gap: 16px; margin-bottom: 28px; }
  .stat-card { background: rgba(13,13,26,0.85); border: 1px solid rgba(0,245,255,0.12); padding: 20px; border-radius: 4px; text-align: center; }
  .stat-val { font-family: 'Orbitron', monospace; font-size: 32px; font-weight: 900; color: #00f5ff; text-shadow: 0 0 15px rgba(0,245,255,0.4); }
  .stat-label { font-family: 'Share Tech Mono', monospace; font-size: 11px; color: #7070a0; letter-spacing: 2px; margin-top: 6px; text-transform: uppercase; }
  .page-title { font-family: 'Orbitron', monospace; font-size: 20px; font-weight: 700; color: #00f5ff; letter-spacing: 3px; margin-bottom: 24px; text-transform: uppercase; }
  .btn { padding: 10px 20px; border: none; cursor: pointer; font-family: 'Orbitron', monospace; font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase; transition: all 0.2s; border-radius: 2px; }
  .btn-primary { background: #00f5ff; color: #0a0a0f; }
  .btn-primary:hover { box-shadow: 0 0 20px rgba(0,245,255,0.4); }
  .btn-danger { background: rgba(255,45,120,0.15); border: 1px solid #ff2d78; color: #ff2d78; }
  .btn-danger:hover { background: #ff2d78; color: #fff; }
  .btn-warning { background: rgba(255,180,0,0.15); border: 1px solid #ffb400; color: #ffb400; }
  .btn-warning:hover { background: #ffb400; color: #0a0a0f; }
  .btn-ghost { background: transparent; border: 1px solid rgba(0,245,255,0.3); color: #7070a0; }
  .btn-ghost:hover { border-color: #00f5ff; color: #00f5ff; }
  .cyber-table { width: 100%; border-collapse: collapse; }
  .cyber-table th { font-family: 'Orbitron', monospace; font-size: 10px; letter-spacing: 2px; color: #7070a0; text-transform: uppercase; padding: 12px 16px; text-align: left; border-bottom: 1px solid rgba(0,245,255,0.1); }
  .cyber-table td { padding: 14px 16px; border-bottom: 1px solid rgba(0,245,255,0.06); color: #e0e0ff; font-size: 14px; vertical-align: middle; }
  .cyber-table tr:hover td { background: rgba(0,245,255,0.03); }
  .cyber-input { width: 100%; background: rgba(0,245,255,0.03); border: 1px solid rgba(0,245,255,0.2); color: #e0e0ff; padding: 12px 14px; font-family: 'Rajdhani', sans-serif; font-size: 15px; outline: none; transition: border-color 0.3s; box-sizing: border-box; border-radius: 2px; }
  .cyber-input:focus { border-color: #00f5ff; box-shadow: 0 0 10px rgba(0,245,255,0.15); }
  .cyber-input::placeholder { color: #7070a0; }
  .form-group { margin-bottom: 16px; }
  .form-label { font-family: 'Share Tech Mono', monospace; font-size: 10px; color: #7070a0; letter-spacing: 2px; display: block; margin-bottom: 6px; text-transform: uppercase; }
  .badge { display: inline-block; padding: 3px 10px; border-radius: 2px; font-family: 'Share Tech Mono', monospace; font-size: 10px; letter-spacing: 1px; }
  .badge-green  { background: rgba(0,255,136,0.1); color: #00ff88; border: 1px solid #00ff88; }
  .badge-red    { background: rgba(255,45,120,0.1); color: #ff2d78; border: 1px solid #ff2d78; }
  .badge-cyan   { background: rgba(0,245,255,0.1); color: #00f5ff; border: 1px solid #00f5ff; }
  .badge-purple { background: rgba(138,43,226,0.1); color: #8a2be2; border: 1px solid #8a2be2; }
  .badge-yellow { background: rgba(255,180,0,0.1); color: #ffb400; border: 1px solid #ffb400; }
  .modal-bg { position: fixed; inset: 0; background: rgba(0,0,0,0.85); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; backdrop-filter: blur(8px); overflow-y: auto; }
  .modal-box { background: rgba(10,10,20,0.98); border: 1px solid rgba(0,245,255,0.25); padding: 32px; width: 100%; max-width: 560px; border-radius: 4px; margin: auto; }
  .alert { padding: 10px 16px; border-radius: 2px; font-family: 'Share Tech Mono', monospace; font-size: 12px; margin-bottom: 16px; }
  .alert-error   { background: rgba(255,45,120,0.1); border: 1px solid #ff2d78; color: #ff2d78; }
  .alert-success { background: rgba(0,245,255,0.1); border: 1px solid #00f5ff; color: #00f5ff; }
  .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; flex-wrap: wrap; gap: 12px; }
  @media (max-width: 768px) {
    .admin-sidebar { width: 100%; height: auto; position: relative; }
    .admin-main { margin-left: 0; padding: 16px; }
    .sidebar-nav { display: flex; overflow-x: auto; padding: 8px; }
    .nav-item { white-space: nowrap; border-right: none !important; border-bottom: 2px solid transparent; }
    .nav-item.active { border-bottom: 2px solid #00f5ff; background: none; }
  }
`;

// ─── Helpers ──────────────────────────────────────────────────────────────────
const BRANCHES = [
  "Computer Engineering", "Artificial Intelligence and Data Science",
  "Mechanical Engineering", "Electronics and Telecommunication",
  "Information Technology", "Electrical Engineering",
  "Civil Engineering", "Chemical Engineering",
];

const fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";
const fmtDateTime = (d) => d ? new Date(d).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "—";

// ─── Confirm Dialog ───────────────────────────────────────────────────────────
const Confirm = ({ msg, onYes, onNo }) => (
  <div className="modal-bg" onClick={onNo}>
    <div className="modal-box" style={{ maxWidth: 400 }} onClick={e => e.stopPropagation()}>
      <div style={{ fontFamily: "Orbitron,monospace", fontSize: 14, color: "#ff2d78", marginBottom: 16, letterSpacing: 2 }}>⚠ CONFIRM ACTION</div>
      <p style={{ color: "#e0e0ff", marginBottom: 24, lineHeight: 1.7 }}>{msg}</p>
      <div style={{ display: "flex", gap: 12 }}>
        <button className="btn btn-danger" onClick={onYes}>Yes, Delete</button>
        <button className="btn btn-ghost" onClick={onNo}>Cancel</button>
      </div>
    </div>
  </div>
);

// ─── ANALYTICS / HOME ─────────────────────────────────────────────────────────
const AnalyticsPanel = () => {
  const [stats, setStats] = useState({ members: 0, events: 0, messages: 0, resources: 0 });
  const [recentMessages, setRecentMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [mem, ev, msg, res] = await Promise.allSettled([
          membersAPI.getStats(),
          eventsAPI.getAll({ limit: 100 }),
          contactAPI.getAll({ limit: 5 }),
          resourcesAPI.getAll(),
        ]);
        setStats({
          members:   mem.status==="fulfilled" ? mem.value.data.data.stats.total_members : 0,
          events:    ev.status==="fulfilled"  ? ev.value.data.data.count : 0,
          messages:  msg.status==="fulfilled" ? msg.value.data.data.unreadCount : 0,
          resources: res.status==="fulfilled" ? res.value.data.data.resources.length : 0,
        });
        if (msg.status === "fulfilled") setRecentMessages(msg.value.data.data.messages.slice(0, 5));
      } catch (_) {}
      setLoading(false);
    };
    load();
  }, []);

  const statItems = [
    { label: "Total Members", val: stats.members, color: "#00f5ff" },
    { label: "Total Events",  val: stats.events,  color: "#8a2be2" },
    { label: "Unread Messages", val: stats.messages, color: "#ff2d78" },
    { label: "Resources",     val: stats.resources, color: "#ffd700" },
  ];

  return (
    <div>
      <div className="page-title">&gt; Dashboard Overview</div>
      <div className="stat-grid">
        {statItems.map((s, i) => (
          <div className="stat-card" key={i}>
            <div className="stat-val" style={{ color: s.color }}>{loading ? "—" : s.val}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="admin-card">
        <div style={{ fontFamily: "Orbitron,monospace", fontSize: 12, color: "#00f5ff", letterSpacing: 2, marginBottom: 16 }}>RECENT MESSAGES</div>
        {loading ? <div style={{ color: "#7070a0", fontFamily: "Share Tech Mono,monospace", fontSize: 12 }}>&gt; Loading...</div>
          : recentMessages.length === 0
            ? <div style={{ color: "#7070a0", fontFamily: "Share Tech Mono,monospace", fontSize: 12 }}>&gt; No messages yet.</div>
            : recentMessages.map((m, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "12px 0", borderBottom: i < recentMessages.length-1 ? "1px solid rgba(0,245,255,0.06)" : "none" }}>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{m.name} <span style={{ color: "#7070a0", fontSize: 12 }}>— {m.branch || "N/A"}</span></div>
                  <div style={{ color: "#7070a0", fontSize: 13 }}>{m.message.slice(0, 80)}{m.message.length > 80 ? "…" : ""}</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6, flexShrink: 0, marginLeft: 12 }}>
                  <span className={`badge ${m.is_read ? "badge-green" : "badge-red"}`}>{m.is_read ? "READ" : "UNREAD"}</span>
                  <span style={{ color: "#7070a0", fontSize: 11, fontFamily: "Share Tech Mono,monospace" }}>{fmtDate(m.created_at)}</span>
                </div>
              </div>
            ))
        }
      </div>
    </div>
  );
};

// ─── EVENTS PANEL ─────────────────────────────────────────────────────────────
const EventsPanel = () => {
  const [events, setEvents]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing]  = useState(null);
  const [confirm, setConfirm]  = useState(null);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const blank = { title: "", description: "", type: "WORKSHOP", status: "UPCOMING", event_date: "", venue: "", max_seats: "", reg_open: true };
  const [form, setForm] = useState(blank);

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await eventsAPI.getAll({ limit: 50 }); setEvents(r.data.data.events); }
    catch (_) {} finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setForm(blank); setEditing(null); setShowForm(true); setMsg({ type:"", text:"" }); };
  const openEdit   = (ev) => {
    setForm({
      title: ev.title, description: ev.description || "", type: ev.type,
      status: ev.status, event_date: ev.event_date?.slice(0,16) || "",
      venue: ev.venue || "", max_seats: ev.max_seats || "", reg_open: ev.reg_open,
    });
    setEditing(ev.id); setShowForm(true); setMsg({ type:"", text:"" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...form, max_seats: form.max_seats ? parseInt(form.max_seats) : null };
      if (editing) await eventsAPI.update(editing, payload);
      else         await eventsAPI.create(payload);
      setMsg({ type: "success", text: editing ? "Event updated!" : "Event created!" });
      setShowForm(false); load();
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed." });
    }
  };

  const handleDelete = async (id) => {
    try { await eventsAPI.delete(id); load(); setConfirm(null); }
    catch (_) {}
  };

  const typeBadge = (t) => ({ CTF: "badge-cyan", WORKSHOP: "badge-purple", LECTURE: "badge-yellow", HACKATHON: "badge-red" }[t] || "badge-cyan");
  const statusBadge = (s) => ({ UPCOMING: "badge-green", ONGOING: "badge-cyan", COMPLETED: "badge-purple", CANCELLED: "badge-red" }[s] || "badge-cyan");

  return (
    <div>
      <div className="section-header">
        <div className="page-title" style={{ marginBottom: 0 }}>&gt; Events Management</div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Event</button>
      </div>

      {msg.text && <div className={`alert alert-${msg.type === "success" ? "success" : "error"}`}>{msg.text}</div>}

      <div className="admin-card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table className="cyber-table">
            <thead>
              <tr>
                <th>Title</th><th>Type</th><th>Status</th><th>Date</th><th>Venue</th><th>Seats</th><th>Reg</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? <tr><td colSpan={8} style={{ textAlign: "center", color: "#7070a0", fontFamily: "Share Tech Mono,monospace" }}>&gt; Loading...</td></tr>
                : events.length === 0
                  ? <tr><td colSpan={8} style={{ textAlign: "center", color: "#7070a0" }}>No events found.</td></tr>
                  : events.map(ev => (
                    <tr key={ev.id}>
                      <td style={{ fontWeight: 600, maxWidth: 180 }}>{ev.title}</td>
                      <td><span className={`badge ${typeBadge(ev.type)}`}>{ev.type}</span></td>
                      <td><span className={`badge ${statusBadge(ev.status)}`}>{ev.status}</span></td>
                      <td style={{ fontFamily: "Share Tech Mono,monospace", fontSize: 12 }}>{fmtDate(ev.event_date)}</td>
                      <td style={{ color: "#7070a0", fontSize: 13 }}>{ev.venue || "—"}</td>
                      <td style={{ fontFamily: "Share Tech Mono,monospace", fontSize: 12 }}>{ev.max_seats ? `${ev.registrations}/${ev.max_seats}` : "∞"}</td>
                      <td><span className={`badge ${ev.reg_open ? "badge-green" : "badge-red"}`}>{ev.reg_open ? "OPEN" : "CLOSED"}</span></td>
                      <td>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button className="btn btn-warning" onClick={() => openEdit(ev)}>Edit</button>
                          <button className="btn btn-danger"  onClick={() => setConfirm(ev.id)}>Del</button>
                        </div>
                      </td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>
      </div>

      {/* Event Form Modal */}
      {showForm && (
        <div className="modal-bg" onClick={() => setShowForm(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <div style={{ fontFamily: "Orbitron,monospace", fontSize: 14, color: "#00f5ff", marginBottom: 20, letterSpacing: 2 }}>
              {editing ? "EDIT EVENT" : "CREATE EVENT"}
            </div>
            {msg.text && <div className={`alert alert-${msg.type === "success" ? "success" : "error"}`}>{msg.text}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input className="cyber-input" value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} required placeholder="Event title" />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea className="cyber-input" rows={3} value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} placeholder="Event description" style={{ resize: "vertical" }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Type *</label>
                  <select className="cyber-input" value={form.type} onChange={e=>setForm(p=>({...p,type:e.target.value}))} style={{ background:"#0d0d1a" }}>
                    {["CTF","WORKSHOP","LECTURE","HACKATHON","OTHER"].map(t=><option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Status *</label>
                  <select className="cyber-input" value={form.status} onChange={e=>setForm(p=>({...p,status:e.target.value}))} style={{ background:"#0d0d1a" }}>
                    {["UPCOMING","ONGOING","COMPLETED","CANCELLED"].map(s=><option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Date & Time *</label>
                <input className="cyber-input" type="datetime-local" value={form.event_date} onChange={e=>setForm(p=>({...p,event_date:e.target.value}))} required />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Venue</label>
                  <input className="cyber-input" value={form.venue} onChange={e=>setForm(p=>({...p,venue:e.target.value}))} placeholder="Room / Hall" />
                </div>
                <div className="form-group">
                  <label className="form-label">Max Seats</label>
                  <input className="cyber-input" type="number" value={form.max_seats} onChange={e=>setForm(p=>({...p,max_seats:e.target.value}))} placeholder="Leave blank = unlimited" />
                </div>
              </div>
              <div className="form-group" style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <input type="checkbox" id="reg_open" checked={form.reg_open} onChange={e=>setForm(p=>({...p,reg_open:e.target.checked}))} style={{ accentColor: "#00f5ff", width: 16, height: 16 }} />
                <label htmlFor="reg_open" style={{ color: "#e0e0ff", cursor: "pointer", fontSize: 15 }}>Registration Open</label>
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                <button type="submit" className="btn btn-primary">{editing ? "Update Event" : "Create Event"}</button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirm && <Confirm msg="Are you sure you want to delete this event? This cannot be undone." onYes={() => handleDelete(confirm)} onNo={() => setConfirm(null)} />}
    </div>
  );
};

// ─── MEMBERS PANEL ────────────────────────────────────────────────────────────
const MembersPanel = () => {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats,   setStats]   = useState(null);
  const [filter,  setFilter]  = useState("");
  const [msg,     setMsg]     = useState({ type:"", text:"" });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [m, s] = await Promise.all([membersAPI.getAll({ limit: 100 }), membersAPI.getStats()]);
      setMembers(m.data.data.members);
      setStats(s.data.data.stats);
    } catch (_) {}
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleRole = async (id, role) => {
    try {
      await membersAPI.updateRole(id, role);
      setMsg({ type: "success", text: `Role updated to ${role}` });
      load();
    } catch (_) { setMsg({ type: "error", text: "Failed to update role." }); }
  };

  const handleDeactivate = async (id) => {
    try { await membersAPI.deactivate(id); load(); }
    catch (_) {}
  };

  const filtered = members.filter(m =>
    !filter || m.full_name.toLowerCase().includes(filter.toLowerCase()) ||
    m.email.toLowerCase().includes(filter.toLowerCase()) ||
    (m.branch || "").toLowerCase().includes(filter.toLowerCase())
  );

  const roleBadge = (r) => ({ admin: "badge-red", moderator: "badge-yellow", member: "badge-cyan" }[r] || "badge-cyan");

  return (
    <div>
      <div className="section-header">
        <div className="page-title" style={{ marginBottom: 0 }}>&gt; Members Management</div>
      </div>

      {stats && (
        <div className="stat-grid">
          {[
            { label: "Total", val: stats.total_members, color: "#00f5ff" },
            { label: "Admins", val: stats.admins, color: "#ff2d78" },
            { label: "Moderators", val: stats.moderators, color: "#ffb400" },
            { label: "Members", val: stats.members, color: "#8a2be2" },
            { label: "New This Month", val: stats.new_this_month, color: "#00ff88" },
          ].map((s, i) => (
            <div className="stat-card" key={i}>
              <div className="stat-val" style={{ fontSize: 24, color: s.color }}>{s.val}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {msg.text && <div className={`alert alert-${msg.type==="success"?"success":"error"}`}>{msg.text}</div>}

      <div className="admin-card" style={{ marginBottom: 16, padding: 16 }}>
        <input className="cyber-input" placeholder="Search by name, email or branch..." value={filter} onChange={e=>setFilter(e.target.value)} />
      </div>

      <div className="admin-card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table className="cyber-table">
            <thead>
              <tr><th>Name</th><th>Email</th><th>Branch</th><th>Year</th><th>Role</th><th>Joined</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {loading
                ? <tr><td colSpan={7} style={{ textAlign:"center", color:"#7070a0", fontFamily:"Share Tech Mono,monospace" }}>&gt; Loading...</td></tr>
                : filtered.length === 0
                  ? <tr><td colSpan={7} style={{ textAlign:"center", color:"#7070a0" }}>No members found.</td></tr>
                  : filtered.map(m => (
                    <tr key={m.id}>
                      <td style={{ fontWeight: 600 }}>{m.full_name}</td>
                      <td style={{ color: "#7070a0", fontSize: 13 }}>{m.email}</td>
                      <td style={{ color: "#7070a0", fontSize: 13 }}>{m.branch || "—"}</td>
                      <td style={{ fontFamily:"Share Tech Mono,monospace", fontSize:12 }}>{m.year ? `Year ${m.year}` : "—"}</td>
                      <td><span className={`badge ${roleBadge(m.role)}`}>{m.role.toUpperCase()}</span></td>
                      <td style={{ fontFamily:"Share Tech Mono,monospace", fontSize:12 }}>{fmtDate(m.created_at)}</td>
                      <td>
                        <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                          {m.role !== "admin" && (
                            <button className="btn btn-warning" style={{ fontSize:9, padding:"6px 10px" }} onClick={() => handleRole(m.id, "admin")}>Make Admin</button>
                          )}
                          {m.role !== "moderator" && m.role !== "admin" && (
                            <button className="btn btn-ghost" style={{ fontSize:9, padding:"6px 10px" }} onClick={() => handleRole(m.id, "moderator")}>Core Member</button>
                          )}
                          {m.role !== "member" && (
                            <button className="btn btn-ghost" style={{ fontSize:9, padding:"6px 10px" }} onClick={() => handleRole(m.id, "member")}>Set Member</button>
                          )}
                          <button className="btn btn-danger" style={{ fontSize:9, padding:"6px 10px" }} onClick={() => handleDeactivate(m.id)}>Remove</button>
                        </div>
                      </td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ─── RESOURCES PANEL ──────────────────────────────────────────────────────────
const ResourcesPanel = () => {
  const [resources, setResources] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [showForm,  setShowForm]  = useState(false);
  const [confirm,   setConfirm]   = useState(null);
  const [msg,       setMsg]       = useState({ type:"", text:"" });

  const blank = { title:"", description:"", url:"", category:"BEGINNER", tag:"FREE" };
  const [form, setForm] = useState(blank);

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await resourcesAPI.getAll(); setResources(r.data.data.resources); }
    catch (_) {} finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await resourcesAPI.create(form);
      setMsg({ type:"success", text:"Resource added!" });
      setShowForm(false); setForm(blank); load();
    } catch (err) { setMsg({ type:"error", text: err.response?.data?.message || "Failed." }); }
  };

  const handleDelete = async (id) => {
    try { await resourcesAPI.delete(id); load(); setConfirm(null); }
    catch (_) {}
  };

  const catColor = { BEGINNER:"badge-cyan", INTERMEDIATE:"badge-purple", ADVANCED:"badge-red", TOOL:"badge-yellow" };

  return (
    <div>
      <div className="section-header">
        <div className="page-title" style={{ marginBottom:0 }}>&gt; Resources Management</div>
        <button className="btn btn-primary" onClick={() => { setShowForm(true); setMsg({type:"",text:""}); }}>+ Add Resource</button>
      </div>

      {msg.text && <div className={`alert alert-${msg.type==="success"?"success":"error"}`}>{msg.text}</div>}

      <div className="admin-card" style={{ padding:0, overflow:"hidden" }}>
        <div style={{ overflowX:"auto" }}>
          <table className="cyber-table">
            <thead>
              <tr><th>Title</th><th>Category</th><th>Tag</th><th>URL</th><th>Action</th></tr>
            </thead>
            <tbody>
              {loading
                ? <tr><td colSpan={5} style={{ textAlign:"center", color:"#7070a0", fontFamily:"Share Tech Mono,monospace" }}>&gt; Loading...</td></tr>
                : resources.length === 0
                  ? <tr><td colSpan={5} style={{ textAlign:"center", color:"#7070a0" }}>No resources yet.</td></tr>
                  : resources.map(r => (
                    <tr key={r.id}>
                      <td style={{ fontWeight:600 }}>{r.title}</td>
                      <td><span className={`badge ${catColor[r.category]||"badge-cyan"}`}>{r.category}</span></td>
                      <td><span className="badge badge-green">{r.tag || "—"}</span></td>
                      <td style={{ maxWidth:200 }}>
                        {r.url
                          ? <a href={r.url} target="_blank" rel="noreferrer" style={{ color:"#00f5ff", fontFamily:"Share Tech Mono,monospace", fontSize:11 }}>Open ↗</a>
                          : <span style={{ color:"#7070a0" }}>—</span>
                        }
                      </td>
                      <td><button className="btn btn-danger" onClick={() => setConfirm(r.id)}>Delete</button></td>
                    </tr>
                  ))
              }
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="modal-bg" onClick={() => setShowForm(false)}>
          <div className="modal-box" onClick={e=>e.stopPropagation()}>
            <div style={{ fontFamily:"Orbitron,monospace", fontSize:14, color:"#00f5ff", marginBottom:20, letterSpacing:2 }}>ADD RESOURCE</div>
            {msg.text && <div className={`alert alert-${msg.type==="success"?"success":"error"}`}>{msg.text}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label className="form-label">Title *</label><input className="cyber-input" value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} required placeholder="Resource name" /></div>
              <div className="form-group"><label className="form-label">Description</label><textarea className="cyber-input" rows={2} value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} placeholder="Short description" style={{resize:"vertical"}} /></div>
              <div className="form-group"><label className="form-label">URL / Link</label><input className="cyber-input" value={form.url} onChange={e=>setForm(p=>({...p,url:e.target.value}))} placeholder="https://..." /></div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select className="cyber-input" value={form.category} onChange={e=>setForm(p=>({...p,category:e.target.value}))} style={{background:"#0d0d1a"}}>
                    {["BEGINNER","INTERMEDIATE","ADVANCED","TOOL"].map(c=><option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Tag</label>
                  <select className="cyber-input" value={form.tag} onChange={e=>setForm(p=>({...p,tag:e.target.value}))} style={{background:"#0d0d1a"}}>
                    {["FREE","FREEMIUM","PAID","TOOL"].map(t=><option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ display:"flex", gap:12, marginTop:8 }}>
                <button type="submit" className="btn btn-primary">Add Resource</button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirm && <Confirm msg="Delete this resource?" onYes={() => handleDelete(confirm)} onNo={() => setConfirm(null)} />}
    </div>
  );
};

// ─── GALLERY PANEL (File Upload Version) ──────────────────────────────────────
const GalleryPanel = () => {
  const [gallery,   setGallery]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [showForm,  setShowForm]  = useState(false);
  const [confirm,   setConfirm]   = useState(null);
  const [msg,       setMsg]       = useState({ type:"", text:"" });
  const [uploading, setUploading] = useState(false);
  const [preview,   setPreview]   = useState(null);
  const fileRef = useRef(null);

  const blank = { title:"", description:"", image_url:"", event_id:"" };
  const [form, setForm] = useState(blank);
  const [file, setFile] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await galleryAPI.getAll(); setGallery(r.data.data.gallery); }
    catch (_) {} finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleFileChange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title) { setMsg({ type:"error", text:"Title is required." }); return; }

    setUploading(true); setMsg({ type:"", text:"" });

    try {
      let image_url = form.image_url;

      if (file) {
        // Upload via backend (multipart)
        const formData = new FormData();
        formData.append("image", file);
        formData.append("title", form.title);
        formData.append("description", form.description || "");
        if (form.event_id) formData.append("event_id", form.event_id);

        const res = await fetch(`${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/gallery`, {
          method: "POST",
          headers: { Authorization: `Bearer ${window.__cypher_token__}` },
          body: formData,
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.message);
        setMsg({ type:"success", text:"Photo uploaded successfully!" });
      } else {
        // URL-only upload
        await galleryAPI.create({ ...form, image_url, event_id: form.event_id || null });
        setMsg({ type:"success", text:"Gallery item added!" });
      }

      setShowForm(false); setForm(blank); setFile(null); setPreview(null);
      load();
    } catch (err) {
      setMsg({ type:"error", text: err.message || "Upload failed." });
    } finally { setUploading(false); }
  };

  const handleDelete = async (id) => {
    try { await galleryAPI.delete(id); load(); setConfirm(null); }
    catch (_) {}
  };

  return (
    <div>
      <div className="section-header">
        <div className="page-title" style={{ marginBottom:0 }}>&gt; Gallery Management</div>
        <button className="btn btn-primary" onClick={() => { setShowForm(true); setMsg({type:"",text:""}); setFile(null); setPreview(null); setForm(blank); }}>+ Upload Photo</button>
      </div>

      {msg.text && <div className={`alert alert-${msg.type==="success"?"success":"error"}`}>{msg.text}</div>}

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(240px,1fr))", gap:16 }}>
        {loading
          ? <div style={{ color:"#7070a0", fontFamily:"Share Tech Mono,monospace" }}>&gt; Loading...</div>
          : gallery.length === 0
            ? <div className="admin-card" style={{ textAlign:"center", color:"#7070a0", padding:40 }}>No photos yet. Upload your first one!</div>
            : gallery.map((item) => (
              <div key={item.id} className="admin-card" style={{ padding:0, overflow:"hidden" }}>
                <div style={{ height:160, background:"linear-gradient(135deg,rgba(0,245,255,0.08),rgba(138,43,226,0.08))", position:"relative", overflow:"hidden" }}>
                  {item.image_url
                    ? <img src={item.image_url} alt={item.title} style={{ width:"100%", height:"100%", objectFit:"cover" }} />
                    : <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"100%", fontFamily:"Orbitron,monospace", color:"rgba(0,245,255,0.2)", fontSize:28 }}>IMG</div>
                  }
                  <button className="btn btn-danger" onClick={() => setConfirm(item.id)} style={{ position:"absolute", top:8, right:8, padding:"4px 10px", fontSize:10 }}>✕</button>
                </div>
                <div style={{ padding:14 }}>
                  <div style={{ fontWeight:600, marginBottom:4, fontSize:14 }}>{item.title}</div>
                  <div style={{ color:"#7070a0", fontSize:12 }}>{item.description || "—"}</div>
                  {item.event_title && <div style={{ color:"#00f5ff", fontSize:10, fontFamily:"Share Tech Mono,monospace", marginTop:6 }}>{item.event_title}</div>}
                </div>
              </div>
            ))
        }
      </div>

      {/* Upload Form Modal */}
      {showForm && (
        <div className="modal-bg" onClick={() => setShowForm(false)}>
          <div className="modal-box" onClick={e=>e.stopPropagation()}>
            <div style={{ fontFamily:"Orbitron,monospace", fontSize:14, color:"#00f5ff", marginBottom:20, letterSpacing:2 }}>UPLOAD PHOTO</div>
            {msg.text && <div className={`alert alert-${msg.type==="success"?"success":"error"}`}>{msg.text}</div>}
            <form onSubmit={handleSubmit}>

              {/* File Upload Area */}
              <div className="form-group">
                <label className="form-label">Photo File</label>
                <div
                  onClick={() => fileRef.current?.click()}
                  style={{ border:"2px dashed rgba(0,245,255,0.3)", padding:20, textAlign:"center", cursor:"pointer", transition:"all 0.3s", borderRadius:2, background:"rgba(0,245,255,0.02)" }}
                  onMouseEnter={e=>e.currentTarget.style.borderColor="#00f5ff"}
                  onMouseLeave={e=>e.currentTarget.style.borderColor="rgba(0,245,255,0.3)"}
                >
                  {preview
                    ? <img src={preview} alt="preview" style={{ maxHeight:140, maxWidth:"100%", objectFit:"contain" }} />
                    : (
                      <div>
                        <div style={{ fontSize:32, marginBottom:8 }}>📸</div>
                        <div style={{ fontFamily:"Share Tech Mono,monospace", fontSize:12, color:"#7070a0" }}>Click to select image</div>
                        <div style={{ fontFamily:"Share Tech Mono,monospace", fontSize:10, color:"#7070a0", marginTop:4 }}>JPEG, PNG, WebP · Max 5MB</div>
                      </div>
                    )
                  }
                </div>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} style={{ display:"none" }} />
              </div>

              {/* OR URL */}
              <div style={{ textAlign:"center", fontFamily:"Share Tech Mono,monospace", fontSize:11, color:"#7070a0", margin:"12px 0" }}>— OR PASTE IMAGE URL —</div>
              <div className="form-group">
                <input className="cyber-input" value={form.image_url} onChange={e=>{setForm(p=>({...p,image_url:e.target.value})); setFile(null); setPreview(null);}} placeholder="https://... (optional if file selected)" />
              </div>

              <div className="form-group"><label className="form-label">Title *</label><input className="cyber-input" value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} required placeholder="Photo title" /></div>
              <div className="form-group"><label className="form-label">Description</label><input className="cyber-input" value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} placeholder="Short description" /></div>

              <div style={{ display:"flex", gap:12, marginTop:8 }}>
                <button type="submit" className="btn btn-primary" disabled={uploading}>
                  {uploading ? "Uploading..." : "Upload Photo"}
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirm && <Confirm msg="Delete this photo permanently?" onYes={() => handleDelete(confirm)} onNo={() => setConfirm(null)} />}
    </div>
  );
};

// ─── CONTACT / MESSAGES PANEL ─────────────────────────────────────────────────
const MessagesPanel = () => {
  const [messages, setMessages] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState("ALL");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = filter === "UNREAD" ? { is_read: false } : filter === "READ" ? { is_read: true } : {};
      const r = await contactAPI.getAll(params);
      setMessages(r.data.data.messages);
    } catch (_) {}
    setLoading(false);
  }, [filter]);

  useEffect(() => { load(); }, [load]);

  const markRead = async (id) => {
    try { await contactAPI.markRead(id); load(); } catch (_) {}
  };

  return (
    <div>
      <div className="section-header">
        <div className="page-title" style={{ marginBottom:0 }}>&gt; Contact Messages</div>
        <div style={{ display:"flex", gap:8 }}>
          {["ALL","UNREAD","READ"].map(f => (
            <button key={f} className={`btn ${filter===f?"btn-primary":"btn-ghost"}`} style={{ fontSize:10 }} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>
      </div>

      <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
        {loading
          ? <div style={{ color:"#7070a0", fontFamily:"Share Tech Mono,monospace" }}>&gt; Loading...</div>
          : messages.length === 0
            ? <div className="admin-card" style={{ textAlign:"center", color:"#7070a0" }}>No messages found.</div>
            : messages.map(m => (
              <div key={m.id} className="admin-card" style={{ borderColor: m.is_read ? "rgba(0,245,255,0.08)" : "rgba(0,245,255,0.25)" }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:12 }}>
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:8 }}>
                      <span style={{ fontWeight:700, fontSize:16 }}>{m.name}</span>
                      <span className={`badge ${m.is_read?"badge-green":"badge-red"}`}>{m.is_read?"READ":"UNREAD"}</span>
                    </div>
                    <div style={{ color:"#7070a0", fontSize:13, marginBottom:4, fontFamily:"Share Tech Mono,monospace" }}>
                      {m.email} {m.branch ? `· ${m.branch}` : ""}
                    </div>
                    <div style={{ color:"#e0e0ff", lineHeight:1.7, marginTop:8 }}>{m.message}</div>
                    <div style={{ color:"#7070a0", fontSize:11, fontFamily:"Share Tech Mono,monospace", marginTop:10 }}>{fmtDateTime(m.created_at)}</div>
                  </div>
                  {!m.is_read && (
                    <button className="btn btn-primary" style={{ fontSize:10 }} onClick={() => markRead(m.id)}>Mark Read</button>
                  )}
                </div>
              </div>
            ))
        }
      </div>
    </div>
  );
};

// ─── REGISTRATIONS PANEL ──────────────────────────────────────────────────────
const RegistrationsPanel = () => {
  const [events,  setEvents]  = useState([]);
  const [selEv,   setSelEv]   = useState(null);
  const [regs,    setRegs]    = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    eventsAPI.getAll({ limit:50 }).then(r => setEvents(r.data.data.events)).catch(()=>{});
  }, []);

  const loadRegs = async (ev) => {
    setSelEv(ev); setLoading(true);
    try { const r = await eventsAPI.getRegistrations(ev.id); setRegs(r.data.data.registrations); }
    catch (_) { setRegs([]); }
    setLoading(false);
  };

  return (
    <div>
      <div className="page-title">&gt; Event Registrations</div>
      <div style={{ display:"grid", gridTemplateColumns:"280px 1fr", gap:20 }}>
        {/* Event List */}
        <div>
          <div style={{ fontFamily:"Share Tech Mono,monospace", fontSize:11, color:"#7070a0", letterSpacing:2, marginBottom:12 }}>SELECT EVENT</div>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {events.map(ev => (
              <button key={ev.id} onClick={() => loadRegs(ev)}
                style={{ background: selEv?.id===ev.id ? "rgba(0,245,255,0.1)" : "rgba(13,13,26,0.85)", border: `1px solid ${selEv?.id===ev.id?"#00f5ff":"rgba(0,245,255,0.12)"}`, color:"#e0e0ff", padding:"12px 14px", cursor:"pointer", textAlign:"left", transition:"all 0.2s", borderRadius:2 }}
              >
                <div style={{ fontWeight:600, fontSize:14, marginBottom:4 }}>{ev.title}</div>
                <div style={{ display:"flex", justifyContent:"space-between" }}>
                  <span style={{ fontFamily:"Share Tech Mono,monospace", fontSize:10, color:"#00f5ff" }}>{ev.type}</span>
                  <span style={{ fontFamily:"Share Tech Mono,monospace", fontSize:10, color:"#7070a0" }}>{ev.registrations} registered</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Registrations Table */}
        <div>
          {!selEv
            ? <div className="admin-card" style={{ textAlign:"center", color:"#7070a0", padding:48 }}>
                <div style={{ fontFamily:"Orbitron,monospace", fontSize:24, marginBottom:12, opacity:0.3 }}>←</div>
                Select an event to view registrations
              </div>
            : (
              <div>
                <div style={{ fontFamily:"Orbitron,monospace", fontSize:14, color:"#00f5ff", letterSpacing:2, marginBottom:16 }}>
                  {selEv.title} — {regs.length} registrations
                </div>
                <div className="admin-card" style={{ padding:0, overflow:"hidden" }}>
                  <table className="cyber-table">
                    <thead><tr><th>#</th><th>Name</th><th>Email</th><th>Branch</th><th>Year</th><th>Registered At</th></tr></thead>
                    <tbody>
                      {loading
                        ? <tr><td colSpan={6} style={{ textAlign:"center", color:"#7070a0", fontFamily:"Share Tech Mono,monospace" }}>&gt; Loading...</td></tr>
                        : regs.length === 0
                          ? <tr><td colSpan={6} style={{ textAlign:"center", color:"#7070a0" }}>No registrations yet.</td></tr>
                          : regs.map((r, i) => (
                            <tr key={r.id}>
                              <td style={{ color:"#7070a0", fontFamily:"Share Tech Mono,monospace", fontSize:12 }}>{i+1}</td>
                              <td style={{ fontWeight:600 }}>{r.full_name}</td>
                              <td style={{ color:"#7070a0", fontSize:13 }}>{r.email}</td>
                              <td style={{ color:"#7070a0", fontSize:13 }}>{r.branch || "—"}</td>
                              <td style={{ fontFamily:"Share Tech Mono,monospace", fontSize:12 }}>{r.year ? `Year ${r.year}` : "—"}</td>
                              <td style={{ fontFamily:"Share Tech Mono,monospace", fontSize:11, color:"#7070a0" }}>{fmtDateTime(r.registered_at)}</td>
                            </tr>
                          ))
                      }
                    </tbody>
                  </table>
                </div>
              </div>
            )
          }
        </div>
      </div>
    </div>
  );
};

// ─── MAIN ADMIN DASHBOARD ─────────────────────────────────────────────────────
const PANELS = [
  { id: "overview",       label: "Overview",       icon: "📊" },
  { id: "events",         label: "Events",         icon: "📅" },
  { id: "registrations",  label: "Registrations",  icon: "📋" },
  { id: "members",        label: "Members",        icon: "👥" },
  { id: "resources",      label: "Resources",      icon: "📚" },
  { id: "gallery",        label: "Gallery",        icon: "🖼️" },
  { id: "messages",       label: "Messages",       icon: "✉️" },
];

const AdminDashboard = ({ onExit }) => {
  const { user, logout } = useAuth();
  const [active, setActive] = useState("overview");

  const renderPanel = () => {
    switch (active) {
      case "overview":      return <AnalyticsPanel />;
      case "events":        return <EventsPanel />;
      case "registrations": return <RegistrationsPanel />;
      case "members":       return <MembersPanel />;
      case "resources":     return <ResourcesPanel />;
      case "gallery":       return <GalleryPanel />;
      case "messages":      return <MessagesPanel />;
      default:              return <AnalyticsPanel />;
    }
  };

  return (
    <>
      <style>{adminStyles}</style>
      <div className="admin-wrap">
        {/* Sidebar */}
        <aside className="admin-sidebar">
          <div className="sidebar-logo">
            <div style={{ fontFamily:"Orbitron,monospace", fontSize:18, fontWeight:900, color:"#00f5ff", letterSpacing:4, textShadow:"0 0 15px rgba(0,245,255,0.4)" }}>CYPHER</div>
            <div style={{ fontFamily:"Share Tech Mono,monospace", fontSize:9, color:"#7070a0", letterSpacing:2, marginTop:2 }}>&gt; ADMIN PANEL</div>
            <div style={{ marginTop:12, padding:"8px 12px", background:"rgba(0,245,255,0.05)", border:"1px solid rgba(0,245,255,0.1)", borderRadius:2 }}>
              <div style={{ fontFamily:"Orbitron,monospace", fontSize:10, color:"#00f5ff", letterSpacing:1 }}>{user?.full_name}</div>
              <div style={{ fontFamily:"Share Tech Mono,monospace", fontSize:9, color:"#ff2d78", marginTop:2, letterSpacing:1 }}>● ADMIN</div>
            </div>
          </div>

          <nav className="sidebar-nav">
            {PANELS.map(p => (
              <button key={p.id} className={`nav-item ${active===p.id?"active":""}`} onClick={() => setActive(p.id)}>
                <span className="nav-icon">{p.icon}</span>
                {p.label}
              </button>
            ))}
          </nav>

          <div style={{ padding:"16px 20px", borderTop:"1px solid rgba(0,245,255,0.1)", marginTop:"auto" }}>
            <button className="nav-item" onClick={onExit} style={{ color:"#7070a0", marginBottom:4 }}>
              <span className="nav-icon">🌐</span> Back to Site
            </button>
            <button className="nav-item" onClick={logout} style={{ color:"#ff2d78" }}>
              <span className="nav-icon">🔓</span> Logout
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="admin-main">
          {renderPanel()}
        </main>
      </div>
    </>
  );
};

export default AdminDashboard;