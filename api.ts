const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

export type TokenResponse = {
  access_token: string;
  token_type: string;
  user_email: string;
  full_name: string;
};

export async function apiPost<T>(path: string, body: any, token?: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const msg = await safeMsg(res);
    throw new Error(msg);
  }
  return res.json();
}

export async function apiGet<T>(path: string, token: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    const msg = await safeMsg(res);
    throw new Error(msg);
  }
  return res.json();
}

async function safeMsg(res: Response): Promise<string> {
  try {
    const j = await res.json();
    return j?.detail ? String(j.detail) : `Request failed (${res.status})`;
  } catch {
    return `Request failed (${res.status})`;
  }
}
