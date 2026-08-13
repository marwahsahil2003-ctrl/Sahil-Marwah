const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8787";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    let message = res.statusText;
    try {
      const body = await res.json();
      if (body.error) message = body.error;
    } catch {
      // ignore non-JSON error bodies
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  me: () => request("/api/auth/me"),
  loginWithGoogle: (credential) => request("/api/auth/google", { method: "POST", body: JSON.stringify({ credential }) }),
  logout: () => request("/api/auth/logout", { method: "POST" }),

  summary: () => request("/api/summary"),

  list: (entity) => request(`/api/${entity}`),
  create: (entity, data) => request(`/api/${entity}`, { method: "POST", body: JSON.stringify(data) }),
  update: (entity, id, data) => request(`/api/${entity}/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(data) }),
  remove: (entity, id) => request(`/api/${entity}/${encodeURIComponent(id)}`, { method: "DELETE" }),
};
