'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDownRight, ArrowLeft, ArrowRight, Award, BookOpen, Building2, CalendarDays, Check, ChevronRight, CircleCheck, ClipboardList, Coins, Compass, Flag, Flame, Gift, GraduationCap, House, Landmark, Layers, ListChecks, Newspaper, PiggyBank, Receipt, Scale, Search, ShieldCheck, ShoppingBasket, Sparkles, Target, Timer, TrendingUp, Umbrella, UserRound, Wallet, X } from 'lucide-react';
import { Brand } from '@/components/brand';
import {demoProfile,milestones,recentActivity,withResearch} from './progress';
import type {Ledger as MarketLedger} from './preview/market/portfolio';
import { lessons, tracks, type Lesson, type Track } from './lessons';

import { activitySummary, demoKey, demoSnapshot, saveDemo } from '../parent/dashboard/activity';
import type { Activity } from '../parent/dashboard/space';
import { kidSpace, type KidSpace } from './profile';
import { requestSpace } from './request-space';
import './learning.css';

type Mode = 'Practice' | 'Money';
type Run = { lessonId: string; step: 0 | 1 | 2 | 3; choice: number | null; checked: boolean };
type Attempt = { id: string; at: string };
type LedgerEntry = {
  title: string;
  detail: string;
  cash: number;
  invested: number;
  date: string;
};
type Ledger = { entries: LedgerEntry[]; marketValue?: number };

const lessonIcons: Record<string, typeof BookOpen> = {
  needs: ShoppingBasket, saving: PiggyBank, budget: ClipboardList, goals: Target, allowance: Coins,
  compare: Search, tradeoffs: Scale, wait: Timer, emergency: Umbrella, give: Gift,
  company: Building2, stock: Landmark, prices: TrendingUp, risk: Scale, diversify: Layers,
  funds: Wallet, timeline: CalendarDays, research: Newspaper, fees: Receipt, plan: ListChecks,
};
const tabs = [
  { label: 'Home', icon: House }, { label: 'Learn', icon: BookOpen }, { label: 'Explore', icon: Compass },
  { label: 'Portfolio', icon: Wallet }, { label: 'Profile', icon: UserRound },
] as const;
const money = (cents: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);

function demoSpace(lesson?: Lesson) {
  const snapshot = demoSnapshot();
  if (lesson) {
    const at = new Date().toISOString();
    if (!snapshot.activity.some(event => event.kind === 'lesson' && event.lessonId === lesson.id && event.at.slice(0,10) === at.slice(0,10))) {
      snapshot.activity.push({ kind: 'lesson', lessonId: lesson.id, topic: lesson.title, at });
      saveDemo(snapshot);
    }
  }
  const settings = snapshot.space!;
  return kidSpace('demo', demoProfile(snapshot), settings, settings.cents, snapshot.activity);
}

function demoLedger(mode: Mode): Ledger {
  const now = new Date();
  const current = now.toISOString();
  const previous = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();
  if (mode === 'Practice') return {
    entries: [
      { title: 'Practice money added', detail: 'Starting practice money', cash: 10000, invested: 0, date: previous },
      { title: 'Bought an index fund', detail: 'Practice investment', cash: -1400, invested: 1400, date: previous },
      { title: 'Bought a fractional share', detail: 'Practice investment', cash: -1000, invested: 1000, date: current },
    ],
  };
  return {
    entries: [
      { title: 'Demo money added', detail: 'Parent added demo money', cash: 10000, invested: 0, date: previous },
      { title: 'Bought an index fund', detail: 'Demo investment', cash: -2400, invested: 2400, date: previous },
      { title: 'Bought a fractional share', detail: 'Demo investment', cash: -1600, invested: 1600, date: previous },
      { title: 'One-time permission used', detail: 'Your parent approved this investment', cash: -1800, invested: 1800, date: current },
    ],
    marketValue: 8600,
  };
}

function attempts(activity: Activity[]): Attempt[] {
  return activity.flatMap(event => event.kind === 'lesson' && event.lessonId
    ? [{ id: event.lessonId, at: event.at }] : []);
}

