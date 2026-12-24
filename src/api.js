import axios from "axios";

const apiBaseURL = import.meta.env.BASE_URL || "http://localhost:8001/api/v2";

export const api = axios.create({
  baseURL: apiBaseURL,
  timeout: 20000,
});
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("candidate_access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (
      !error.response &&
      ["ERR_NETWORK", "ECONNABORTED", "ETIMEDOUT"].includes(error.code)
    ) {
      window.dispatchEvent(new Event("candidate:backend-unavailable"));
    }
    const original = error.config || {};
    if (
      error.response?.status === 401 &&
      !original.url?.startsWith("/auth/") &&
      !original._retried
    ) {
      const refreshToken = localStorage.getItem("candidate_refresh_token");
      if (refreshToken) {
        original._retried = true;
        try {
          const response = await api.post("/auth/refresh", {
            refreshToken,
            sessionExpiresAt:
              Number(localStorage.getItem("candidate_session_expires_at")) ||
              undefined,
          });
          const session = response.data.data;
          localStorage.setItem("candidate_access_token", session.accessToken);
          localStorage.setItem("candidate_refresh_token", session.refreshToken);
          localStorage.setItem(
            "candidate_expires_at",
            String(session.expiresAt),
          );
          localStorage.setItem(
            "candidate_session_expires_at",
            String(session.sessionExpiresAt),
          );
          if (session.user)
            localStorage.setItem(
              "candidate_user",
              JSON.stringify(session.user),
            );
          original.headers = {
            ...(original.headers || {}),
            Authorization: `Bearer ${session.accessToken}`,
          };
          return api(original);
        } catch {}
      }
      clearCandidateSession();
      window.dispatchEvent(new Event("candidate:session-expired"));
    }
    return Promise.reject(error);
  },
);

export function healthURL() {
  const url = new URL(apiBaseURL, window.location.href);
  url.pathname =
    url.pathname.replace(/\/api(?:\/v\d+)?\/?$/i, "").replace(/\/$/, "") +
    "/health";
  url.search = "";
  url.hash = "";
  return url.href;
}

export async function checkHealth(timeout = 8000) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(healthURL(), {
      mode: "no-cors",
      cache: "no-store",
      signal: controller.signal,
    });
    return response.type === "opaque" || response.ok;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}

export function clearCandidateSession() {
  for (const key of [
    "candidate_access_token",
    "candidate_refresh_token",
    "candidate_expires_at",
    "candidate_session_expires_at",
    "candidate_user",
  ])
    localStorage.removeItem(key);
}
export function errorMessage(error) {
  return (
    error.response?.data?.error?.message ||
    error.message ||
    "Something went wrong. Please try again."
  );
}
export function dateLabel(
  value,
  options = { day: "numeric", month: "long", year: "numeric" },
) {
  if (!value) return "Date not set";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "Date not set"
    : date.toLocaleDateString("en-IN", options);
}
export function timeLabel(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}
export function packageLabel(item) {
  if (item.stipend)
    return `₹${Number(item.stipend).toLocaleString("en-IN")}/month`;
  if (item.package != null)
    return `₹${Number(item.package).toLocaleString("en-IN")} LPA`;
  return "Not disclosed";
}
