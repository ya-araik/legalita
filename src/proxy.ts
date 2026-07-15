import { NextRequest, NextResponse } from "next/server";

function firstHeaderValue(value: string | null): string {
  return value?.split(",")[0]?.trim() || "";
}

function stagingAuthorized(request: NextRequest): boolean {
  const expectedUser = process.env.STAGING_AUTH_USER;
  const expectedPassword = process.env.STAGING_AUTH_PASSWORD;
  if (!expectedUser || !expectedPassword) return true;

  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Basic ")) return false;
  try {
    const [user, ...passwordParts] = atob(authorization.slice(6)).split(":");
    return user === expectedUser && passwordParts.join(":") === expectedPassword;
  } catch {
    return false;
  }
}

export function proxy(request: NextRequest) {
  const forwardedHost = firstHeaderValue(request.headers.get("x-forwarded-host"));
  const host = forwardedHost || firstHeaderValue(request.headers.get("host"));
  const protocol = firstHeaderValue(request.headers.get("x-forwarded-proto")) || request.nextUrl.protocol.replace(":", "");

  if ((host === "www.legalita.ru" || (host === "legalita.ru" && protocol === "http"))) {
    const destination = request.nextUrl.clone();
    destination.protocol = "https:";
    destination.hostname = "legalita.ru";
    destination.port = "";
    return NextResponse.redirect(destination, 308);
  }

  if (request.nextUrl.pathname === "/page39572984.html/") {
    return new NextResponse("Not Found", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
    });
  }

  if (process.env.SITE_ENV === "staging" && request.nextUrl.pathname !== "/api/health") {
    if (!stagingAuthorized(request)) {
      return new NextResponse("Authentication required", {
        status: 401,
        headers: {
          "WWW-Authenticate": 'Basic realm="Legalita staging"',
          "X-Robots-Tag": "noindex, nofollow, nosnippet",
        },
      });
    }
  }

  const response = NextResponse.next();
  if (process.env.SITE_ENV === "staging") {
    response.headers.set("X-Robots-Tag", "noindex, nofollow, nosnippet");
  }
  if (request.nextUrl.pathname.startsWith("/api/")) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow, nosnippet");
    response.headers.set("Cache-Control", "no-store");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
