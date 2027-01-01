'use client';

import { ArrowRight, ChevronDown, Compass, UserRound, UsersRound } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { profiles } from '@/lib/profiles';
import { ActionButton, ActionLink } from './motion';

export function DemoChooser() {
  const [open, setOpen] = useState(false);
  const options = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) options.current?.querySelector('a')?.focus({ preventScroll: true });
  }, [open]);

  return (
    <div className="demo-chooser">
      <ActionButton className="button button-demo" aria-controls="demo-views"
        aria-expanded={open} onClick={() => setOpen(!open)}>
        <Compass size={19} aria-hidden /> Try Demo <ChevronDown size={16} aria-hidden className={open ? 'rotated' : ''} />
      </ActionButton>
      <div id="demo-views" ref={options}>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div className="demo-options" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2 }}>
              <ActionLink href={profiles.parent.dashboard + '?demo=1'} className="demo-option">
                <span className="icon-tile"><UsersRound size={18} aria-hidden /></span>
                <span><strong>Parent demo</strong><small>{profiles.parent.name}</small></span>
                <ArrowRight size={17} aria-hidden />
              </ActionLink>
              <ActionLink href={profiles.kid.dashboard + '?demo=1'} className="demo-option">
                <span className="icon-tile icon-warm"><UserRound size={18} aria-hidden /></span>
                <span><strong>Kid demo</strong><small>{profiles.kid.name}</small></span>
                <ArrowRight size={17} aria-hidden />
              </ActionLink>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
