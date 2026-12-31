import { Compass } from 'lucide-react';
import { parentDemoPath } from '@/lib/profiles';
import { ActionLink } from './motion';

export function DemoChooser() {
  return <div className="demo-chooser">
    <ActionLink className="button button-demo" href={parentDemoPath}>
      <Compass size={19} aria-hidden /> Try Demo
    </ActionLink>
  </div>;
}
