import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ParentDashboard } from './dashboard';
import './dashboard.css';

export const metadata = {title:'Parent dashboard'};

export default function Dashboard({searchParams}:{searchParams:{demo?:string}}) {
  const demo = searchParams.demo === '1';
  if (!demo && !cookies().has('grovo_parent_space')) redirect('/parent');
  return <ParentDashboard key={String(demo)} demo={demo}/>;
}
