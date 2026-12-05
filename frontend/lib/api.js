const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const getToken = () =>
  typeof window === "undefined" ? null : window.localStorage.getItem("token");
export const setToken = (t) => window.localStorage.setItem("token", t);
export const clearToken = () => window.localStorage.removeItem("token");

export async function api(path, { method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Impossible de joindre le serveur. Vérifiez que l'API est démarrée.");
  }

  if (res.status === 401 && path !== "/auth/login") {
    clearToken();
    if (typeof window !== "undefined") window.location.href = "/login";
    throw new Error("Session expirée");
  }
  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    let msg = "Une erreur est survenue";
    if (typeof data.detail === "string") msg = data.detail;
    else if (Array.isArray(data.detail))
      msg = data.detail.map((d) => `${(d.loc || []).slice(1).join(".")} : ${d.msg}`).join(" ; ");
    throw new Error(msg);
  }
  return data;
}
