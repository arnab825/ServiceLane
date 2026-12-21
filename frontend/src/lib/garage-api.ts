import { authClient } from '@/lib/auth-client';

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export async function getAuthToken(): Promise<string | null> {
  try {
    // Call the same-origin Neon Auth JWT endpoint directly
    const jwtRes = await fetch('/api/auth/token', { credentials: 'include' });
    if (jwtRes.ok) {
      const data = (await jwtRes.json().catch(() => null)) as { token?: string } | null;
      if (data?.token) return String(data.token);
    }

    // Fallback to SDK token helper
    if ('token' in authClient && typeof authClient.token === 'function') {
      const res = await authClient.token();
      const jwt = res && 'data' in res ? res.data?.token : null;
      if (jwt) return String(jwt);
    }

    return null;
  } catch {
    return null;
  }
}

export async function garageFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getAuthToken();
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => null);
    const msg =
      body?.message ??
      body?.error?.message ??
      (typeof body?.error === 'string' ? body.error : null) ??
      `Request failed (HTTP ${res.status})`;
    throw new Error(Array.isArray(msg) ? msg.join(', ') : String(msg));
  }

  return res.json() as Promise<T>;
}
