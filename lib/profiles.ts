export const profiles = {
  parent: { name: 'James', email: 'james@example.test', dashboard: '/parent/dashboard' },
  kid: { name: 'Eren', email: 'eren@example.test', dashboard: '/kid/dashboard' },
} as const;

export type Role = keyof typeof profiles;

export function isRole(value: string): value is Role {
  return value === 'parent' || value === 'kid';
}
