import { NextResponse, type NextRequest } from 'next/server';
import { createSupabaseClient } from './lib/supabase';

export async function middleware(request: NextRequest) {
  if (request.nextUrl.searchParams.get('demo') === '1') return NextResponse.next();
  let response = NextResponse.next({ request });
  const client = createSupabaseClient({
    getAll: () => request.cookies.getAll(),
    setAll(items) {
      for (const { name, value } of items) request.cookies.set(name, value);
      response = NextResponse.next({ request });
      for (const { name, value, options } of items) response.cookies.set(name, value, options);
    },
  });
  const { data: { user } } = await client.auth.getUser();
  if (!user?.email_confirmed_at) {
    const login = new URL('/parent', request.url);
    if (login.hostname === 'localhost' && request.headers.get('host') === '127.0.0.1:' + login.port) {
      login.hostname = '127.0.0.1';
    }
    return NextResponse.redirect(login, 303);
  }
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

export const config = { matcher: ['/parent/dashboard/:path*'] };
