import Image from 'next/image';
import Link from 'next/link';
import { brand } from '@/lib/brand';

export function Brand() {
  return (
    <Link href="/" className="brand">
      <Image src={brand.logo} alt="" width={38} height={38} priority />
      <span>{brand.name}</span>
    </Link>
  );
}
