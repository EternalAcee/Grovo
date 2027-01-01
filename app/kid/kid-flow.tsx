'use client';

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Image from 'next/image';
import { ArrowRight, Bike, BookOpen, ChevronLeft, Coins, Dumbbell, Flag, Flame, Gamepad2, GraduationCap, KeyRound, Plane, ShieldCheck, Smartphone, Sparkles, Sprout, Wallet } from 'lucide-react';
import { Brand } from '@/components/brand';
import { ages, readOnboarding, type KidProfile, type KidSpace } from './profile';

const goals = [
  { label: 'My dream trip', icon: Plane },
  { label: 'My first $1,000', icon: Coins },
  { label: 'College', icon: GraduationCap },
  { label: 'Buy an asset', icon: KeyRound },
  { label: 'A new bike', icon: Bike },
  { label: 'A new phone/game setup', icon: Smartphone, second: Gamepad2 },
];
const interests = [
  ['🎮', 'Games'], ['📱', 'Phones & gadgets'], ['🍿', 'Shows & movies'],
  ['🍔', 'Food'], ['🛍️', 'Shopping'], ['🏎️', 'Cars'],
];

const headlines = ['What should we call you?', 'What are you saving for?', 'What do you love?'];
const subtitles = [
  'We use this to personalize your lessons. Only your family sees it.',
  'Choose a goal so the lessons fit what you are saving for.',
  'We’ll start you with companies behind things you already use. Pick as many as you like.',
];
const press = { whileHover: { y: -2 }, whileTap: { scale: 0.98 } };

function Button({ children, onClick, kind = 'button', style = '' }: {
  children: ReactNode; onClick?: () => void; kind?: 'button' | 'submit'; style?: string;
}) {
  return <motion.button {...press} type={kind} onClick={onClick} className={style}>{children}</motion.button>;
}


const stages = ['', '#name', '#goal', '#interests', '#ready', '#dashboard'];
const draftPrefix = 'grovo-onboarding:';
const intro = [
  { icon: Sparkles, title: 'Learn in small steps', detail: 'Short lessons with real companies.' },
  { icon: Dumbbell, title: 'Practice with virtual money', detail: 'Try ideas with no real money at risk.' },
  { icon: ShieldCheck, title: 'Money Mode, with family limits', detail: 'A parent sets the limits. Inside them, you decide.' },
];

type Draft = {
  name: string;
  age?: number;
  goal: string;
  otherGoal: string;
  selected: string[];
  addInterest: boolean;
  otherInterest: string;
};

const blank: Draft = { name: '', goal: '', otherGoal: '', selected: [], addInterest: false, otherInterest: '' };
const eren: KidSpace = {
  scope: 'demo',
  profile: { name: 'Eren', age: 13, goal: 'My first $1,000', interests: ['Games', 'Phones & gadgets'] },
  portfolioCents: 12800,
  lessons: 12,
  streak: 6,
};

function toProfile(draft: Draft) {
  return readOnboarding({
    name: draft.name, age: draft.age, goal: draft.goal === 'Other' ? draft.otherGoal : draft.goal,
    interests: [...draft.selected, ...(draft.addInterest ? [draft.otherInterest] : [])],
  });
}

function browserDraft(scope: string) {
  try {
    const saved = sessionStorage.getItem(draftPrefix + scope);
    return saved ? { ...blank, ...JSON.parse(saved) } as Draft : blank;
  } catch { return blank; }
}

function nextIncomplete(draft: Draft) {
  if (!draft.name.trim() || !draft.age || !ages.includes(draft.age)) return 1;
  if (!draft.goal || (draft.goal === 'Other' && !draft.otherGoal.trim())) return 2;
  if (draft.addInterest && !draft.otherInterest.trim()) return 3;
  return 4;
}

type SpaceAction = { op: 'open'; email: string } | { op: 'load' } | { op: 'finish'; profile: KidProfile; scope: string };

