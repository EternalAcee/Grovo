import 'server-only';
import { profiles } from './profiles';

type Space = { owner_name: string; space_name: string };
type Child = {
  display_name: string;
  practice_balance_cents: number;
  savings_label: string;
  savings_cents: number;
  savings_target_cents: number;
};
type Key = {
  per_trade_cents: number;
  monthly_cents: number;
  spent_cents: number;
  allowed_assets: string[];
};
type Transaction = {
  id: string; label: string; kind: 'purchase' | 'credit';
  amount_cents: number; occurred_at: string;
};
type Request = {
  id: string; asset_name: string; amount_cents: number;
  reason: string; status: 'pending' | 'approved' | 'declined'; requested_at: string;
};

export type Dashboard = {
  space: Space; child: Child; key: Key;
  transactions: Transaction[]; requests: Request[];
};

async function select<T>(table: string, query: Record<string, string>): Promise<T[]> {
  const origin = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!origin || !key) throw new Error('Supabase connection is not configured');

  const endpoint = new URL(`/rest/v1/${table}`, origin);
  endpoint.search = new URLSearchParams(query).toString();
  const headers: Record<string, string> = { apikey: key, Accept: 'application/json' };
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`;

  const response = await fetch(endpoint, { headers, cache: 'no-store', signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error(`Supabase ${table} read failed (${response.status})`);
  return response.json() as Promise<T[]>;
}

export async function loadDashboard(): Promise<Dashboard | null> {
  const owner = { owner_email: `eq.${profiles.parent.email}` };
  const family = { ...owner, child_email: `eq.${profiles.kid.email}` };

  try {
    const [[space], [child], [key], transactions, requests] = await Promise.all([
      select<Space>('spaces', { ...owner, select: 'owner_name,space_name' }),
      select<Child>('children', {
        ...owner, email: `eq.${profiles.kid.email}`,
        select: 'display_name,practice_balance_cents,savings_label,savings_cents,savings_target_cents',
      }),
      select<Key>('keys', { ...family, select: 'per_trade_cents,monthly_cents,spent_cents,allowed_assets' }),
      select<Transaction>('transactions', {
        ...family, select: 'id,label,kind,amount_cents,occurred_at', order: 'occurred_at.desc,id.asc', limit: '6',
      }),
      select<Request>('requests', {
        ...family, select: 'id,asset_name,amount_cents,reason,status,requested_at', order: 'requested_at.desc,id.asc', limit: '6',
      }),
    ]);

    if (!space || !child || !key) throw new Error('The fictional family is not seeded');
    return { space, child, key, transactions, requests };
  } catch (error) {
    console.error('Demo dashboard unavailable:', error instanceof Error ? error.message : 'Unknown error');
    return null;
  }
}

const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', maximumFractionDigits: 2, minimumFractionDigits: 2,
});

export function money(cents: number) {
  return dollars.format(cents / 100);
}

export function activityDate(value: string) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
    .format(new Date(value));
}