function Button({ children, onClick, kind = 'primary', disabled = false }: {
  children: ReactNode; onClick: () => void; kind?: 'primary' | 'quiet'; disabled?: boolean;
}) {
  return <motion.button type="button" className={'gl-button gl-' + kind}
    disabled={disabled} whileTap={{ scale: 0.98 }} onClick={onClick}>{children}</motion.button>;
}

function Segments<T extends string>({ label, options, value, onChange }: {
  label: string; options: readonly T[]; value: T; onChange: (choice: T) => void;
}) {
  return <div className="gl-segments" role="group" aria-label={label}>
    {options.map(option => <motion.button key={option} type="button" aria-pressed={option === value}
      whileTap={{ scale: 0.97 }} onClick={() => onChange(option)}>{option}</motion.button>)}
  </div>;
}

function Progress({ label, value, total }: { label: string; value: number; total: number }) {
  return <div className="gl-progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={value}>
    <motion.span initial={false} animate={{ width: value / total * 100 + '%' }}
      transition={{ duration: 0.25, ease: 'easeOut' }} />
  </div>;
}

type PreviewFunds = Ledger & { book: MarketLedger; cash: number };

function MoneyCard({ space, mode, setMode, previewFunds }: { previewFunds?: PreviewFunds; space?: KidSpace; mode: Mode; setMode: (mode: Mode) => void }) {
  const demo = space?.scope === 'demo';
  const preview = mode === 'Money' ? previewFunds : undefined;
  const data: Ledger = preview ?? (demo ? demoLedger(mode) : { entries: [] });
  const key = space?.key;
  const paused = mode === 'Money' && key && !key.active;
  const practice = space?.activity.filter(event => event.kind === 'portfolio').at(-1);
  const available = mode === 'Money' ? preview?.cash ?? space?.balanceCents ?? 0 :
    demo ? data.entries.reduce((sum, entry) => sum + entry.cash, 0) : practice?.valueCents ?? 0;
  const invested = data.entries.reduce((sum, entry) => sum + entry.invested, 0);
  const now = new Date();
  const spentThisMonth = data.entries.reduce((sum, entry) => {
    const date = new Date(entry.date);
    return (demo ? date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() : date.getUTCFullYear() === now.getUTCFullYear() && date.getUTCMonth() === now.getUTCMonth())
      ? sum + entry.invested : sum;
  }, 0);
  const balance = mode === 'Practice' && practice
    ? practice.valueCents
    : available + (data.marketValue ?? invested);
  const feed=previewFunds&&mode==='Money'?recentActivity(space?.activity??[],previewFunds.book):null;
  const activity = [...data.entries].reverse();
  const recent = demo ? [] : (space?.activity ?? []).filter(event => event.kind !== 'portfolio')
    .sort((a,b) => Date.parse(b.at) - Date.parse(a.at)).slice(0,4);

  return <div className="gl-finance">
    <Segments label="Money mode" options={['Practice', 'Money']} value={mode} onChange={setMode} />
    <motion.article className="gl-balance" data-mode={mode} key={mode} aria-label={mode + ' portfolio'}
      initial={{ opacity: 0.92 }} animate={{ opacity: 1 }} transition={{ duration: 0.18 }}>
      <div className="gl-balance-top"><h2>Portfolio</h2><small>Demo money</small></div>
      <p className="gl-total"><span className="sr-only">Total balance </span>{preview && preview.marketValue === undefined ? '—' : money(balance)}</p>
      <p className="gl-breakdown">{money(paused ? 0 : available)} available to invest <span aria-hidden="true">·</span> {money(invested)} invested</p>
      {mode === 'Money' && <div className="gl-key">
        <ShieldCheck size={17} aria-hidden="true" />
        {paused ? <span>Money Mode is off. Your parent can turn it on.</span>
          : key ? <span>Up to {money(key.action * 100)} per action · {money(Math.max(0, key.month * 100 - spentThisMonth))} left this month
            <br />{key.assets.length ? 'Companies allowed: ' + key.assets.join(', ') : 'No companies allowed yet'} · {key.allowance ? money(key.allowance * 100) + ' monthly allowance' : 'Allowance off'}</span>
          : <span>Family limits haven’t been set.</span>}
      </div>}
    </motion.article>
    <section className="gl-activity">
      <h2>Recent activity</h2>
      {feed?.length?<ul className="gl-card gl-activity-list">{feed.map((item,i)=>
        <li key={item.at+':'+i} className="gl-activity-row">
          <span className="gl-tile">{item.amount?<Wallet size={17}/>:item.detail==='Lesson completed'?<BookOpen size={18}/>:<Search size={18}/>}</span>
          <div><strong>{item.title}</strong><p>{item.detail}</p></div>
          <b className="gl-activity-amount">{item.amount}</b>
        </li>)}</ul>:activity.length || recent.length ? <ul className="gl-card gl-activity-list">{activity.map((item, index) =>
        <li className="gl-activity-row" key={item.date + ':' + index}>
          <span className={'gl-tile' + (item.cash > 0 ? ' gl-tile-warm' : '')}>
            {item.cash > 0 ? <Wallet size={17} aria-hidden="true" /> : <ArrowDownRight size={18} aria-hidden="true" />}
          </span>
          <div><strong>{item.title}</strong><p>{item.detail}</p></div>
          <span className="gl-activity-amount">{item.cash < 0 ? '−' : '+'}{money(Math.abs(item.cash))}</span>
        </li>)}
        {recent.map((event,index) => <li className="gl-activity-row" key={event.at + index}>
          <span className="gl-tile">{event.kind === 'lesson' ? <BookOpen size={18} /> : <Search size={18} />}</span>
          <div><strong>{event.kind === 'lesson' ? event.topic : event.company}</strong>
            <p>{event.kind === 'lesson' ? 'Lesson completed' : 'Company researched'}</p></div>
        </li>)}
      </ul> : <p className="gl-card gl-empty">No activity yet</p>}
    </section>
  </div>;
}