async function requestSpace(action: SpaceAction): Promise<KidSpace> {
  const response = await fetch('/kid/space', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(action),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Could not open your space. Try again.');
  return result;
}

function KidHeader() {
  return <header className="kp-header"><div className="kp-header-inner"><Brand /></div></header>;
}

function KidHome({ space, demo = false }: { space: KidSpace; demo?: boolean }) {
  const { profile, portfolioCents, lessons, streak } = space;
  if (!profile) return null;
  return <motion.section className="kp-home"
    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24 }}>
    <div className="kp-welcome">
      <div><p>MY DASHBOARD{demo ? ' · DEMO' : ''}</p><h1>Hi, {profile.name}!</h1><span>Here’s what you’re working toward.</span></div>
      <div className="kp-welcome-icon" aria-hidden="true"><Sprout size={63} strokeWidth={1.45} /></div>
    </div>
    <div className="kp-home-grid">
      <article className="kp-home-card kp-goal">
        <Flag size={22} aria-hidden="true" /><h2>My saving goal</h2>
        <strong>{profile.goal}</strong>
        {profile.interests.length > 0 && <div className="kp-dashboard-interests">
          {profile.interests.map((interest) => <span key={interest}>{interest}</span>)}
        </div>}
      </article>
      <article className="kp-home-card kp-wallet">
        <Wallet size={22} aria-hidden="true" /><h2>Practice portfolio</h2>
        {portfolioCents !== null ? <><strong>{(portfolioCents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</strong><p>Demo portfolio value</p></> : <p>No activity yet</p>}
      </article>
      <article className="kp-home-card kp-stats">
        <h2>My learning</h2>
        <div><BookOpen size={21} aria-hidden="true" /><b>{lessons}</b><span>Lessons completed</span></div>
        <div><Flame size={21} aria-hidden="true" /><b>{streak}</b><span>Day streak</span></div>
      </article>
    </div>
  </motion.section>;
}



export function KidDemo() {
  return <div className="kp"><KidHeader /><main className="kp-main kp-dashboard" id="main-content"><KidHome space={eren} demo /></main></div>;
}

export function KidFlow() {
  const [stage, setStage] = useState(0);
  const [direction, setDirection] = useState(1);
  const [email, setEmail] = useState('');
  const [space, setSpace] = useState<KidSpace | null>(null);
  const [draft, setDraft] = useState<Draft>(blank);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const main = useRef<HTMLElement>(null);
  const goalInput = useRef<HTMLInputElement>(null);
  const interestInput = useRef<HTMLInputElement>(null);
  const cache = useRef<KidSpace | null>(null);
  const currentDraft = useRef<Draft>(blank);
  const currentStage = useRef(0);
  const reduceMotion = useReducedMotion();

  function show(next: number) {
    setDirection(next >= currentStage.current ? 1 : -1);
    currentStage.current = next;
    setStage(next);
    setError('');
  }

  function navigate(next: number, replace = false) {
    const path = '/kid' + stages[next];
    if (replace) window.history.replaceState(window.history.state, '', path);
    else window.history.pushState({ ...window.history.state, grovoFrom: currentStage.current }, '', path);
    show(next);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function applySpace(value: KidSpace) {
    cache.current = value;
    setSpace(value);
    const restored = browserDraft(value.scope);
    currentDraft.current = restored;
    setDraft(restored);
  }

  useEffect(() => {
    let generation = 0;
    let active = true;
    async function restore() {
      const run = ++generation;
      const hash = window.location.hash;
      const wanted = stages.indexOf(hash);
      if (wanted <= 0) { show(0); setLoading(false); return; }
      setLoading(!cache.current);
      try {
        const value = cache.current ?? await requestSpace({ op: 'load' });
        if (!active || run !== generation) return;
        if (!cache.current) applySpace(value);
        const saved = currentDraft.current;
        const next = wanted === 5 && value.profile ? 5 : Math.min(wanted, nextIncomplete(saved));
        if (next === wanted) show(next);
        else navigate(next, true);
      } catch (e) {
        if (!active || run !== generation) return;
        navigate(0, true);
        setError(e instanceof Error ? e.message : 'Could not open your space. Try again.');
      } finally {
        if (active && run === generation) setLoading(false);
      }
    }
    void restore();
    window.addEventListener('popstate', restore);
    return () => { active = false; window.removeEventListener('popstate', restore); };
  }, []);

  useEffect(() => { if (stage > 0) main.current?.focus({ preventScroll: true }); }, [stage]);
  useEffect(() => { if (draft.goal === 'Other') goalInput.current?.focus(); }, [draft.goal]);
  useEffect(() => { if (draft.addInterest) interestInput.current?.focus(); }, [draft.addInterest]);

  function update(changes: Partial<Draft>) {
    const next = { ...currentDraft.current, ...changes };
    currentDraft.current = next;
    setDraft(next);
    if (space) {
      try { sessionStorage.setItem(draftPrefix + space.scope, JSON.stringify(next)); }
      catch { /* The form can still be completed when browser storage is disabled. */ }
    }
    setError('');
  }

  function back() {
    if (busy || stage < 1) return;
    if (window.history.state?.grovoFrom === stage - 1) window.history.back();
    else navigate(stage - 1, true);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const start = window.location.hash;
    if (stage === 0) {
      setBusy(true);
      setError('');
      try {
        const next = await requestSpace({ op: 'open', email });
        if (window.location.hash !== start) return;
        applySpace(next);
        navigate(next.profile ? 5 : 1);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Could not open your space. Try again.');
      } finally { setBusy(false); }
      return;
    }
    if (stage === 1 && (!draft.name.trim() || !draft.age)) {
      setError('Enter your first name and choose your age.');
      return;
    }
    if (stage === 2 && (!draft.goal || (draft.goal === 'Other' && !draft.otherGoal.trim()))) {
      setError('Choose a goal or write your own.');
      return;
    }
    if (stage === 3 && draft.addInterest && !draft.otherInterest.trim()) {
      setError('Enter your interest or tap Other again to remove it.');
      return;
    }
    if (stage < 4) {
      navigate(stage + 1);
      return;
    }
    const profile = toProfile(draft);
    if (!profile || !space) { setError('Go back and check your answers.'); return; }
    setBusy(true);
    setError('');
    try {
      const saved = await requestSpace({ op: 'finish', profile, scope: space.scope });
      cache.current = saved;
      setSpace(saved);
      if (window.location.hash === start) navigate(5);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save your profile. Try again.');
    } finally { setBusy(false); }
  }

  const title = stage === 0 ? 'Find your space' : stage === 4 ? 'You’re all set, ' + draft.name.trim() + '!' : headlines[stage - 1];

  return <div className="kp">
    <KidHeader />
    <main className={stage === 5 ? 'kp-main kp-dashboard' : 'kp-main'} id="main-content" ref={main} tabIndex={-1}>
      {loading ? <p className="kp-loading" role="status">Opening your space…</p> :
        stage === 5 && space ? <KidHome space={space} /> :
        <section className={'kp-form-area' + (stage === 0 ? ' kp-sign-in' : '')} aria-label={stage === 0 ? 'Kid sign-in' : 'Kid onboarding'}>
          {stage > 0 && <div className="kp-progress">
            <Button style="kp-back" onClick={back}><ChevronLeft size={24} aria-hidden="true" /><span className="sr-only">Back</span></Button>
            <div className="kp-track" role="progressbar" aria-label="Onboarding progress"
              aria-valuemin={0} aria-valuemax={4} aria-valuenow={stage} aria-valuetext={stage + ' of 4'}>
              <motion.span initial={false} animate={{ width: stage * 25 + '%' }} transition={{ duration: reduceMotion ? 0 : 0.24 }} />
            </div>
            <span className="kp-count">{stage} of 4</span>
          </div>}
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.form key={stage} className="kp-form" onSubmit={submit} aria-busy={busy}
              custom={direction} initial="enter" animate="center" exit="exit"
              variants={{
                enter: d => ({ opacity: 0, x: reduceMotion ? 0 : d * 12 }),
                center: { opacity: 1, x: 0 },
                exit: d => ({ opacity: 0, x: reduceMotion ? 0 : -d * 8 }),
              }} transition={{ duration: reduceMotion ? 0 : 0.14 }}>
              <div className="kp-title">
                <h1>{title}</h1>
                <p className="kp-subtitle">{stage === 0 ? 'Enter the email your parent used to set up your Grovo space.'
                  : stage === 4 ? 'Here’s how Grovo works.' : subtitles[stage - 1]}</p>
              </div>
              {stage === 0 && <label className="kp-field">Email address
                <input type="email" name="email" autoComplete="email" maxLength={254}
                  required value={email} onChange={e => { setEmail(e.target.value); setError(''); }} />
              </label>}
                {stage === 1 && <>
                  <label className="kp-field">First name<input autoComplete="given-name" maxLength={60} value={draft.name}
                    placeholder="Your first name" onChange={e => { update({ name: e.target.value }); }} /></label>
                  <fieldset className="kp-ages">
                    <legend>How old are you?</legend>
                    <div>{ages.map(option => <motion.button {...press} key={option} type="button"
                      aria-pressed={draft.age === option} onClick={() => { update({ age: option }); }}>{option}</motion.button>)}</div>
                  </fieldset>
                </>}
                {stage === 2 && <>
                  <div className="kp-goals" role="group" aria-label="Saving goal">
                    {goals.map(({ icon: Icon, second: Second, label }) => <motion.button {...press} key={label} type="button" aria-pressed={draft.goal === label}
                      onClick={() => { update({ goal: label }); }}>
                      <span className="kp-goal-icon" aria-hidden="true">
                        <Icon size={42} strokeWidth={1.7} />{Second && <Second size={35} strokeWidth={1.7} />}
                      </span><span>{label}</span>
                    </motion.button>)}
                  </div>
                  <motion.button {...press} type="button" className="kp-other" aria-pressed={draft.goal === 'Other'}
                    onClick={() => { update({ goal: 'Other' }); }}>Other</motion.button>
                  {draft.goal === 'Other' && <label className="kp-field kp-custom">Your saving goal
                    <input ref={goalInput} value={draft.otherGoal} maxLength={80} onChange={e => { update({ otherGoal: e.target.value }); }} />
                  </label>}
                </>}
                {stage === 3 && <>
                  <div className="kp-interests" role="group" aria-label="Interests">
                    {interests.map(([icon, label]) => <motion.button {...press} key={label} type="button"
                      aria-pressed={draft.selected.includes(label)} onClick={() => update({ selected: draft.selected.includes(label)
                        ? draft.selected.filter(item => item !== label) : [...draft.selected, label] })}>
                      <span aria-hidden="true">{icon}</span>{label}
                    </motion.button>)}
                  </div>
                  <motion.button {...press} type="button" className="kp-other" aria-pressed={draft.addInterest}
                    onClick={() => { update({ addInterest: !draft.addInterest }); }}>Other</motion.button>
                  {draft.addInterest && <label className="kp-field kp-custom">Your interest
                    <input ref={interestInput} value={draft.otherInterest} maxLength={70} onChange={e => { update({ otherInterest: e.target.value }); }} />
                  </label>}
                </>}

              {stage === 4 && <>
                <Image className="kp-ready-plant" src="/onboarding-plant.png" alt="" width={100} height={162} unoptimized />
                <ul className="kp-ready-list">
                  {intro.map(({ icon: Icon, title, detail }) => <li key={title}>
                    <span><Icon size={23} aria-hidden="true" /></span>
                    <div><strong>{title}</strong><p>{detail}</p></div>
                  </li>)}
                </ul>
              </>}
              <footer className="kp-form-actions">
                {error && <p role="alert">{error}</p>}
                <motion.button {...press} className="kp-next" type="submit" disabled={busy}>
                  {busy ? 'Please wait…' : stage === 0 ? 'Continue' : stage === 4 ? <>Let’s go <ArrowRight size={20} aria-hidden="true" /></> : 'Next'}
                </motion.button>
              </footer>
            </motion.form>
          </AnimatePresence>
        </section>}
    </main>
  </div>;
}
