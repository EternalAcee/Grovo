import { readKidProfile } from '@/lib/practice-access';
import type { Metadata } from 'next';
import { KidFlow } from './kid-flow';
import './kid.css';

export const metadata: Metadata = { title: 'Kid sign-in' };

export default function KidPage() {
  return <KidFlow returning={!!readKidProfile()} />;
}
