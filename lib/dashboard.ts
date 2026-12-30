import 'server-only';
import { profiles } from './profiles';
import { demoOwnerEmail } from './demo-session';
import { readRows } from './supabase';

type Space = { owner_name: string; space_name: string };
type Child = {
  id: string;
  email: string;
  owner_email: string;
  display_name: string;
  age: number | null;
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
  rules_text: string;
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
  space: Space; child: Child; key: Key | null;
  transactions: Transaction[]; requests: Request[];
};

const childFields = 'id,owner_email,email,display_name,age,practice_balance_cents,savings_label,savings_cents,savings_target_cents';

export async function loadParentDashboard(session: string | null, selectedId?: string) {
  const owner = { owner_email: `eq.${profiles.parent.email}` };

  try {
    const [[space], [seedChild], demoChildren] = await Promise.all([
      readRows<Space>('spaces', { ...owner, select: 'owner_name,space_name' }),
      readRows<Child>('children', { ...owner, email: `eq.${profiles.kid.email}`, select: childFields }),
      session ? readRows<Child>('children', {
        owner_email: `eq.${demoOwnerEmail(session)}`, select: childFields, order: 'display_name.asc,id.asc',
      }) : Promise.resolve([]),
    ]);
    if (!space || !seedChild) throw new Error('The fictional family is not seeded');

    const children = [seedChild, ...demoChildren];
    const child = children.find(({ id }) => id === selectedId) ?? seedChild;
    const family = { owner_email: `eq.${child.owner_email}`, child_email: `eq.${child.email}` };
    const [[key], transactions, requests] = await Promise.all([
      readRows<Key>('keys', {
        ...family, select: 'per_trade_cents,monthly_cents,spent_cents,allowed_assets,rules_text',
      }),
      readRows<Transaction>('transactions', {
        ...family, select: 'id,label,kind,amount_cents,occurred_at', order: 'occurred_at.desc,id.asc', limit: '6',
      }),
      readRows<Request>('requests', {
        ...family, select: 'id,asset_name,amount_cents,reason,status,requested_at', order: 'requested_at.desc,id.asc', limit: '6',
      }),
    ]);

    return {
      space, child, key: key ?? null, transactions, requests,
      children: children.map(({ id, display_name, age }) => ({ id, display_name, age })),
    };
  } catch (error) {
    console.error('Demo dashboard unavailable:', error instanceof Error ? error.message : 'Unknown error');
    return null;
  }
}

export async function loadDashboard(): Promise<(Dashboard & { key: Key }) | null> {
  const dashboard = await loadParentDashboard(null);
  return dashboard?.key ? { ...dashboard, key: dashboard.key } : null;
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
