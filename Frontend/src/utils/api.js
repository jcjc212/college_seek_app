const BASE = import.meta.env.VITE_DJANGO_BASE_URL;

export const getToken = () => localStorage.getItem("adminToken");

export const saveSession = (token, user) => {
  localStorage.setItem("adminToken", token);
  localStorage.setItem("adminUser", JSON.stringify(user));
};

export const clearSession = () => {
  localStorage.removeItem("adminToken");
  localStorage.removeItem("adminUser");
};

export async function adminFetch(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const token = getToken();

  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      ...(!isFormData ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Token ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  if (res.status === 401) {
    clearSession();
    window.location.href = "/admin/login";
  }
  return res;
}

export const setToken = (token) => localStorage.setItem("adminToken", token);
