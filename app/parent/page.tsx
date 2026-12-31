import { Brand } from '@/components/brand';
import { ParentSteps } from '@/components/parent-steps';

export const metadata = { title: 'Parent access' };

export default function ParentAccess() {
  return (
    <>
      <header className="site-header"><div className="site-width"><Brand /></div></header>
      <main id="main-content" className="access-page site-width">
        <ParentSteps />
      </main>
    </>
  );
}
