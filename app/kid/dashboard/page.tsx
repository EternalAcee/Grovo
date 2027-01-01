import { redirect } from 'next/navigation';
import { KidDemo } from '../kid-flow';
import '../kid.css';

export const metadata = { title: 'Kid dashboard' };

export default function KidDashboard({ searchParams }: { searchParams: { demo?: string } }) {
  if (searchParams.demo !== '1') redirect('/kid#dashboard');
  return <KidDemo />;
}