function Wins({earned,open}:{earned:ReturnType<typeof milestones>['badges'];open?:()=>void}) {
  return <section className="gl-card gl-wins-card">
    <button type="button" className="gl-wins-link" onClick={open}>
      <span>Your Wins</span><ChevronRight size={20} aria-hidden="true" />
    </button>
    {earned.length > 0 && <ul className="gl-wins">
      {earned.slice(0,4).map(({ icon: Icon, title, style }) => <li key={title} className={'gl-badge gl-badge-' + style} title={title}>
        <Icon size={26} strokeWidth={2.4} aria-hidden="true" /><span className="sr-only">{title}</span>
      </li>)}
    </ul>}
    <p>{earned.length ? earned.length + (earned.length === 1 ? ' badge earned' : ' badges earned') + ' for learning.' : 'Finish a lesson to earn your first badge.'}</p>
  </section>;
}

function Home({ space, name, results, mode, setMode, start, previewFunds,openWins }: {
  openWins?:()=>void;
  previewFunds?: PreviewFunds;
  space?: KidSpace; name: string; results: Attempt[]; mode: Mode; setMode: (next: Mode) => void; start: (lesson: Lesson) => void;
}) {
  const completed = new Set(results.map(attempt => attempt.id));
  const day = new Date().toISOString().slice(0,10);
  const earlier = new Set(results.filter(result => result.at.slice(0,10) < day).map(result => result.id));
  const suggested = lessons.find(lesson => !completed.has(lesson.id));
  const current = lessons.find(lesson => !earlier.has(lesson.id)) ?? lessons[0];
  const today = results.some(result => result.id === current.id && result.at.slice(0,10) === day);
  const streak = activitySummary(space?.activity ?? results.map(result => ({kind:'lesson',topic:result.id,at:result.at}))).streak;
  const book=previewFunds?.book??{lots:[],requests:[]};
  const wins=milestones(withResearch(space?.activity??[],book),book).badges.filter(b=>b.earned);

  return <div className="gl-home">
    <div className="gl-greeting">
      <h1>Hey {name} <span className="gl-wave" aria-hidden="true">👋</span></h1>
      <div className="gl-details">
        <span className="gl-streak"><Flame size={17} aria-hidden="true" /> {streak}-day streak</span>
        {space?.profile?.goal && <p><Flag size={15} aria-hidden="true" /> Saving goal <strong>{space.profile.goal}</strong></p>}
      </div>
    </div>
    <div className="gl-home-grid">
      <MoneyCard previewFunds={previewFunds} space={space} mode={mode} setMode={setMode} />
      <div className="gl-learning-home">
        <article className="gl-today">
          <span className="gl-target" aria-hidden="true">🎯</span>
          <div className="gl-today-body">
            <h2>Today’s lesson</h2>
            <p>{current.title}</p>
            <div className="gl-today-actions">
              {today ? <><span className="gl-status">Completed</span><Button onClick={() => start(current)} kind="quiet">Take again</Button></>
                : <Button onClick={() => start(current)} kind="quiet">Begin today’s lesson</Button>}
            </div>
          </div>
        </article>
        <Wins open={openWins} earned={wins} />
        <section className="gl-continue">
          <h2>Continue Learning</h2>
          {suggested ? <motion.button className="gl-card gl-next-row" type="button" onClick={() => start(suggested)} whileTap={{ scale: 0.986 }}>
            <span className="gl-tile"><Sparkles size={20} aria-hidden="true" /></span>
            <span><strong>{suggested.title}</strong><small>{suggested.track} · 3 steps</small></span><ChevronRight size={20} aria-hidden="true" />
          </motion.button> : <p className="gl-card gl-empty">You’ve completed every lesson.</p>}
        </section>
      </div>
    </div>
  </div>;
}

