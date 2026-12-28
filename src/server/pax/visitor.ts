import { createHash } from "node:crypto";

export const COOKIE = "pax_visitor";

// Shared by the App Router and the Pages Router. Never use a URL or contact
// field as proof of access to a visitor session.
export function visitorId(token?: string) {
  return token && /^[a-f0-9]{64}$/.test(token)
    ? createHash("sha256").update(token).digest("hex")
    : null;
}
