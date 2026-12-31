import { NextResponse, type NextRequest } from "next/server";

// justaskmadison.com is the concierge's own address: its home page shows the full-screen
// concierge. Every other path (privacy, API calls, images) is served as usual.
const CONCIERGE_HOSTS = new Set(["justaskmadison.com", "www.justaskmadison.com"]);

export function proxy(request: NextRequest) {
  const host = (request.headers.get("host") ?? "").split(":")[0].toLowerCase();
  if (CONCIERGE_HOSTS.has(host) && request.nextUrl.pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/concierge";
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/"] };
