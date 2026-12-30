import 'server-only';

export class SupabaseError extends Error {
  constructor(readonly code: string | undefined, endpoint: string, status: number) {
    super(`Supabase ${endpoint} failed (${status})`);
  }
}

async function call<T>(path: string, query?: Record<string, string>, body?: Record<string, unknown>): Promise<T> {
  const origin = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!origin || !key) throw new Error('Supabase connection is not configured');

  const endpoint = new URL(`/rest/v1/${path}`, origin);
  if (query) endpoint.search = new URLSearchParams(query).toString();
  const headers: Record<string, string> = { apikey: key, Accept: 'application/json' };
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`;
  if (body) headers['Content-Type'] = 'application/json';

  const response = await fetch(endpoint, {
    method: body ? 'POST' : 'GET',
    body: body ? JSON.stringify(body) : undefined,
    headers,
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new SupabaseError(error?.code, path, response.status);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function readRows<T>(table: string, query: Record<string, string>) {
  return call<T[]>(table, query);
}

export function callRpc<T>(name: string, body: Record<string, unknown>) {
  return call<T>(`rpc/${name}`, undefined, body);
}