function Learn({ track, setTrack, results, start, weeklyGoal }: {
  weeklyGoal?: number;
  track: Track; setTrack: (track: Track) => void; results: Attempt[]; start: (lesson: Lesson) => void;
}) {
  const completed = new Set(results.map(attempt => attempt.id));
  const visible = lessons.filter(lesson => lesson.track === track);
  const count = visible.filter(lesson => completed.has(lesson.id)).length;
  return <>
    <div className="gl-learn-title"><h1>Learn</h1><p>Does not change your Key</p></div>
    <Segments label="Lesson category" options={tracks} value={track} onChange={setTrack} />
    <section className="gl-card gl-summary">
      <span className="gl-tile"><GraduationCap size={25} aria-hidden="true" /></span>
      <div><h2>Your learning progress</h2><p>{completed.size} of {lessons.length} modules completed</p>{weeklyGoal && <p>Goal: {weeklyGoal} lessons per week</p>}</div>
      <div className="gl-category-progress"><strong>{count}/{visible.length} {track} modules</strong>
        <Progress label={track + ' modules completed'} value={count} total={visible.length} /></div>
    </section>
    <div className="gl-section-head gl-modules-title"><h2>{track} lessons</h2></div>
    <div className="gl-modules">
      {visible.map(lesson => {
        const Icon = lessonIcons[lesson.id] ?? BookOpen;
        const done = completed.has(lesson.id);
        return <motion.button key={lesson.id} type="button" className="gl-card gl-module"
          whileHover={{ y: -2 }} whileTap={{ scale: 0.985 }} onClick={() => start(lesson)}>
          <span className={'gl-lesson-icon gl-icon-' + lesson.color}><Icon size={23} aria-hidden="true" /></span>
          <strong>{lesson.title}</strong>
          {done ? <span title="Completed" className="gl-module-done"><CircleCheck size={19} aria-hidden="true" /><span className="sr-only">Completed</span></span>
            : <ChevronRight size={19} aria-hidden="true" />}
        </motion.button>;
      })}
    </div>
  </>;
}

