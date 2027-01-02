import type {MarketAction} from './preview/market/family';
import type { KidProfile, KidSpace } from './profile';

type SpaceAction = {op:'closeReview';id:string;scope:string} | {op:'goal';goal:string;scope:string} | {op:'research';symbol:string;scope:string} | MarketAction | { op: 'open'; email: string } | { op: 'load' } | { op: 'finish'; profile: KidProfile; scope: string }
  | { op: 'lesson'; id: string; choice: number; scope: string };

export async function requestSpace(action: SpaceAction): Promise<KidSpace> {
  const response = await fetch('/kid/space', {
    method: 'POST',
    keepalive: action.op==='closeReview',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(action),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Could not open your space. Try again.');
  return result;
}
