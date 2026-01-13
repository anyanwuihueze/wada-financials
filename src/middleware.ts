import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('firebaseIdToken')?.value;

  const isPublicApiRoute = pathname.startsWith('/api/genkit');
  const isPublicPage = pathname === '/' || pathname === '/login' || pathname === '/signup';

  if (isPublicApiRoute) {
    return NextResponse.next();
  }
  
  // If user is trying to access auth pages but is already logged in
  if ((pathname === '/login' || pathname === '/signup') && token) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // Allow guest access to the dashboard for the demo
  if (pathname === '/dashboard') {
    return NextResponse.next();
  }

  // If user is trying to access a protected route without being logged in
  if (!isPublicPage && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
