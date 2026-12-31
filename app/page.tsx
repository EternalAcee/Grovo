import Image from 'next/image';
import { ArrowRight, CheckCircle2, Flag, KeyRound, LockKeyhole, ShieldCheck, Sprout, Wallet } from 'lucide-react';
import { Brand } from '@/components/brand';
import { DemoChooser } from '@/components/demo-chooser';
import { ActionLink, MotionGroup, MotionItem } from '@/components/motion';
import { brand } from '@/lib/brand';

const benefits = [
  { icon: KeyRound, title: 'Practice safely', text: 'Learn about stocks with practice capital' },
  { icon: ShieldCheck, title: 'Parent boundaries', text: 'Set clear limits for every decision' },
  { icon: CheckCircle2, title: 'Independent choices', text: 'Invest freely inside the rules' },
  { icon: Sprout, title: 'Build confidence', text: 'Learn through real stock decisions' },
];

export default function LandingPage() {
  return (
    <div className="landing">
      <header className="site-header"><div className="site-width"><Brand /></div></header>
      <main id="main-content" className="site-width">
        <section className="landing-hero" aria-labelledby="landing-title">
          <MotionGroup className="hero-grid">
            <MotionItem className="hero-copy">
              <div data-enter>
                <h1 id="landing-title">Practice investing <span>as a family.</span></h1>
                <p className="hero-description">
                  {brand.name} is an early staged financial education app for children and teens to teach them about stocks through real market experiences. Parents set the boundaries. Children choose what to invest in and ask for approval at the edge.
                </p>
                <div className="role-actions">
                  <ActionLink href="/parent" className="button button-primary">I&apos;m a Parent <ArrowRight size={18} aria-hidden /></ActionLink>
                  <ActionLink href="/kid" className="button button-outline">I&apos;m a Kid <ArrowRight size={18} aria-hidden /></ActionLink>
                </div>
                <DemoChooser />
              </div>
            </MotionItem>
            <MotionItem className="hero-visual">
              <div className="landing-illustration" data-visual data-moment>
                <Image src="/family-practice-illustration.png" alt="A cartoon child and parent sorting practice tokens into a savings jar"
                  width={1448} height={1086} sizes="(max-width: 767px) calc(100vw - 36px), (max-width: 1280px) 46vw, 595px" priority />
              </div>
            </MotionItem>
          </MotionGroup>
        </section>
        <section id="practice-choices" aria-label="Choose how to start">
          <MotionGroup className="choice-grid">
            <MotionItem className="choice-card">
              <p className="eyebrow"><ShieldCheck size={20} aria-hidden /> For parents</p>
              <h2>Invest with parent supervision.</h2>
              <p>Set up your child’s space, choose which stocks they can explore, and set a budget. You decide when they need your approval.</p>
              <ActionLink href="/parent" className="button button-primary">Create a space <ArrowRight size={18} aria-hidden /></ActionLink>
            </MotionItem>
            <MotionItem className="choice-card">
              <p className="eyebrow"><Sprout size={20} aria-hidden /> For kids</p>
              <h2>Learn before real money.</h2>
              <p>Sign in with the email your parent used to set up your space. See your full portfolio and try investing with practice money.</p>
              <ActionLink href="/kid" className="button button-accent">Start practice mode <ArrowRight size={18} aria-hidden /></ActionLink>
            </MotionItem>
          </MotionGroup>
        </section>
        <section className="landing-practice" aria-labelledby="practice-title">
          <div className="practice-grid">
            <div className="practice-copy">
              <h2 id="practice-title">How practice works</h2>
              <div className="practice-role">
                <span className="icon-tile icon-warm"><Flag size={21} aria-hidden /></span>
                <div>
                  <h3>Kids practice money choices</h3>
                  <p>Keep track of practice money, save toward a goal, and see when a purchase needs a parent’s approval.</p>
                </div>
              </div>
              <div className="practice-role">
                <span className="icon-tile"><ShieldCheck size={21} aria-hidden /></span>
                <div>
                  <h3>Parents set the Key</h3>
                  <p>Create a child’s space and set which investments are available, how much can go into one trade, and the total budget.</p>
                </div>
              </div>
            </div>
            <div className="hero-stage" data-visual>
                <div className="stage-orbit stage-orbit-one" aria-hidden />
                <div className="stage-orbit stage-orbit-two" aria-hidden />
                <div className="app-frame practice-preview" aria-label="Preview of Eren's practice space">
                  <div className="preview-header">
                    <span className="icon-tile"><Wallet size={20} aria-hidden /></span>
                    <span><strong>Eren&apos;s practice space</strong><small>Demo portfolio</small></span>
                    <span className="preview-initial" aria-hidden>E</span>
                  </div>
                  <div className="preview-balance">
                    <span>Available to practice</span>
                    <strong>$42.00</strong>
                    <div className="preview-bars" aria-hidden>
                      {[24, 37, 32, 52, 46, 64, 57, 77, 68, 96, 85, 100].map((height, index) => (
                        <span key={index} style={{ height: `${height}%` }} />
                      ))}
                    </div>
                  </div>
                  <div className="preview-event">
                    <CheckCircle2 size={19} aria-hidden /><span>TrailWorks practice purchase</span><strong>$8.00</strong>
                  </div>
                  <div className="preview-event">
                    <LockKeyhole size={19} aria-hidden /><span>SunnyGrid · Needs approval</span><strong>$15.00</strong>
                  </div>
                </div>
                <div className="preview-limit"><ShieldCheck size={21} aria-hidden /><span><strong>$10 per purchase</strong><small>Parent limit</small></span></div>
            </div>
          </div>
        </section>
        <section className="benefits" aria-labelledby="benefits-title">
          <h2 id="benefits-title">A clear path to confident investing</h2>
          <MotionGroup className="benefit-grid">
            {benefits.map(({ icon: Icon, title, text }) => (
              <MotionItem key={title} className="panel">
                <span className="icon-tile"><Icon size={22} aria-hidden /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </MotionItem>
            ))}
          </MotionGroup>
        </section>
      </main>
      <footer className="site-width landing-footer">Practice money only.</footer>
    </div>
  );
}
