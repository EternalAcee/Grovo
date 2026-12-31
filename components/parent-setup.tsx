'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Plus, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { maximumChildAge, minimumChildAge } from '@/lib/child-age';
import { practiceAssets } from '@/lib/practice-assets';
import { ActionButton } from './motion';

function ParentForm({ action, children, button, onSaved, personal }: {
  action: 'create-space' | 'set-key';
  children: ReactNode;
  button: string;
  onSaved: (id: string) => void;
  personal: boolean;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const saving = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving.current) return;
    const formData = new FormData(event.currentTarget);
    formData.set('action', action);
    if (personal) formData.set('personal', '1');
    saving.current = true;
    setPending(true);
    setError('');

    try {
      const response = await fetch(personal ? '/parent/dashboard/manage' : '/parent/dashboard/manage?demo=1', { method: 'POST', body: formData });
      if (response.redirected) { window.location.assign('/parent'); return; }
      const result = await response.json();
      if (!response.ok) {
        setError(result.message || 'The form could not be saved. Try again.');
        return;
      }
      if (typeof result.id !== 'string') throw new Error('Missing space ID');
      onSaved(result.id);
    } catch {
      setError('The form could not be saved. Try again.');
    } finally {
      saving.current = false;
      setPending(false);
    }
  }

  return (
    <form className="parent-form" onSubmit={submit} aria-busy={pending}>
      <fieldset disabled={pending} className="parent-fields">
        {children}
      </fieldset>
      {error && <p className="parent-form-error" role="alert">{error}</p>}
      <ActionButton className="button button-primary" type="submit" disabled={pending}>
        {pending ? 'Saving…' : button}<ArrowRight size={17} aria-hidden />
      </ActionButton>
    </form>
  );
}

export function CreateChildSpace({ personal }: { personal: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const firstField = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) firstField.current?.focus({ preventScroll: true });
  }, [open]);

  return (
    <div className="create-child">
      <div ref={trigger}>
        <ActionButton className="button button-primary" aria-expanded={open} aria-controls="create-space-form"
          onClick={() => setOpen(!open)}>
          {open ? <X size={18} aria-hidden /> : <Plus size={18} aria-hidden />}
          {open ? 'Close form' : 'Create a child’s space'}
        </ActionButton>
      </div>
      <div id="create-space-form">
        <AnimatePresence initial={false}>
          {open && (
            <motion.section className="panel content-card new-space-card" aria-labelledby="new-space-title"
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.23 }}>
              <h2 id="new-space-title">Create a child’s space</h2>
              <p>{personal ? 'Your child will use this email to open their portfolio and receive sign-in codes.' : 'Use fictional details for this browser’s demo.'}</p>
              <ParentForm action="create-space" button="Create space" personal={personal} onSaved={(id) => {
                setOpen(false);
                trigger.current?.querySelector('button')?.focus({ preventScroll: true });
                router.push(`/parent/dashboard?${personal ? 'personal=1&' : 'demo=1&'}space=${encodeURIComponent(id)}#limits`);
              }}>
                <label>Child’s name<input name="name" required maxLength={80} autoComplete="off" ref={firstField} /></label>
                <label>Child’s email<input name="email" type="email" required maxLength={254} autoComplete="off" /></label>
                <label>Age<input name="age" type="number" min={minimumChildAge} max={maximumChildAge}
                  step={1} inputMode="numeric" aria-describedby="child-age-range" required />
                  <small id="child-age-range">Ages {minimumChildAge}–{maximumChildAge}</small>
                </label>
              </ParentForm>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function SetChildKey({ id, childName, personal }: { id: string; childName: string; personal: boolean }) {
  const router = useRouter();

  return (
    <motion.div initial={{ opacity: 0.65, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
      <h2>Set {childName}&apos;s Key</h2>
      <p>Choose what {childName} can practice with and set the spending limits.</p>
      <ParentForm action="set-key" button="Save Key" personal={personal} onSaved={() => router.refresh()}>
        <input name="space" type="hidden" value={id} />
        <fieldset className="asset-choices">
          <legend>Allowed assets</legend>
          {practiceAssets.map((asset) => (
            <label key={asset}><input name="assets" type="checkbox" value={asset} />{asset}</label>
          ))}
        </fieldset>
        <div className="key-amounts">
          <label>Max per trade ($)<input name="trade" type="number" min="0.01" step="0.01" inputMode="decimal" required /></label>
          <label>Total budget ($)<input name="budget" type="number" min="0.01" step="0.01" inputMode="decimal" required /></label>
        </div>
        <label>Rules<textarea name="rules" required maxLength={500} rows={3} /></label>
      </ParentForm>
    </motion.div>
  );
}
