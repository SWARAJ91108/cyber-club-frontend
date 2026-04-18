// src/hooks/useApi.js
// Generic hook for any API call with loading + error + data state

import { useState, useEffect, useCallback } from "react";

// ─── useApi – fires immediately on mount ─────────────────────────────────────
export const useApi = (apiFn, deps = []) => {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFn();
      setData(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => { fetch(); }, [fetch]);

  return { data, loading, error, refetch: fetch };
};

// ─── useMutation – fires on demand (submit, delete, etc.) ────────────────────
export const useMutation = (apiFn) => {
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  const [success, setSuccess] = useState(null);

  const mutate = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await apiFn(...args);
      setSuccess(res.data.message || "Success!");
      return res.data;
    } catch (err) {
      const msg = err.response?.data?.errors
        ? err.response.data.errors.map(e => e.message).join(" · ")
        : err.response?.data?.message || "Something went wrong.";
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [apiFn]);

  const reset = () => { setError(null); setSuccess(null); };

  return { mutate, loading, error, success, reset };
};
