import { ArrowLeft, ArrowRight, KeyRound } from 'lucide-react';
import { ResendCode } from '@/components/resend-code';
import { errors } from '@/components/access';
import { Brand } from '@/components/brand';
import { ActionButton, ActionLink, MotionGroup, MotionItem } from '@/components/motion';
import { pendingParent } from '@/lib/parent-auth';

export const metadata = { title: 'Enter your email code' };

export default function VerifyPage({ searchParams }: { searchParams: { role?: string; error?: string } }) {
  const pending = pendingParent();
  const message = errors[searchParams.error ?? ''] ?? errors.code;
  return (
    <>
      <header className="site-header"><div className="site-width"><Brand /></div></header>
      <main id="main-content" className="access-page site-width">
        <MotionGroup className="access-wrap">
          <MotionItem><ActionLink href="/parent" className="text-link"><ArrowLeft size={17} aria-hidden /> Back to email</ActionLink></MotionItem>
          <MotionItem className="panel access-panel">
            <span className="icon-tile"><KeyRound size={23} aria-hidden /></span>
            <h1>{pending ? 'Check your email' : 'Request an email code'}</h1>
            {pending ? (
              <>
                <p>Enter the six-digit code we sent to open your dashboard on this device.</p>
                <form method="post" action="/verify/submit">

                  <label htmlFor="access-code">Email code</label>
                  <input id="access-code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code"
                    required minLength={6} maxLength={6} pattern="[0-9]{6}" aria-invalid={!!searchParams.error}
                    aria-describedby={searchParams.error ? 'code-error' : undefined} />
                  {searchParams.error && <p className="field-error" id="code-error" role="alert">{message}</p>}
                  <ActionButton className="button button-primary" type="submit">Open dashboard <ArrowRight size={18} aria-hidden /></ActionButton>
                </form>
                <ResendCode seconds={Math.max(0, Math.ceil((pending.sent + 60000 - Date.now()) / 1000))} />
              </>
            ) : <p>Enter your email to request a code for this device.</p>}
            <ActionLink href="/parent" className="text-link">{pending ? 'Use another email' : 'Enter your email'}</ActionLink>
          </MotionItem>
        </MotionGroup>
      </main>
    </>
  );
}
