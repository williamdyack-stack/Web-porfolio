import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { projects } from "./content/projects";
import { routing } from "./i18n/routing";

// Locale detection + prefix handling (Next 16 "proxy", formerly middleware).
const intl = createMiddleware(routing);

const SLUGS = new Set(projects.map((p) => p.slug));
const PROJECT = new RegExp(`^(?:/(${routing.locales.join("|")}))?/projects/([^/]+)/?$`);

export default function proxy(request: NextRequest) {
  // Unknown project slug → the 404 page with a real 404 status. (The project page checks too, but it reads its
  // params inside Suspense, so by then the response has started streaming with 200. dynamicParams = false isn't
  // available with Cache Components.) Rewritten to a path only the [...rest] catch-all matches.
  const m = request.nextUrl.pathname.match(PROJECT);
  if (m && !SLUGS.has(decodeURIComponent(m[2]))) {
    const url = request.nextUrl.clone();
    url.pathname = `/${m[1] ?? routing.defaultLocale}/projects/${m[2]}/not-found`;
    return NextResponse.rewrite(url);
  }
  return intl(request);
}

export const config = {
  // Everything except API routes, Next internals and files with an extension (images, PDFs, icons…).
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