function LessonScreen({ lesson, run, setRun, finish, retry, exit, next, saving, error }: {
  saving: boolean; error: string;
  lesson: Lesson; run: Run; setRun: (run: Run) => void; finish: () => void; retry: () => void; exit: () => void; next: () => void;
}) {
  const { step, choice, checked } = run;
  const [question, choices, answer, explanation] = lesson.quiz;
  const correct = choice === answer;
  const chapter = step === 0 || step === 1 ? lesson.teaching[step] : null;
  const picture = chapter ?? lesson.teaching[0];

  function back() {
    if (step === 0 || step === 3) exit();
    else setRun({ ...run, step: step === 1 ? 0 : 1, choice: null, checked: false });
  }

  return <section className="gl-lesson">
    <div className="gl-lesson-top">
      <button type="button" className="gl-back" onClick={back} disabled={saving} aria-label="Back"><ArrowLeft size={21} /></button>
      <Progress label="Lesson progress" value={Math.min(3, step + 1)} total={3} />
      <span>{Math.min(3, step + 1)} of 3</span>
    </div>
    <AnimatePresence mode="wait" initial={false}>
      <motion.article className={'gl-chapter gl-chapter-' + step} key={step}
        initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: 0.16 }}>
        <p className="gl-lesson-context">{lesson.track} <span>·</span> {lesson.title}</p>
        {step !== 3 && <div className={'gl-illustration gl-' + lesson.color} role="img" aria-label={picture[0]}>
          {picture[1].split(' ').map((item, index) => <span key={index} aria-hidden="true">{item}</span>)}
        </div>}
        {chapter ? <>
          <h1>{chapter[0]}</h1><p className="gl-teaching-text">{chapter[2]}</p>
          <Button onClick={() => setRun({ ...run, step: step === 0 ? 1 : 2 })}>Continue <ArrowRight size={18} aria-hidden="true" /></Button>
        </> : step === 2 ? <>
          <h1>Quiz</h1>
          <div className="gl-card gl-quiz">
            <p className="gl-question">{question}</p>
            <div className="gl-answers" role="group" aria-label="Answer options">
              {choices.map((option, index) => {
                const selected = index === choice;
                const result = checked && selected ? (correct ? 'correct' : 'wrong') : undefined;
                return <motion.button key={option} type="button" whileTap={checked ? undefined : { scale: 0.985 }}
                  aria-pressed={selected} aria-disabled={checked} data-result={result}
                  onClick={() => { if (!checked) setRun({ ...run, choice: index }); }}>
                  <span className="gl-answer-marker" aria-hidden="true" />
                  <span>{option}</span>
                  {result === 'correct' && <span className="gl-answer-icon"><Check size={18} aria-hidden="true" /><span className="sr-only">Correct</span></span>}
                  {result === 'wrong' && <span className="gl-answer-icon"><X size={18} aria-hidden="true" /><span className="sr-only">Incorrect</span></span>}
                </motion.button>;
              })}
            </div>
            {checked && <p role="status" className={'gl-feedback ' + (correct ? 'gl-feedback-good' : 'gl-feedback-wrong')}>
              {correct ? explanation : 'Read the lesson again, then give the quiz another try.'}
            </p>}
          </div>
          {error && <p role="alert" className="gl-save-error">{error}</p>}
          {!checked ? <Button onClick={() => setRun({ ...run, checked: true })} disabled={choice === null}>
            Check answer <ArrowRight size={18} aria-hidden="true" />
          </Button> : correct ? <Button onClick={finish} disabled={saving}>{saving ? "Saving…" : "Continue"} <ArrowRight size={18} aria-hidden="true" /></Button> :
            <div className="gl-retry"><Button kind="quiet" onClick={retry}>Take again</Button></div>}
        </> : <>
          <div className="gl-finish-mark"><Award size={42} aria-hidden="true" /></div>
          <h1>Lesson complete</h1>
          <div className="gl-finish-actions"><Button kind="quiet" onClick={exit}>Back to Learn</Button>
            <Button onClick={next}>Continue <ArrowRight size={18} aria-hidden="true" /></Button></div>
        </>}
      </motion.article>
    </AnimatePresence>
  </section>;
}

