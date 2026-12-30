import { NextResponse } from 'next/server';
import { isRole, profiles } from '@/lib/profiles';

export async function POST(request: Request) {
  const fields = await request.formData().catch(() => null);
  const role = fields?.get('role');
  const email = fields?.get('email');

  if (typeof role !== 'string' || !isRole(role)) {
    return NextResponse.redirect(new URL('/', request.url), 303);
  }

  const match = typeof email === 'string' && email.trim().toLowerCase() === profiles[role].email;
  const destination = match ? profiles[role].dashboard : `/${role}?error=profile`;
  return NextResponse.redirect(new URL(destination, request.url), 303);
}
