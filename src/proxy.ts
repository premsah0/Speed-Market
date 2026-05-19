import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'
import createIntlMiddleware from 'next-intl/middleware'
import { routing } from '@/i18n/routing'

const handleI18nRouting = createIntlMiddleware(routing)

export async function proxy(request: NextRequest) {
  // 1. Update Supabase session
  const response = await updateSession(request)

  // 2. We skip i18n routing for Next.js internal paths and API routes
  // But wait, the standard way is to match in config.
  // We can just use the intl middleware and copy cookies over if needed,
  // or apply intl routing only for relevant paths.
  
  // Since updateSession already handles redirection for auth/admin, 
  // if it returned a redirect, we should probably return it directly.
  if (response.headers.get('location')) {
    return response;
  }
  
  // For other requests, we wrap with i18n middleware
  const intlResponse = handleI18nRouting(request);
  
  // Need to merge cookies from supabase response into intlResponse if there are any
  const supabaseCookies = response.cookies.getAll();
  supabaseCookies.forEach((cookie) => {
    intlResponse.cookies.set(cookie.name, cookie.value, cookie);
  });
  
  return intlResponse;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     * - api (API routes)
     * - images, icons (public directory)
     */
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|api|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
