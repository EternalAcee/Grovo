import { ArrowLeft, ArrowRight, Compass, ShieldCheck } from 'lucide-react';
import { Brand } from './brand';
import { ActionButton, ActionLink, MotionGroup, MotionItem } from './motion';
import type { Role } from '@/lib/profiles';

const errors: Record<string, string> = {
  email: 'Enter a valid email address.',
  space: 'We couldn’t find a space for this email. Ask your parent to check the email they used or create your space first.',
  wait: 'A code was requested recently. Wait a minute and try again.',
  unavailable: 'Email codes are unavailable right now. Try again later.',
};

export function Access({ role, error }: { role: Role; error?: string }) {
  const parent = role === 'parent';
  const Icon = parent ? ShieldCheck : Compass;
  const message = !parent && error === 'unavailable' ? 'Your space is unavailable right now. Try again later.' : error && errors[error];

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
            <p>{parent ? 'Use your own email to open your dashboard. On a new device, we’ll send you a one-time code.' : 'Enter the email your parent used to create your space.'}</p>
            <form method="post" action="/enter">
              <input type="hidden" name="role" value={role} />
              <label htmlFor="profile-email">Email address</label>
              <input id="profile-email" type="email" name="email" autoComplete="email" required
                maxLength={254} aria-invalid={error === 'email'} aria-describedby={message ? 'email-error' : undefined} />
              {message && <p id="email-error" className="field-error" role="alert">{message}</p>}
              <ActionButton className="button button-primary" type="submit">Continue <ArrowRight size={18} aria-hidden /></ActionButton>
            </form>
          </MotionItem>
        </MotionGroup>
      </main>
    </div>
  );
}
