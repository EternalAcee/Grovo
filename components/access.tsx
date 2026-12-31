import { ArrowLeft, ArrowRight, Compass, ShieldCheck } from 'lucide-react';
import { Brand } from './brand';
import { ActionButton, ActionLink, MotionGroup, MotionItem } from './motion';
import { parentDemoCode, type Role } from '@/lib/profiles';

export const errors: Record<string, string> = {
  code: 'That code doesn’t match. Enter all six digits from your latest Grovo email.',
  expired: 'That code is incorrect or has expired. Check your latest email or select Resend code. Codes last 10 minutes.',
  limit: 'Too many attempts. Please wait before trying again.',
  restricted: 'The email provider can’t send to this address. You can still use Try Demo from the home page.',
  delivery: 'We couldn’t send a code. The test sender only supports the owner’s email. Use Try Demo from the home page to explore Grovo.',
  workspace: 'You’re signed in, but your family space couldn’t open. Try opening your dashboard again.',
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
            {parent && error === 'workspace' ? (
              <>
                <p role="alert">{errors.workspace}</p>
                <ActionLink href="/parent/dashboard?personal=1" className="button button-primary">Retry dashboard</ActionLink>
              </>
            ) : (
              <>
            <p>{parent ? 'Use your own email to open your dashboard. On a new device, we’ll send you a one-time code.' : 'Enter the email your parent used to create your space.'}</p>
            <form method="post" action="/enter">
              <input type="hidden" name="role" value={role} />
              <label htmlFor="profile-email">{parent ? 'Email address or demo code' : 'Email address'}</label>
              <input id="profile-email" type={parent ? 'text' : 'email'} autoCapitalize="none" spellCheck={false} name="email" autoComplete="email" required
                maxLength={254} aria-invalid={error === 'email'} aria-describedby={message ? 'email-error' : undefined} />
              {parent && (
                <div className="rounded-xl bg-[#F4A261]/15 px-4 py-3">
                  <strong>Demo code: {parentDemoCode}</strong>
                  <p className="field-help">Enter this code instead of an email to explore James’s dashboard.</p>
                </div>
              )}
              {message && <p id="email-error" className="field-error" role="alert">{message}</p>}
              <ActionButton className="button button-primary" type="submit">Continue <ArrowRight size={18} aria-hidden /></ActionButton>
            </form>
              </>
            )}
          </MotionItem>
        </MotionGroup>
      </main>
    </div>
  );
}
