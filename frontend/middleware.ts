import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth0, isLocalDev } from "./lib/auth-wrapper";

const protectedRoutes = [
  "/",
  "/settings",
  "/admin",
  "/employee",
  "/calendar",
  "/time-off",
  "/orgchart",
];

export const middleware = async (request: NextRequest) => {
  if (isLocalDev) {
    return NextResponse.next();
  }

  const authResponse = await auth0.middleware(request);

  if (
    authResponse.status !== 200 ||
    request.nextUrl.pathname.startsWith("/auth")
  ) {
    return authResponse;
  }

  const isProtectedRoute = protectedRoutes.some(
    (route) =>
      request.nextUrl.pathname === route ||
      request.nextUrl.pathname.startsWith(route + "/"),
  );

  if (isProtectedRoute) {
    const session = await auth0.getSession(request);

    if (!session) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("returnTo", request.nextUrl.pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return authResponse;
};

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
