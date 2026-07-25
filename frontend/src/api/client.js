const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
let csrfToken = null;

async function getCsrfToken() {
  if (csrfToken) return csrfToken;
  const res = await fetch(`${API_URL}/auth/csrf`, { credentials: "include" });
  if (!res.ok) throw new Error("Your session has expired. Please log in again.");
  ({ csrfToken } = await res.json());
  return csrfToken;
}

async function request(path, options = {}) {
  const headers = options.body instanceof FormData ? {} : { "Content-Type": "application/json" };
  if (["POST", "PUT", "PATCH", "DELETE"].includes(options.method) && path.startsWith("/admin/")) {
    headers["X-CSRF-Token"] = await getCsrfToken();
  }
  const res = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers,
    ...options
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: "Request failed" }));
    const errorWithStatus = { ...error, status: res.status };
    throw errorWithStatus;
  }

  return res.status === 204 ? null : res.json();
}

export const api = {
  get: (path) => request(path),
  post: (path, body) =>
    request(path, { method: "POST", body: body instanceof FormData ? body : JSON.stringify(body) }),
  put: (path, body) =>
    request(path, { method: "PUT", body: body instanceof FormData ? body : JSON.stringify(body) }),
  patch: (path, body) => request(path, { method: "PATCH", body: JSON.stringify(body) }),
  delete: (path) => request(path, { method: "DELETE" }),
  clearCsrfToken: () => {
    csrfToken = null;
  }
};
