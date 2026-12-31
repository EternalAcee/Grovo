import Link from 'next/link';
import { BookOpen, Compass, Flag, Hourglass, KeyRound, Wallet } from 'lucide-react';
import { redirect } from 'next/navigation';
import { Activity, DashboardUnavailable, RequestStatus } from '@/components/dashboard-parts';
import { MotionGroup, MotionItem } from '@/components/motion';
import { loadDashboard, money } from '@/lib/dashboard';
import { personalDashboard, readKidProfile } from '@/lib/practice-access';

export const dynamic = 'force-dynamic';

export default async function KidDashboard({ searchParams }: { searchParams: { personal?: string; space?: string } }) {
  const personal = searchParams.personal === '1';
  const profile = personal ? readKidProfile() : null;
  if (personal && !profile) redirect('/kid');

  const data = await loadDashboard(profile ?? undefined, searchParams.space);
  if (!data) return <DashboardUnavailable role="kid" personal={personal} />;
  if (!data.child && !data.choices.length) redirect('/kid?error=space');

  const spaces = data.choices.length > 1 && (
    <nav className="panel space-switcher content-card" aria-label="Your portfolios">
      <h2>Choose your space</h2>
      <div className="portfolio-choices">
        {data.choices.map((choice) => (
          <Link key={choice.id} href={`${personalDashboard('kid')}&space=${choice.id}`}
            className="space-choice" aria-current={choice.id === data.child?.id ? 'page' : undefined}>
            {choice.display_name}
          </Link>
        ))}
      </div>
    </nav>
  );
  if (!data.child) return <main id="main-content" className="site-width kid-main">{spaces}</main>;

  const { child, key, requests, transactions } = data;
  const savedPercent = Math.min(100, Math.round((child.savings_cents / child.savings_target_cents) * 100));

  return (
    <main id="main-content" className="site-width kid-main">
      <MotionGroup>
        {spaces}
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
              <small>{key ? `${money(key.per_trade_cents)} per purchase before approval` : 'Your practice activity will appear here.'}</small>
            </div>
          </section>
        </MotionItem>
        {personal && (
          <MotionItem className="panel content-card kid-portfolio">
            <section aria-labelledby="portfolio-title">
              <div className="key-heading">
                <h2 id="portfolio-title">My portfolio</h2>
                {key && <span className="key-status"><KeyRound size={15} aria-hidden /> My Key</span>}
              </div>
              {key ? (
                <>
                  <div className="limit-row"><span>Total budget</span><strong>{money(key.monthly_cents)}</strong></div>
                  <div className="limit-row"><span>Spent</span><strong>{money(key.spent_cents)}</strong></div>
                  <div className="limit-row"><span>Budget left</span><strong>{money(Math.max(0, key.monthly_cents - key.spent_cents))}</strong></div>
                  <h3>Allowed investments</h3>
                  <ul className="asset-list">{key.allowed_assets.map((asset) => <li key={asset}>{asset}</li>)}</ul>
                  {key.rules_text && <><h3>Family rules</h3><p className="key-rules">{key.rules_text}</p></>}
                </>
              ) : <p>Your parent still needs to set your Key. Your budget and allowed investments will appear here.</p>}
            </section>
          </MotionItem>
        )}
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
