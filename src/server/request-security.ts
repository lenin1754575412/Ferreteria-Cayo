import { NextRequest } from "next/server";

export function trustedOrigin(request: NextRequest): boolean {
  const site = request.headers.get("sec-fetch-site");

  if (site === "cross-site") return false;

  const origin = request.headers.get("origin");
  // The Next.js URL can contain the listening address instead of the public host.
  const host = request.headers.get("host");
  const expected = host
    ? `${request.nextUrl.protocol}//${host.toLowerCase()}`
    : request.nextUrl.origin;

  if (origin !== null) {
    return origin === expected;
  }

  const referer = request.headers.get("referer");

  if (!referer) return false;

  try {
    return new URL(referer).origin === expected;
  } catch {
    return false;
  }
}
