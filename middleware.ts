import createMiddleware from "next-intl/middleware";
import { type NextRequest, NextResponse } from "next/server";
import { routing } from "./src/i18n/routing";
import { updateSession } from "./src/lib/supabase/middleware";

const intlMiddleware = createMiddleware(routing);

// Routes that require authentication
const protectedRoutes = [
  "/account",
  "/orders",
  "/profile",
  "/addresses",
  "/wishlist",
  "/checkout",
];
// Routes that require admin role (checked server-side in layout)
const adminRoutes = ["/admin"];

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Skip middleware for static files and API routes
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.match(/\.(ico|png|jpg|jpeg|gif|svg|webp|woff|woff2|ttf)$/)
  ) {
    return NextResponse.next();
  }

  // Strip locale prefix for route matching (/en/account → /account)
  const pathnameWithoutLocale = pathname.replace(/^\/(en|ar)/, "") || "/";

  // Check if route needs auth (will be enforced in layout too, but this prevents flash)
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathnameWithoutLocale.startsWith(route),
  );
  const isAdminRoute = adminRoutes.some((route) =>
    pathnameWithoutLocale.startsWith(route),
  );

  if (isProtectedRoute || isAdminRoute) {
    // Refresh Supabase session — handles token rotation
    const response = await updateSession(request);
    return response;
  }

  // Apply i18n routing for all other routes (handles locale redirect for "/")
  return intlMiddleware(request);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
