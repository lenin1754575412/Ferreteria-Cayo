import { NextRequest } from "next/server";

export function trustedOrigin(request: NextRequest): boolean {
  const site = request.headers.get("sec-fetch-site");

  if (site === "cross-site") return false;

  const origin = request.headers.get("origin");
  const expected = request.nextUrl.origin;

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