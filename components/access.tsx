import { ArrowLeft, ArrowRight, Compass, ShieldCheck } from 'lucide-react';
import { Brand } from './brand';
import { ActionButton, ActionLink, MotionGroup, MotionItem } from './motion';
import { profiles, type Role } from '@/lib/profiles';

export function Access({ role, invalid }: { role: Role; invalid: boolean }) {
  const parent = role === 'parent';
  const profile = profiles[role];
  const Icon = parent ? ShieldCheck : Compass;

  return (
    <div>
      <header className="site-header"><div className="site-width"><Brand /></div></header>
      <main id="main-content" className="access-page site-width">
        <MotionGroup className="access-wrap">
          <MotionItem>
            <ActionLink href="/" className="text-link"><ArrowLeft size={17} aria-hidden /> Home</ActionLink>
          </MotionItem>
          <MotionItem className="panel access-panel">
            <span className={parent ? 'icon-tile' : 'icon-tile icon-warm'}><Icon size={23} aria-hidden /></span>
            <h1>{parent ? 'Parent dashboard' : 'Kid dashboard'}</h1>
            <p>Enter {profile.name}&apos;s demo email to open the practice workspace.</p>
            <form method="post" action="/enter">
              <input type="hidden" name="role" value={role} />
              <label htmlFor="profile-email">Email address</label>
              <input id="profile-email" type="email" name="email" autoComplete="email" required
                maxLength={254} aria-invalid={invalid} aria-describedby={invalid ? 'email-error demo-email' : 'demo-email'} />
              {invalid && <p id="email-error" className="field-error" role="alert">Use the demo email shown below.</p>}
              <p id="demo-email" className="field-help">Demo email <strong>{profile.email}</strong></p>
              <ActionButton className="button button-primary" type="submit">Open dashboard <ArrowRight size={18} aria-hidden /></ActionButton>
            </form>
          </MotionItem>
        </MotionGroup>
      </main>
    </div>
  );
}
