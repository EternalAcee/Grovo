'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, KeyRound, ShieldCheck } from 'lucide-react';
import { ActionButton, MotionGroup, MotionItem } from './motion';
import { parentDemoCode } from '@/lib/profiles';

export function ParentSteps() {
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [wrong, setWrong] = useState(false);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const Icon = step === 'email' ? ShieldCheck : KeyRound;

  useEffect(() => {
    function restoreStep() {
      const address = window.history.state?.parentEmail;
      if (address) setEmail(address);
      setStep(window.location.hash === '#code' && address ? 'code' : 'email');
      setWrong(false);
      setError('');
      setBusy(false);
    }

    restoreStep();
    window.addEventListener('popstate', restoreStep);
    window.addEventListener('pageshow', restoreStep);
    return () => {
      window.removeEventListener('popstate', restoreStep);
      window.removeEventListener('pageshow', restoreStep);
    };
  }, []);

  function showCode() {
    const state = { ...window.history.state, parentEmail: email };
    window.history.replaceState(state, '', '/parent');
    window.history.pushState(state, '', '/parent#code');
    setStep('code');
  }

  return (
    <MotionGroup className="access-wrap" key={step}>
      <MotionItem className="panel access-panel">
        <span className="icon-tile"><Icon size={23} aria-hidden /></span>
        {step === 'email' && (
          <>
            <h1>Parent sign-in</h1>
            <form method="post" onSubmit={event => { event.preventDefault(); showCode(); }}>
              <label htmlFor="email">Email address</label>
              <input id="email" value={email} onChange={event => setEmail(event.target.value)} type="email" autoComplete="email" required maxLength={254} />
              <ActionButton type="submit" className="button button-primary">Continue <ArrowRight size={18} aria-hidden /></ActionButton>
            </form>
          </>
        )}
        {step === 'code' && (
          <>
            <h1>Enter the demo code</h1>
            <form method="post" onSubmit={async event => {
              event.preventDefault();
              const code = new FormData(event.currentTarget).get('code');
              if (code !== parentDemoCode) return setWrong(true);
              setBusy(true);
              setError('');
              try {
                const res = await fetch('/parent/space', {
                  method: 'POST', headers: {'Content-Type':'application/json'},
                  body: JSON.stringify({op:'open', email, code}),
                });
                if (window.location.hash !== '#code') return;
                if (res.ok) return window.location.assign('/parent/dashboard');
                setError(res.status === 400 ? 'Check your email address.' : 'Could not open your space. Try again.');
              } catch { setError('Could not connect. Try again.'); }
              setBusy(false);
            }}>
              <label htmlFor="code">Demo code: <strong className="text-xl tracking-widest">{parentDemoCode}</strong></label>
              <input id="code" name="code" autoFocus inputMode="numeric" autoComplete="off" required
                maxLength={6} aria-invalid={wrong} aria-describedby={wrong ? 'error' : undefined}
                onChange={() => setWrong(false)} />
              {wrong && <p id="error" role="alert" className="field-error">Enter the demo code shown above.</p>}
              {error && <p role="alert" className="field-error">{error}</p>}
              <ActionButton type="submit" disabled={busy} className="button button-primary">Continue <ArrowRight size={18} aria-hidden /></ActionButton>
            </form>
          </>
        )}
      </MotionItem>
    </MotionGroup>
  );
}
