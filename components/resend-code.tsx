'use client';

import { useEffect, useState } from 'react';
import { ActionButton } from './motion';

export function ResendCode({ seconds }: { seconds: number }) {
  const [remaining, setRemaining] = useState(seconds);
  useEffect(() => {
    if (!seconds) return;
    const until = Date.now() + seconds * 1000;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      setRemaining(left);
      if (!left) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [seconds]);

  return (
    <form method="post" action="/verify/submit">
      <input type="hidden" name="action" value="resend" />
      <ActionButton className="text-link" type="submit" disabled={remaining > 0}>
        {remaining ? `Resend code in ${remaining}s` : 'Resend code'}
      </ActionButton>
    </form>
  );
}
