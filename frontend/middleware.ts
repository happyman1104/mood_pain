import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// List of protected routes that require authentication
const protectedRoutes = ["/dashboard", "/profile", "/patients", "/entries"];

// List of public routes that should not redirect authenticated users
const publicRoutes = ["/login", "/register"];

// Check if token is valid (basic validation)
function isValidToken(token: string | undefined): boolean {
  if (!token) return false;

  try {
    // Basic JWT token structure check (header.payload.signature)
    const parts = token.split('.');
    return parts.length === 3;
  } catch {
    return false;
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get("access_token")?.value;
  const refreshToken = request.cookies.get("refresh_token")?.value;

  // Check if the route is protected and user is not authenticated
  if (protectedRoutes.some(route => pathname.startsWith(route))) {
    if (!isValidToken(accessToken)) {
      // If we have a refresh token, we could try to refresh, but for middleware
      // we'll just redirect to login with a return URL
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("returnUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Check if the route is public and user is already authenticated
  if (publicRoutes.some(route => pathname.startsWith(route))) {
    if (isValidToken(accessToken)) {
      // If user is trying to access login/register while already logged in,
      // redirect to dashboard or the return URL if specified
      const returnUrl = request.nextUrl.searchParams.get("returnUrl");
      const redirectUrl = returnUrl ? new URL(returnUrl, request.url) : new URL("/dashboard", request.url);

      // Ensure the redirect URL is not another public route
      if (!publicRoutes.some(route => redirectUrl.pathname.startsWith(route))) {
        return NextResponse.redirect(redirectUrl);
      }
    }
  }

  // Add security headers
  const response = NextResponse.next();

  // Add CORS headers if needed
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    "/((?!api|_next/static|_next/image|favicon.ico|public).*)",
  ],
};