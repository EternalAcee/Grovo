import 'server-only';
import { profiles } from './profiles';
import { demoOwnerEmail } from './demo-session';
import type { PracticeProfile } from './practice-access';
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

async function historyRows<T>(table: 'transactions' | 'requests', query: Record<string, string>, full: boolean) {
  if (!full) return readRows<T>(table, { ...query, limit: '6' });

  const rows: T[] = [];
  const pageSize = 250;
  while (true) {
    const page = await readRows<T>(table, { ...query, limit: String(pageSize), offset: String(rows.length) });
    rows.push(...page);
    if (page.length < pageSize) return rows;
  }
}

async function childDetails(child: Child, fullHistory = false): Promise<Pick<Dashboard, 'key' | 'transactions' | 'requests'>> {
  const family = { owner_email: `eq.${child.owner_email}`, child_email: `eq.${child.email}` };
  const [[key], transactions, requests] = await Promise.all([
    readRows<Key>('keys', {
      ...family, select: 'per_trade_cents,monthly_cents,spent_cents,allowed_assets,rules_text',
    }),
    historyRows<Transaction>('transactions', {
      ...family, select: 'id,label,kind,amount_cents,occurred_at', order: 'occurred_at.desc,id.asc',
    }, fullHistory),
    historyRows<Request>('requests', {
      ...family, select: 'id,asset_name,amount_cents,reason,status,requested_at', order: 'requested_at.desc,id.asc',
    }, fullHistory),
  ]);
  return { key: key ?? null, transactions, requests };
}

export async function loadParentDashboard(session: string | null, selectedId?: string, profile?: PracticeProfile) {
  const owner = { owner_email: `eq.${profile ? demoOwnerEmail(profile.workspaceId) : profiles.parent.email}` };

  try {
    const [[space], mainChildren, demoChildren] = await Promise.all([
      readRows<Space>('spaces', { ...owner, select: 'owner_name,space_name' }),
      readRows<Child>('children', profile
        ? { ...owner, select: childFields, order: 'display_name.asc,id.asc' }
        : { ...owner, email: `eq.${profiles.kid.email}`, select: childFields }),
      session ? readRows<Child>('children', {
        owner_email: `eq.${demoOwnerEmail(session)}`, select: childFields, order: 'display_name.asc,id.asc',
      }) : Promise.resolve([]),
    ]);
    if (!space || (!profile && !mainChildren[0])) throw new Error('The family space is missing');

    const children = [...mainChildren.filter((child) => child.email !== profile?.email), ...demoChildren];
    const child = children.find(({ id }) => id === selectedId) ?? children[0] ?? null;
    const details = child ? await childDetails(child) : { key: null, transactions: [], requests: [] };

    return {
      space, child, ...details,
      children: children.map(({ id, display_name, age }) => ({ id, display_name, age })),
    };
  } catch (error) {
    console.error('Demo dashboard unavailable:', error instanceof Error ? error.message : 'Unknown error');
    return null;
  }
}

export async function loadDashboard(profile?: Pick<PracticeProfile, 'email'>, selectedId?: string) {
  if (!profile) {
    const dashboard = await loadParentDashboard(null);
    return dashboard?.key && dashboard.child ? { ...dashboard, child: dashboard.child, choices: [] } : null;
  }

  try {
    const matches = await readRows<Child>('practice_children', {
      email: `eq.${profile.email}`, select: childFields, order: 'display_name.asc,id.asc',
    });
    const child = matches.length === 1 ? matches[0] : matches.find((item) => item.id === selectedId);
    const choices = matches.map(({ id, display_name }) => ({ id, display_name }));
    if (!child) return { child: null, choices };
    return { child, choices, ...await childDetails(child, true) };
  } catch (error) {
    console.error('Practice dashboard unavailable:', error instanceof Error ? error.message : 'Unknown error');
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
