/**
 * Frontend API client.
 * Works both when the frontend is served by the backend (same origin)
 * and when it is opened directly from disk (falls back to localhost:3000).
 */
export const API_BASE = (() => {
  if (location.protocol === "http:" || location.protocol === "https:") {
    return location.origin;
  }
  return "http://localhost:3000";
})();

async function apiRequest(path, { method = "GET", body } = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers:
      body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(
      data?.error?.message || `Request failed (${res.status})`,
    );
    error.status = res.status;
    error.details = data?.error?.details;
    throw error;
  }

  return data;
}

export function getMenu({ category, available = true } = {}) {
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  params.set("available", String(available));
  return apiRequest(`/api/menu?${params.toString()}`);
}

export function createOrder(payload) {
  return apiRequest("/api/orders", { method: "POST", body: payload });
}

export function getOrder(id) {
  return apiRequest(`/api/orders/${id}`);
}

export function submitContact(payload) {
  return apiRequest("/api/contact", { method: "POST", body: payload });
}
