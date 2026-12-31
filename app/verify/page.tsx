import { ArrowLeft, ArrowRight, KeyRound } from 'lucide-react';
import { cookies } from 'next/headers';
import { Brand } from '@/components/brand';
import { ActionButton, ActionLink, MotionGroup, MotionItem } from '@/components/motion';
import { codeCookie } from '@/lib/practice-access';

export const metadata = { title: 'Enter your email code' };

export default function VerifyPage({ searchParams }: { searchParams: { role?: string; error?: string } }) {
  const role = searchParams.role === 'kid' ? 'kid' : 'parent';
  const pending = cookies().has(codeCookie);
  const message = searchParams.error === 'unavailable'
    ? 'The code could not be checked. Try again.'
    : 'That code is incorrect or has expired. Try again or request a new code.';

  return (
    <>
      <header className="site-header"><div className="site-width"><Brand /></div></header>
      <main id="main-content" className="access-page site-width">
        <MotionGroup className="access-wrap">
          <MotionItem><ActionLink href={`/${role}`} className="text-link"><ArrowLeft size={17} aria-hidden /> Back to email</ActionLink></MotionItem>
          <MotionItem className="panel access-panel">
            <span className="icon-tile"><KeyRound size={23} aria-hidden /></span>
            <h1>{pending ? 'Check your email' : 'Request an email code'}</h1>
            {pending ? (
              <>
                <p>Enter the six-digit code we sent to open your dashboard on this device.</p>
                <form method="post" action="/verify/submit">
                  <input type="hidden" name="role" value={role} />
                  <label htmlFor="access-code">Email code</label>
                  <input id="access-code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code"
                    required minLength={6} maxLength={6} pattern="[0-9]{6}" aria-invalid={!!searchParams.error}
                    aria-describedby={searchParams.error ? 'code-error' : undefined} />
                  {searchParams.error && <p className="field-error" id="code-error" role="alert">{message}</p>}
                  <ActionButton className="button button-primary" type="submit">Open dashboard <ArrowRight size={18} aria-hidden /></ActionButton>
                </form>
              </>
            ) : <p>Enter your email to request a code for this device.</p>}
            <ActionLink href={`/${role}`} className="text-link">{pending ? 'Request a new code' : 'Enter your email'}</ActionLink>
          </MotionItem>
        </MotionGroup>
      </main>
    </>
  );
}