export function LearningDashboard({ initial, demo = false, previewName = '', previewTab, previewGo, previewFunds, onUpdate }: {
  onUpdate?: (next:KidSpace)=>void;
  previewFunds?: PreviewFunds;
  initial?: KidSpace; demo?: boolean; previewName?: string;
  previewTab?: 'Home' | 'Learn'; previewGo?: (page: string) => void;
}) {
  const [space, setSpace] = useState(initial);
  useEffect(()=>{ if(initial)setSpace(initial); },[initial]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const name = space?.profile?.name ?? previewName;
  const [view, setView] = useState<'Home' | 'Learn'>(previewTab ?? 'Home');
  useEffect(() => { if (previewTab) { setView(previewTab); setRun(null); } }, [previewTab]);
  const [mode, setMode] = useState<Mode>('Money');
  const [track, setTrack] = useState<Track>('Money');
  const [previewResults, setPreviewResults] = useState<Attempt[]>([]);
  const results = space ? attempts(space.activity) : previewResults;
  const [run, setRun] = useState<Run | null>(null);
  const lesson = run ? lessons.find(item => item.id === run.lessonId) : undefined;

  useEffect(() => {
    if (demo) {
      const sync = (event?: StorageEvent) => {
        if (!event || event.key === demoKey) setSpace(demoSpace());
      };
      sync();
      window.addEventListener('storage', sync);
      return () => window.removeEventListener('storage', sync);
    }
    if (!initial || run || previewGo) return;
    let ignore = false;
    let pending = false;
    async function refresh() {
      if (document.hidden || pending) return;
      pending = true;
      try {
        const update = await requestSpace({ op: 'load' });
        if (!ignore && update.scope === initial?.scope) setSpace(update);
      } catch { /* Keep the last confirmed snapshot while offline. */ }
      finally { pending = false; }
    }
    void refresh();
    window.addEventListener('focus', refresh);
    const timer = window.setInterval(refresh, 30000);
    return () => {
      ignore = true;
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [demo, initial, !!run, view]);

  function scrollTop() {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function navigate(next: 'Home' | 'Learn') {
    previewGo?.(next.toLowerCase());
    setView(next);
    setRun(null);
    scrollTop();
  }

  function start(next: Lesson) {
    setError('');
    setTrack(next.track);
    setView('Learn');
    setRun({ lessonId: next.id, step: 0, choice: null, checked: false });
    scrollTop();
  }

  function changeStep(next: Run) {
    setError('');
    if (next.step !== run?.step) scrollTop();
    setRun(next);
  }

  async function finish() {
    if (saving || !lesson || !run || run.step !== 2 || !run.checked || run.choice !== lesson.quiz[2]) return;
    setSaving(true);
    setError('');
    try {
      if (initial) {
        const saved = await requestSpace({ op: 'lesson', scope: initial.scope, id: lesson.id, choice: run.choice });
        setSpace(saved);
        onUpdate?.(saved);
      } else if (demo) {
        setSpace(demoSpace(lesson));
      } else {
        setPreviewResults([...results, { id: lesson.id, at: new Date().toISOString() }]);
      }
      changeStep({ ...run, step: 3 });
    } catch {
      setError('Could not save this lesson. Please try again.');
    } finally { setSaving(false); }
  }

  function nextLesson() {
    const upcoming = lessons.find(item => item.track === track && !results.some(result => result.id === item.id));
    if (upcoming) start(upcoming);
    else navigate('Learn');
  }

  if (demo && !space) return <main id="main-content" role="status">Opening your space…</main>;
  return <div className={'gl' + (run ? ' gl-reading' : '')}>
    <header className="gl-header"><div className="gl-frame"><Brand /></div></header>
    {!run && <nav className="gl-nav" aria-label="Kid dashboard"><div className="gl-nav-inner">
      {tabs.map(({ label, icon: Icon }) => {
        const enabled = label === 'Home' || label === 'Learn' || !!previewGo;
        return <motion.button type="button" key={label} disabled={!enabled} aria-current={label === view ? 'page' : undefined}
          onClick={() => { if (label === 'Home' || label === 'Learn') navigate(label); else if (enabled) previewGo?.(label.toLowerCase()); }} whileTap={enabled ? { scale: 0.96 } : undefined}>
          <Icon size={21} aria-hidden="true" /><span>{label}</span>
        </motion.button>;
      })}
    </div></nav>}
    <main className="gl-frame gl-main" id="main-content">
      {run && lesson ? <LessonScreen key={run.lessonId} lesson={lesson} run={run} setRun={changeStep}
        saving={saving} error={error} finish={finish} retry={() => start(lesson)} exit={() => navigate('Learn')} next={nextLesson} /> :
        <motion.div key={view} initial={{ opacity: 0.96, y: 5 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
          {view === 'Home' ? <Home openWins={()=>previewGo?.('profile/wins')} previewFunds={previewFunds} space={space} name={name} results={results} mode={mode} setMode={setMode} start={start} />
            : <Learn weeklyGoal={space?.key.lessons} track={track} setTrack={setTrack} results={results} start={start} />}
        </motion.div>}
    </main>
  </div>;
}
