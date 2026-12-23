const rawApiUrl = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api").replace(/\/+$/, "");

export const API_BASE_URL = rawApiUrl;
export const BACKEND_URL = rawApiUrl.replace(/\/api$/, "");
