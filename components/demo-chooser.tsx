import { Compass, Sprout } from 'lucide-react';
import { parentDemoPath, profiles } from '@/lib/profiles';
import { ActionLink } from './motion';

export function DemoChooser() {
  return <div className="demo-chooser flex flex-wrap gap-x-4">
    <ActionLink className="button button-demo" href={parentDemoPath}>
      <Compass size={19} aria-hidden /> Try Demo
    </ActionLink>
    <ActionLink className="button button-demo" href={profiles.kid.dashboard + '?demo=1'}>
      <Sprout size={19} aria-hidden /> Try Kid Demo
    </ActionLink>
  </div>;
}
