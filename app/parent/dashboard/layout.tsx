import type { ReactNode } from 'react';
import { Activity, ArrowUpRight, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { Brand } from '@/components/brand';
import { ActionLink } from '@/components/motion';
import { profiles } from '@/lib/profiles';

export const metadata = { title: 'Parent dashboard' };

export default function ParentDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="parent-shell">
      <aside className="parent-sidebar">
        <Brand />
        <nav aria-label="Parent dashboard" className="parent-nav">
          <a href="#overview"><LayoutDashboard size={19} aria-hidden /> Overview</a>
          <a href="#limits"><ShieldCheck size={19} aria-hidden /> Limits</a>
          <a href="#activity"><Activity size={19} aria-hidden /> Activity</a>
        </nav>
        <div className="parent-sidebar-footer">
          <div className="profile-line"><span className="avatar avatar-parent" aria-hidden>J</span><span><strong>{profiles.parent.name}</strong><small>Parent view</small></span></div>
          <ActionLink href={profiles.kid.dashboard} className="text-link">Open Eren&apos;s view <ArrowUpRight size={16} aria-hidden /></ActionLink>
        </div>
      </aside>
      {children}
    </div>
  );
}
