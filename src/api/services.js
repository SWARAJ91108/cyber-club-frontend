// src/api/services.js
// Clean API service functions — import these in your components

import api from "./axios";

// ─── AUTH ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  register:       (data)     => api.post("/auth/register", data),
  login:          (data)     => api.post("/auth/login", data),
  logout:         ()         => api.post("/auth/logout"),
  logoutAll:      ()         => api.post("/auth/logout-all"),
  refresh:        ()         => api.post("/auth/refresh"),
  me:             ()         => api.get("/auth/me"),
  updateProfile:  (data)     => api.patch("/auth/me", data),
  changePassword: (data)     => api.patch("/auth/change-password", data),
};

// ─── EVENTS ───────────────────────────────────────────────────────────────────
export const eventsAPI = {
  getAll:           (params)   => api.get("/events", { params }),
  getOne:           (id)       => api.get(`/events/${id}`),
  getMyEvents:      ()         => api.get("/events/my"),
  create:           (data)     => api.post("/events", data),
  update:           (id, data) => api.patch(`/events/${id}`, data),
  delete:           (id)       => api.delete(`/events/${id}`),
  register:         (id)       => api.post(`/events/${id}/register`),
  unregister:       (id)       => api.delete(`/events/${id}/register`),
  getRegistrations: (id)       => api.get(`/events/${id}/registrations`),
};

// ─── MEMBERS ──────────────────────────────────────────────────────────────────
export const membersAPI = {
  getAll:     (params) => api.get("/members", { params }),
  getStats:   ()       => api.get("/members/stats"),
  updateRole: (id, role) => api.patch(`/members/${id}/role`, { role }),
  deactivate: (id)     => api.patch(`/members/${id}/deactivate`),
  activate:   (id)     => api.patch(`/members/${id}/activate`),
};

// ─── RESOURCES ────────────────────────────────────────────────────────────────
export const resourcesAPI = {
  getAll:  (params) => api.get("/resources", { params }),
  create:  (data)   => api.post("/resources", data),
  delete:  (id)     => api.delete(`/resources/${id}`),
};

// ─── CONTACT ──────────────────────────────────────────────────────────────────
export const contactAPI = {
  submit:   (data) => api.post("/contact", data),
  getAll:   (params) => api.get("/contact", { params }),
  markRead: (id)   => api.patch(`/contact/${id}/read`),
};

// ─── GALLERY ──────────────────────────────────────────────────────────────────
export const galleryAPI = {
  getAll:  ()     => api.get("/gallery"),
  create:  (data) => api.post("/gallery", data),
  delete:  (id)   => api.delete(`/gallery/${id}`),
};
