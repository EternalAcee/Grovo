import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowDownRight, Banknote, CircleDollarSign, KeyRound, ShieldCheck } from 'lucide-react';
import { Activity, DashboardUnavailable, RequestStatus } from '@/components/dashboard-parts';
import { MotionGroup, MotionItem } from '@/components/motion';
import { CreateChildSpace, SetChildKey } from '@/components/parent-setup';
import { loadParentDashboard, money } from '@/lib/dashboard';
import { isSpaceId, readDemoSession } from '@/lib/demo-session';
import { readParent } from '@/lib/parent-auth';

export const dynamic = 'force-dynamic';

export default async function ParentDashboard({ searchParams }: { searchParams: { space?: string; demo?: string } }) {
  const personal = searchParams.demo !== '1';
  const profile = personal ? await readParent().catch(() => redirect('/parent?error=workspace')) : null;
  if (personal && !profile) redirect('/parent');

  const selectedId = isSpaceId(searchParams.space) ? searchParams.space.toLowerCase() : undefined;
  const data = await loadParentDashboard(personal ? null : readDemoSession(), selectedId, profile ?? undefined);
  if (!data) return <DashboardUnavailable role="parent" personal={personal} />;

  const { child, children, key, requests, space, transactions } = data;
  const pending = requests.filter((request) => request.status === 'pending');

  return (
    <main id="main-content" className="dashboard-main parent-main">
      <MotionGroup>
        <MotionItem className="dashboard-heading parent-heading">
          <div id="overview" data-enter>
            <p className="eyebrow"><span /> {personal ? space.space_name : `${space.space_name}’s family space`}</p>
            <h1>{personal ? 'Your parent dashboard' : `${space.owner_name}'s overview`}</h1>
            <p>Manage child spaces, practice Keys, and requests.</p>
          </div>
          <CreateChildSpace personal={personal} />
        </MotionItem>
        {!child && (
          <MotionItem className="panel content-card space-switcher">
            <section id="limits">
              <h2>Child spaces</h2>
              <p>Create a child’s space to set their Key and see their practice activity.</p>
            </section>
          </MotionItem>
        )}
        {child && (
          <>
          <MotionItem className="panel space-switcher">
          <h2>Child spaces</h2>
          <nav aria-label="Child spaces">
            {children.map((item, index) => (
              <Link key={item.id} href={!personal && index === 0 ? '/parent/dashboard?demo=1'
                : `/parent/dashboard?${personal ? 'personal=1&' : 'demo=1&'}space=${item.id}`}
                className="space-choice" aria-current={item.id === child.id ? 'page' : undefined} scroll={false}>
                <span className="avatar avatar-kid" aria-hidden>{Array.from(item.display_name)[0]?.toUpperCase()}</span>
                <span><strong>{item.display_name}</strong>{item.age !== null && <small>Age {item.age}</small>}</span>
              </Link>
            ))}
          </nav>
        </MotionItem>
        <div className="parent-summary">
          <MotionItem className="panel summary-card">
            <span className="icon-tile"><Banknote size={20} aria-hidden /></span>
            <div><p>Practice balance</p><strong>{money(child.practice_balance_cents)}</strong></div>
          </MotionItem>
          <MotionItem className="panel summary-card">
            <span className="icon-tile"><ShieldCheck size={20} aria-hidden /></span>
            <div><p>Per-trade limit</p>{key ? <strong>{money(key.per_trade_cents)}</strong> : <strong className="summary-empty">Set a Key</strong>}</div>
          </MotionItem>
          <MotionItem className="panel summary-card">
            <span className="icon-tile icon-warm"><CircleDollarSign size={20} aria-hidden /></span>
            <div><p>Pending requests</p><strong>{pending.length}</strong></div>
          </MotionItem>
        </div>
        <div className="parent-content-grid">
          <MotionItem className="panel content-card">
            <section id="limits">
              {key ? (
                <>
                  <div className="key-heading">
                    <h2>{child.display_name}&apos;s current Key</h2>
                    <span className="key-status"><KeyRound size={15} aria-hidden /> Key set</span>
                  </div>
                  <div className="limit-row"><span>Max per trade</span><strong>{money(key.per_trade_cents)}</strong></div>
                  <div className="limit-row"><span>Total budget</span><strong>{money(key.monthly_cents)}</strong></div>
                  <div className="limit-progress">
                    <label htmlFor="budget-progress">{money(key.spent_cents)} of {money(key.monthly_cents)} used</label>
                    <progress id="budget-progress" max={key.monthly_cents} value={Math.min(key.spent_cents, key.monthly_cents)} />
                  </div>
                  <h3>Allowed assets</h3>
                  <ul className="asset-list">{key.allowed_assets.map((asset) => <li key={asset}>{asset}</li>)}</ul>
                  {key.rules_text && <><h3>Rules</h3><p className="key-rules">{key.rules_text}</p></>}
                </>
              ) : <SetChildKey key={child.id} id={child.id} childName={child.display_name} personal={personal} />}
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
        </>
        )}
      </MotionGroup>
    </main>
  );
}
