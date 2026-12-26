import { createContext, useEffect, useState } from "react";
import { authApi } from "../services/api.js";

export const AuthContext = createContext(null);

// Holds the logged-in user and shares it with every component.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    const result = await authApi.me(); // returns { user: {...} }
    setUser(result.user);
  };

  // Runs once when the app loads: if a token was saved, restore the session.
  useEffect(() => {
    if (!localStorage.getItem("token")) {
      setLoading(false);
      return;
    }
    refreshUser()
      .catch(() => localStorage.removeItem("token"))
      .finally(() => setLoading(false));
  }, []);

  const saveSession = (result) => {
    localStorage.setItem("token", result.token);
    setUser(result.user);
  };

  const login = async (email, password) => saveSession(await authApi.login(email, password));
  const register = async (form) => saveSession(await authApi.register(form));
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}
