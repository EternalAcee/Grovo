import type {Ledger} from './preview/market/portfolio';
import { maximumChildAge, minimumChildAge } from '@/lib/child-age';
import type { Activity, Space } from '../parent/dashboard/space';

export const ages = Array.from(
  { length: maximumChildAge - minimumChildAge + 1 },
  (_, index) => minimumChildAge + index,
);

export type KidProfile = {
  name: string;
  age: number;
  goal: string;
  interests: string[];
};

export type KidSpace = {
  parent?: string;
  scope: string;
  profile: KidProfile | null;
  activity: Activity[];
  key: Pick<Space, 'active' | 'action' | 'month' | 'assets' | 'lessons' | 'allowance'>;
  balanceCents: number;
  revision?: number;
  market?: Ledger;
};

export function kidSpace(scope: string, profile: KidProfile | null, settings: Omit<Space,'cents'>, balanceCents: number, activity: Activity[]): KidSpace {
  const { active, action, month, assets, lessons, allowance } = settings;
  return { scope, parent:settings.parent, profile, key: { active, action, month, assets, lessons, allowance }, balanceCents, activity };
}

export function readOnboarding(value: unknown): KidProfile | null {
  if (!value || typeof value !== 'object') return null;
  const { name, age, goal, interests } = value as Partial<KidProfile>;
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 60) return null;
  if (typeof age !== 'number' || !ages.includes(age)) return null;
  if (typeof goal !== 'string' || !goal.trim() || goal.trim().length > 80) return null;
  if (!Array.isArray(interests) || interests.length > 7 ||
      !interests.every(item => typeof item === 'string' && item.trim().length > 0 && item.trim().length <= 70)) return null;
  return { name: name.trim(), age, goal: goal.trim(), interests: [...new Set(interests.map(item => item.trim()))] };
}
