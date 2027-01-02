import { readParentSession } from '@/lib/practice-access';
import { redirect } from 'next/navigation';
import { ParentDashboard } from './dashboard';
import './dashboard.css';

export const metadata = {title:'Parent dashboard'};

export default function Dashboard({searchParams}:{searchParams:{demo?:string}}) {
  const demo = searchParams.demo === '1';
  if (!demo && !readParentSession()) redirect('/parent');
  return <ParentDashboard key={String(demo)} demo={demo}/>;
}
