import { Access } from '@/components/access';

export const metadata = { title: 'Parent access' };

export default function ParentAccess({ searchParams }: { searchParams: { error?: string } }) {
  return <Access role="parent" error={searchParams.error} />;
}
