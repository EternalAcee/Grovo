import 'server-only';
import { cookies } from 'next/headers';

export const demoCookie = 'parent_demo_space';

export function isSpaceId(value: string | undefined): value is string {
  return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function readDemoSession() {
  const value = cookies().get(demoCookie)?.value;
  return isSpaceId(value) ? value.toLowerCase() : null;
}

export function demoOwnerEmail(session: string) {
  return `james+${session}@example.test`;
}
