import { Access } from '@/components/access';

export const metadata = { title: 'Kid access' };

export default function KidAccess({ searchParams }: { searchParams: { error?: string } }) {
  return <Access role="kid" invalid={searchParams.error === 'profile'} />;
}
