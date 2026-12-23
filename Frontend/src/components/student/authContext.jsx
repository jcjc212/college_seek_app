import { createContext, useContext, useEffect, useState } from "react";

const BASEURL = (import.meta.env.VITE_DJANGO_BASE_URL || "").replace(/\/+$/, "");
const TOKEN_KEY = "seekStudentToken";

const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};
const setToken = (t) => {
  try {
    localStorage.setItem(TOKEN_KEY, t);
  } catch {
    /* ignore */
  }
};
const clearToken = () => {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
};

export const authHeaders = () => {
  const t = getToken();
  return t ? { Authorization: `Token ${t}` } : {};
};

const extractError = (data) => {
  if (!data) return "Something went wrong. Please try again.";
  if (typeof data.error === "string") return data.error;
  const first = Object.values(data)[0];
  if (Array.isArray(first)) return first[0];
  if (typeof first === "string") return first;
  return "Something went wrong. Please try again.";
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getToken()));

  // restore the session; a stale token is cleared
  useEffect(() => {
    if (!getToken()) return;
    fetch(`${BASEURL}/auth/me/`, { headers: authHeaders() })
      .then((res) => {
        if (!res.ok) throw new Error("expired");
        return res.json();
      })
      .then(setUser)
      .catch(() => clearToken())
      .finally(() => setLoading(false));
  }, []);

  const request = async (path, body) => {
    const res = await fetch(`${BASEURL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(extractError(data));
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const login = (email, password) =>
    request("/auth/login/", { email, password });

  const signup = (full_name, email, password, gender, age) =>
    request("/auth/signup/", { full_name, email, password, gender, age });

  const logout = async () => {
    try {
      await fetch(`${BASEURL}/auth/logout/`, {
        method: "POST",
        headers: authHeaders(),
      });
    } catch {
      /* ignore network errors */
    }
    clearToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
};