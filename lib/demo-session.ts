import 'server-only';
import { signCookie } from './practice-access';
import { cookies } from 'next/headers';

export const demoCookie = 'parent_demo_space';

export function isSpaceId(value: string | undefined): value is string {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function readDemoSession() {
  const [value, signature] = cookies().get(demoCookie)?.value.split('.') ?? [];
  if (!value || signature !== signCookie('demo', value)) return null;
  return isSpaceId(value) ? value.toLowerCase() : null;
}

export function demoOwnerEmail(session: string) {
  return `james+${session}@example.test`;
}
