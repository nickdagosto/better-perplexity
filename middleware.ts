import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "site_auth";

async function sha256hex(text: string): Promise<string> {
  const encoded = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest("SHA-256", encoded);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function middleware(request: NextRequest) {
  const sitePassword = process.env.SITE_PASSWORD;

  // Password protection disabled — allow everything.
  if (!sitePassword) {
    return NextResponse.next();
  }

  const cookieValue = request.cookies.get(COOKIE_NAME)?.value;

  if (cookieValue) {
    const expected = await sha256hex(sitePassword);
    if (cookieValue === expected) {
      return NextResponse.next();
    }
  }

  // Unauthenticated API calls get a 401 instead of a redirect.
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  // Only gate the app entrypoint and the research API.
  // /login and /api/auth/login are not in the matcher, so they always pass through.
  matcher: ["/", "/api/research"],
};
