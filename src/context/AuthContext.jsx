// src/context/AuthContext.jsx
// Global authentication state – wrap your app with <AuthProvider>

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authAPI } from "../api/services";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);   // true on first load

  // ── Try to restore session on app start ────────────────────────────────────
  useEffect(() => {
    const restore = async () => {
      try {
        // Attempt silent refresh (uses httpOnly cookie)
        const { data } = await authAPI.refresh();
        window.__cypher_token__ = data.data.accessToken;

        // Fetch user profile
        const me = await authAPI.me();
        setUser(me.data.data.user);
      } catch {
        // No valid session – that's fine, user is logged out
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    restore();
  }, []);

  // ── Listen for forced logout events (e.g. refresh failed) ─────────────────
  useEffect(() => {
    const handle = () => { setUser(null); window.__cypher_token__ = null; };
    window.addEventListener("cypher:logout", handle);
    return () => window.removeEventListener("cypher:logout", handle);
  }, []);

  // ── Register ───────────────────────────────────────────────────────────────
  const register = useCallback(async (formData) => {
    const { data } = await authAPI.register(formData);
    window.__cypher_token__ = data.data.accessToken;
    setUser(data.data.user);
    return data;
  }, []);

  // ── Login ──────────────────────────────────────────────────────────────────
  const login = useCallback(async (credentials) => {
    const { data } = await authAPI.login(credentials);
    window.__cypher_token__ = data.data.accessToken;
    setUser(data.data.user);
    return data;
  }, []);

  // ── Logout ─────────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    try { await authAPI.logout(); } catch { /* ignore */ }
    window.__cypher_token__ = null;
    setUser(null);
  }, []);

  // ── Update profile in context ──────────────────────────────────────────────
  const updateUser = useCallback((updated) => {
    setUser(prev => ({ ...prev, ...updated }));
  }, []);

  const isAdmin      = user?.role === "admin";
  const isModerator  = user?.role === "moderator" || isAdmin;
  const isLoggedIn   = !!user;

  return (
    <AuthContext.Provider value={{
      user, loading, isLoggedIn, isAdmin, isModerator,
      register, login, logout, updateUser,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

// ── Custom hook ───────────────────────────────────────────────────────────────
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
};
