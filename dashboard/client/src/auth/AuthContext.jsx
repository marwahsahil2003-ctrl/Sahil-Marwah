import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "../lib/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | signed-out | signed-in
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .me()
      .then((u) => {
        setUser(u);
        setStatus("signed-in");
      })
      .catch(() => setStatus("signed-out"));
  }, []);

  const loginWithGoogle = useCallback(async (credential) => {
    setError(null);
    try {
      const u = await api.loginWithGoogle(credential);
      setUser(u);
      setStatus("signed-in");
    } catch (err) {
      setError(err.status === 403 ? "This dashboard is restricted to Sahil Marwah's Google account." : "Sign-in failed. Try again.");
      setStatus("signed-out");
    }
  }, []);

  const logout = useCallback(async () => {
    await api.logout();
    setUser(null);
    setStatus("signed-out");
  }, []);

  return (
    <AuthContext.Provider value={{ user, status, error, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
