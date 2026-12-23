const rawApiUrl = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api").replace(/\/+$/, "");

export const API_BASE_URL = rawApiUrl;
export const BACKEND_URL = rawApiUrl.replace(/\/api$/, "");

/**
 * Build headers for Admin API requests, including x-admin-key when configured.
 */
export function getAdminHeaders(extraHeaders = {}) {
  const headers = { ...extraHeaders };
  const adminKey = import.meta.env.VITE_ADMIN_API_KEY;
  if (adminKey) {
    headers["x-admin-key"] = adminKey;
  }
  return headers;
}
