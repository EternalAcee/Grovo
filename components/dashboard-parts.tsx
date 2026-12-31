import { ArrowDownLeft, ArrowUpRight, CloudOff, Clock3 } from 'lucide-react';
import { activityDate, money, type Dashboard } from '@/lib/dashboard';
import { ActionLink } from './motion';

export function Activity({ transactions }: { transactions: Dashboard['transactions'] }) {
  return (
    <ul className="activity-list">
      {transactions.length === 0 && <li className="empty-row">Activity will appear here.</li>}
      {transactions.map((item) => {
        const credit = item.kind === 'credit';
        const Icon = credit ? ArrowDownLeft : ArrowUpRight;
        return (
          <li key={item.id}>
            <span className={credit ? 'icon-tile' : 'icon-tile icon-warm'}><Icon size={18} aria-hidden /></span>
            <span className="list-description"><strong>{item.label}</strong><small><time dateTime={item.occurred_at}>{activityDate(item.occurred_at)}</time></small></span>
            <strong className={credit ? 'credit-amount' : undefined}>{credit ? '+' : '−'}{money(item.amount_cents)}</strong>
          </li>
        );
      })}
    </ul>
  );
}

export function RequestStatus({ status }: { status: Dashboard['requests'][number]['status'] }) {
  return <span className={`status status-${status}`}><Clock3 size={14} aria-hidden />{status === 'pending' ? 'Awaiting review' : status}</span>;
}

export function DashboardUnavailable({ role, personal = false }: { role: 'parent' | 'kid'; personal?: boolean }) {
  return (
    <main id="main-content" className="dashboard-main">
      <section className="panel unavailable" aria-labelledby="unavailable-title">
        <span className="icon-tile icon-warm"><CloudOff size={24} aria-hidden /></span>
        <h1 id="unavailable-title">Practice data unavailable</h1>
        <p>The dashboard could not load its practice data. Try opening it again.</p>
        <ActionLink href={`/${role}/dashboard${personal ? '?personal=1' : role === 'parent' ? '?demo=1' : ''}`} className="button button-primary">Retry dashboard</ActionLink>
      </section>
    </main>
  );
}
