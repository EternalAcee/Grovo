import { ArrowDownRight, Banknote, CircleDollarSign, ShieldCheck } from 'lucide-react';
import { Activity, DashboardUnavailable, RequestStatus } from '@/components/dashboard-parts';
import { MotionGroup, MotionItem } from '@/components/motion';
import { loadDashboard, money } from '@/lib/dashboard';

export const dynamic = 'force-dynamic';

export default async function ParentDashboard() {
  const data = await loadDashboard();
  if (!data) return <DashboardUnavailable role="parent" />;

  const { child, key, requests, space, transactions } = data;
  const pending = requests.filter((request) => request.status === 'pending');

  return (
    <main id="main-content" className="dashboard-main parent-main">
      <MotionGroup>
        <MotionItem className="dashboard-heading" >
          <div id="overview" data-enter>
            <p className="eyebrow"><span /> {space.space_name}&apos;s family space</p>
            <h1>{space.owner_name}&apos;s overview</h1>
            <p>See {child.display_name}&apos;s practice activity, limits, and requests.</p>
          </div>
        </MotionItem>
        <div className="parent-summary">
          <MotionItem className="panel summary-card">
            <span className="icon-tile"><Banknote size={20} aria-hidden /></span>
            <div><p>Practice balance</p><strong>{money(child.practice_balance_cents)}</strong></div>
          </MotionItem>
          <MotionItem className="panel summary-card">
            <span className="icon-tile"><ShieldCheck size={20} aria-hidden /></span>
            <div><p>Per-trade limit</p><strong>{money(key.per_trade_cents)}</strong></div>
          </MotionItem>
          <MotionItem className="panel summary-card">
            <span className="icon-tile icon-warm"><CircleDollarSign size={20} aria-hidden /></span>
            <div><p>Pending requests</p><strong>{pending.length}</strong></div>
          </MotionItem>
        </div>
        <div className="parent-content-grid">
          <MotionItem className="panel content-card">
            <section id="limits">
              <h2>Practice limits</h2>
              <div className="limit-row"><span>Per purchase</span><strong>{money(key.per_trade_cents)}</strong></div>
              <div className="limit-row"><span>Monthly practice limit</span><strong>{money(key.monthly_cents)}</strong></div>
              <div className="limit-progress">
                <label htmlFor="budget-progress">{money(key.spent_cents)} of {money(key.monthly_cents)} used</label>
                <progress id="budget-progress" max={key.monthly_cents} value={Math.min(key.spent_cents, key.monthly_cents)} />
              </div>
              <h3>Available investments</h3>
              <ul className="asset-list">{key.allowed_assets.map((asset) => <li key={asset}>{asset}</li>)}</ul>
            </section>
          </MotionItem>
          <MotionItem className="panel content-card">
            <section aria-labelledby="requests-heading">
              <h2 id="requests-heading">Practice requests</h2>
              <ul className="activity-list requests-list">
                {requests.length === 0 && <li className="empty-row">Requests will appear here.</li>}
                {requests.map((request) => (
                  <li key={request.id}>
                    <span className="icon-tile icon-warm"><ArrowDownRight size={18} aria-hidden /></span>
                    <span className="list-description"><strong>{request.asset_name}</strong><small>{request.reason}</small><RequestStatus status={request.status} /></span>
                    <strong>{money(request.amount_cents)}</strong>
                  </li>
                ))}
              </ul>
            </section>
          </MotionItem>
        </div>
        <MotionItem className="panel content-card parent-activity">
          <section id="activity"><h2>Recent activity</h2><Activity transactions={transactions} /></section>
        </MotionItem>
      </MotionGroup>
    </main>
  );
}
