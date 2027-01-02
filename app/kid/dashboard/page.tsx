import { redirect } from 'next/navigation';
import Market from '../preview/market/market';
import '../kid.css';
import '../preview/market/market.css';

export const metadata = { title: 'Kid dashboard' };

export default function KidDashboard({ searchParams }: { searchParams: { demo?: string } }) {
  if (searchParams.demo !== '1') redirect('/kid#dashboard');
  return <Market initial="home" empty={false} simulated />;
}
