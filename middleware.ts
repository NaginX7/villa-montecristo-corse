import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth';

// Protège tout /admin sauf la page de connexion. S'exécute sur le runtime Edge,
// donc avant même que la page ne soit rendue.
export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (pathname === '/admin/login') {
    // Déjà connecté : inutile de repasser par le formulaire.
    const session = await verifySessionToken(
      request.cookies.get(SESSION_COOKIE)?.value
    );
    if (session) {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
    return NextResponse.next();
  }

  const session = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  if (!session) {
    const loginUrl = new URL('/admin/login', request.url);
    // Mémorise la destination pour y revenir après connexion.
    if (pathname !== '/admin') loginUrl.searchParams.set('next', pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
