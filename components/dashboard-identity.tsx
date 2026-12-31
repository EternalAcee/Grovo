'use client';

import { useSearchParams } from 'next/navigation';
import { profiles, type Role } from '@/lib/profiles';

export function DashboardIdentity({ role }: { role: Role }) {
  const personal = useSearchParams().get('personal') === '1';
  const name = personal ? (role === 'parent' ? 'Parent' : 'Kid') : profiles[role].name;

  if (role === 'kid') return <span className="avatar avatar-kid" aria-label={name}>{name[0]}</span>;

  return (
    <div className="profile-line">
      <span className="avatar avatar-parent" aria-hidden>{name[0]}</span>
      <span><strong>{name}</strong><small>{personal ? 'Your space' : 'Parent view'}</small></span>
    </div>
  );
}
