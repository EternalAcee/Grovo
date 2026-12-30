import { ArrowDownRight, ArrowRight, ArrowUpRight, CheckCircle2, LockKeyhole, ShieldCheck, Wallet } from 'lucide-react';
import { Brand } from '@/components/brand';
import { DemoChooser } from '@/components/demo-chooser';
import { ActionLink, MotionGroup, MotionItem } from '@/components/motion';

export default function LandingPage() {
  return (
    <div className="landing">
      <header className="site-header"><div className="site-width"><Brand /></div></header>
      <main id="main-content" className="site-width">
        <section className="landing-hero" aria-labelledby="landing-title">
          <MotionGroup className="hero-grid">
            <MotionItem className="hero-copy" >
              <div data-enter>
                <p className="eyebrow"><span /> Money lessons for kids</p>
                <h1 id="landing-title">Practice investing <span>as a family.</span></h1>
                <p className="hero-description">
                  Kids try investing with practice money. Parents see what they learn and set spending limits.
                </p>
                <div className="role-actions">
                  <ActionLink href="/parent" className="button button-primary">I&apos;m a Parent <ArrowRight size={18} aria-hidden /></ActionLink>
                  <ActionLink href="/kid" className="button button-outline">I&apos;m a Kid <ArrowRight size={18} aria-hidden /></ActionLink>
                </div>
                <DemoChooser />
              </div>
            </MotionItem>
            <MotionItem className="hero-visual">
              <div className="hero-stage" data-visual data-moment>
                <div className="stage-orbit stage-orbit-one" aria-hidden />
                <div className="stage-orbit stage-orbit-two" aria-hidden />
                <span className="stage-icon stage-icon-upper" aria-hidden><ArrowUpRight size={27} /></span>
                <span className="stage-icon stage-icon-lower" aria-hidden><ArrowDownRight size={20} /></span>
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
            </MotionItem>
          </MotionGroup>
        </section>
      </main>
      <footer className="site-width landing-footer">Practice money only.</footer>
    </div>
  );
}
