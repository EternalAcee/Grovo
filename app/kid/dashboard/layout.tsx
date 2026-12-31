import { Suspense, type ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Brand } from '@/components/brand';
import { DashboardIdentity } from '@/components/dashboard-identity';
import { ActionLink } from '@/components/motion';
import { profiles } from '@/lib/profiles';

export const metadata = { title: 'Kid dashboard' };

export default function KidDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="kid-shell">
      <header className="kid-header">
        <div className="site-width kid-header-inner">
          <Brand />
          <nav aria-label="Kid dashboard">
            <a href="#practice">Practice</a><a href="#goal">My goal</a><a href="#activity">Activity</a>
          </nav>
          <Suspense><DashboardIdentity role="kid" /></Suspense>
        </div>
      </header>
      {children}
      <footer className="site-width kid-footer">
        <span>Practice money only.</span>
        <ActionLink href={profiles.parent.dashboard + '?demo=1'} className="text-link">Open James&apos;s view <ArrowUpRight size={16} aria-hidden /></ActionLink>
      </footer>
    </div>
  );
}
