import { BookOpen, Compass, Flag, Hourglass, Wallet } from 'lucide-react';
import { Activity, DashboardUnavailable, RequestStatus } from '@/components/dashboard-parts';
import { MotionGroup, MotionItem } from '@/components/motion';
import { loadDashboard, money } from '@/lib/dashboard';

export const dynamic = 'force-dynamic';

export default async function KidDashboard() {
  const data = await loadDashboard();
  if (!data) return <DashboardUnavailable role="kid" />;

  const { child, key, requests, transactions } = data;
  const savedPercent = Math.min(100, Math.round((child.savings_cents / child.savings_target_cents) * 100));

  return (
    <main id="main-content" className="site-width kid-main">
      <MotionGroup>
        <MotionItem>
          <section className="kid-hero" id="practice" data-enter aria-labelledby="kid-heading">
            <div>
              <p className="eyebrow"><Compass size={16} aria-hidden /> Your practice space</p>
              <h1 id="kid-heading">Welcome, {child.display_name}.</h1>
              <p>See what you&apos;ve saved, spent, and asked to try.</p>
            </div>
            <div className="kid-balance">
              <Wallet size={23} aria-hidden />
              <span>Practice balance</span>
              <strong>{money(child.practice_balance_cents)}</strong>
              <small>{money(key.per_trade_cents)} per purchase before approval</small>
            </div>
          </section>
        </MotionItem>
        <div className="kid-learning-grid">
          <MotionItem className="panel kid-goal">
            <section id="goal">
              <span className="icon-tile icon-warm"><Flag size={22} aria-hidden /></span>
              <h2>My savings goal</h2>
              <p>{child.savings_label}</p>
              <div className="goal-progress">
                <label htmlFor="goal-progress"><strong>{money(child.savings_cents)}</strong> of {money(child.savings_target_cents)}</label>
                <span>{savedPercent}%</span>
              </div>
              <progress id="goal-progress" max={child.savings_target_cents} value={Math.min(child.savings_cents, child.savings_target_cents)} />
            </section>
          </MotionItem>
          <MotionItem className="panel kid-lesson">
            <section aria-labelledby="lesson-heading">
              <span className="icon-tile"><BookOpen size={22} aria-hidden /></span>
              <h2 id="lesson-heading">Why start with practice money?</h2>
              <p>Investments can gain or lose value. Practice money lets you learn how a decision feels before using real money.</p>
            </section>
          </MotionItem>
        </div>
        <div className="kid-learning-grid kid-bottom">
          <MotionItem className="panel content-card">
            <section id="activity"><h2>My activity</h2><Activity transactions={transactions} /></section>
          </MotionItem>
          <MotionItem className="panel content-card">
            <section aria-labelledby="kid-requests">
              <h2 id="kid-requests">My requests</h2>
              <ul className="activity-list requests-list">
                {requests.length === 0 && <li className="empty-row">Requests will appear here.</li>}
                {requests.map((request) => (
                  <li key={request.id}>
                    <span className="icon-tile icon-warm"><Hourglass size={18} aria-hidden /></span>
                    <span className="list-description"><strong>{request.asset_name}</strong><small>{request.reason}</small><RequestStatus status={request.status} /></span>
                    <strong>{money(request.amount_cents)}</strong>
                  </li>
                ))}
              </ul>
            </section>
          </MotionItem>
        </div>
      </MotionGroup>
    </main>
  );
}
