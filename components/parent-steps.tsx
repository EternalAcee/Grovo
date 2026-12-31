'use client';

import { useState } from 'react';
import { ArrowRight, KeyRound, ShieldCheck, Sprout } from 'lucide-react';
import { ActionButton, MotionGroup, MotionItem } from './motion';
import { parentDemoCode } from '@/lib/profiles';

export function ParentSteps() {
  const [step, setStep] = useState<'email' | 'code' | 'done'>('email');
  const [wrong, setWrong] = useState(false);
  const Icon = step === 'email' ? ShieldCheck : step === 'code' ? KeyRound : Sprout;

  return (
    <MotionGroup className="access-wrap" key={step}>
      <MotionItem className="panel access-panel">
        <span className="icon-tile"><Icon size={23} aria-hidden /></span>
        {step === 'email' && (
          <>
            <h1>Parent sign-in</h1>
            <form method="post" onSubmit={event => { event.preventDefault(); setStep('code'); }}>
              <label htmlFor="email">Email address</label>
              <input id="email" type="email" autoComplete="email" required maxLength={254} />
              <ActionButton type="submit" className="button button-primary">Continue <ArrowRight size={18} aria-hidden /></ActionButton>
            </form>
          </>
        )}
        {step === 'code' && (
          <>
            <h1>Enter the demo code</h1>
            <form method="post" onSubmit={event => {
              event.preventDefault();
              if (new FormData(event.currentTarget).get('code') === parentDemoCode) setStep('done');
              else setWrong(true);
            }}>
              <label htmlFor="code">Demo code: <strong className="text-xl tracking-widest">{parentDemoCode}</strong></label>
              <input id="code" name="code" autoFocus inputMode="numeric" autoComplete="off" required
                maxLength={6} aria-invalid={wrong} aria-describedby={wrong ? 'error' : undefined}
                onChange={() => setWrong(false)} />
              {wrong && <p id="error" role="alert" className="field-error">Enter the demo code shown above.</p>}
              <ActionButton type="submit" className="button button-primary">Continue <ArrowRight size={18} aria-hidden /></ActionButton>
            </form>
          </>
        )}
        {step === 'done' && <h1>Create your child’s space</h1>}
      </MotionItem>
    </MotionGroup>
  );
}
