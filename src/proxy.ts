import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

// Pages that require a signed-in user.
const PROTECTED = ["/heute", "/onboarding", "/verlauf", "/einstellungen"];

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // A magic link that fell back to the Site URL: forward it to the confirm route.
  if (searchParams.has("token_hash") && pathname !== "/auth/confirm") {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/confirm";
    return NextResponse.redirect(url);
  }
  // Same for a PKCE code that landed on the start page.
  if (searchParams.has("code") && pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/confirm";
    return NextResponse.redirect(url);
  }

  const { response, userId } = await updateSession(request);

  const isProtected = PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (isProtected && !userId) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (pathname === "/login" && userId) {
    const url = request.nextUrl.clone();
    url.pathname = "/heute";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    // Everything except static files, images and the service worker.
    "/((?!_next/static|_next/image|favicon.ico|sw.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)",
  ],
};
