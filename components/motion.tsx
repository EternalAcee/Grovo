'use client';

import Link from 'next/link';
import { motion, MotionConfig } from 'framer-motion';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

const easing = [0.2, 0.65, 0.35, 1] as const;
const entrance = {
  hidden: { opacity: 0.65, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease: easing } },
};
const MotionLink = motion.create(Link);

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function MotionGroup({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div className={className} initial="hidden" animate="visible"
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }}>
      {children}
    </motion.div>
  );
}

export function MotionItem({ children, className }: { children: ReactNode; className?: string }) {
  return <motion.div className={className} variants={entrance}>{children}</motion.div>;
}

export function ActionLink({ children, href, className }: {
  children: ReactNode; href: string; className: string;
}) {
  return (
    <MotionLink href={href} className={className} whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.17 }}>
      {children}
    </MotionLink>
  );
}

type ActionButtonProps = Pick<ButtonHTMLAttributes<HTMLButtonElement>,
  'type' | 'onClick' | 'className' | 'disabled' | 'aria-controls' | 'aria-expanded'> & { children: ReactNode };

export function ActionButton({ children, type = 'button', ...props }: ActionButtonProps) {
  return <motion.button {...props} type={type} whileHover={props.disabled ? undefined : { y: -2 }}
    whileTap={props.disabled ? undefined : { scale: 0.98 }}
    transition={{ duration: 0.17 }}>{children}</motion.button>;
}
