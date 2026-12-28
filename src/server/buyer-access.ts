import { createHash, randomBytes } from "node:crypto";
import type { PaxState } from "../lib/pax";
import { buyerSessionId, readSession, recentEmailSessions, withSession } from "./pax/store";

export const buyerCookie = "pb_buyer";
export const deviceSeconds = 30 * 86400;
const minute = 60_000;
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
const secret = () => randomBytes(32).toString("hex");

export function buyerForm(formId: string) {
  return !!formId && (process.env.FACEBOOK_BUYER_FORM_IDS || "").split(",")
    .some(id => id.trim() === formId);
}

export function eligibleBuyer(s: PaxState) {
  if (!s.lead) return false;
  if (s.preferences.intent) return s.preferences.intent === "BUYER";
  // Older Facebook receipts may predate the buyer-only form mapping.
  return s.facebook?.status === "processed" && buyerForm(s.facebook.formId);
}

function access(s: PaxState) {
  const email = s.lead?.email;
  return email && eligibleBuyer(s) && s.buyerAccess?.recipient === digest(email)
    ? s.buyerAccess : undefined;
}

export function buyerMailOrigin() {
  const { RESEND_API_KEY, RESEND_FROM, NEXT_PUBLIC_SITE_URL, VERCEL_ENV, PAX_NOTIFICATIONS } = process.env;
  if (!RESEND_API_KEY || !RESEND_FROM || !NEXT_PUBLIC_SITE_URL ||
      (VERCEL_ENV && VERCEL_ENV !== "production") ||
      !["both","email"].includes(PAX_NOTIFICATIONS || "email")) return;
  const origin = new URL(NEXT_PUBLIC_SITE_URL);
  if (origin.protocol === "https:") return origin.origin;
}

export async function sendBuyerLink(email: string, fetcher = fetch, facebookSession?: string) {
  const origin = buyerMailOrigin();
  if (!origin) return;
  const target = facebookSession ? await readSession(facebookSession)
    : (await recentEmailSessions(email)).find(eligibleBuyer);
  if (!target || !eligibleBuyer(target)) return;
  const {value: token} = await withSession(target.id, s => {
    if (!eligibleBuyer(s) || s.lead?.email !== email) return;
    if (facebookSession && (!s.communicationConsent?.email || !s.facebook ||
        !buyerForm(s.facebook.formId))) return;
    const now = Date.now();
    const a = access(s) ?? {recipient:digest(email), issued:[], links:[], devices:[]};
    a.issued = a.issued.filter(t => t > now - 60 * minute);
    if (a.issued.length >= 3 || a.issued.some(t => t > now - minute)) return;
    const code = secret();
    a.issued.push(now);
    a.links = [...a.links.filter(l => l.expires > now),
      {digest:digest(code), expires:now + 15 * minute}];
    s.buyerAccess = a;
    return s.lead.id + "." + code;
  });
  if (!token) return;
  // The fragment never reaches HTTP logs. GET and email scanners cannot consume it.
  const link = origin + "/b/sign-in#" + token;
  const response = await fetcher("https://api.resend.com/emails", {
    method:"POST", redirect:"error", signal:AbortSignal.timeout(10000),
    headers:{Authorization:"Bearer " + process.env.RESEND_API_KEY,"Content-Type":"application/json"},
    body:JSON.stringify({
      from:process.env.RESEND_FROM, to:[email], subject:"Sign in to your Palm Beach buyer page",
      text:"Open your buyer page on this device and confirm sign-in. This private link works once for 15 minutes. Do not forward it.\n\n" +
        link + "\n\nIf you did not request this, ignore this email.\nPalm Beach Real Estate Pros",
    }),
  });
  if (!response.ok) throw Error("Buyer email delivery failed");
}

async function resolve(token: string, kind: "links"|"devices") {
  if (process.env.VERCEL_ENV === "preview") return;
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\.[0-9a-f]{64}$/.test(token)) return;
  const [lead,code] = token.split(".");
  const id = await buyerSessionId(lead);
  const state = id && await readSession(id);
  const hash = digest(code);
  if (state && state.lead?.id === lead &&
      access(state)?.[kind].some(c => c.digest === hash && c.expires > Date.now()))
    return {state,hash};
}

export async function redeemBuyerLink(token: string) {
  const match = await resolve(token,"links");
  if (!match) return;
  // Recheck under the store's exclusive lease before consuming the link.
  return (await withSession(match.state.id, s => {
    const a = access(s);
    const now = Date.now();
    if (!a || s.lead?.id !== match.state.lead?.id ||
        !a.links.some(l => l.digest === match.hash && l.expires > now)) return;
    a.links = a.links.filter(l => l.digest !== match.hash && l.expires > now);
    const key = secret();
    a.devices = [...a.devices.filter(d => d.expires > now).slice(-9),
      {digest:digest(key), expires:now + deviceSeconds * 1000}];
    return s.lead!.id + "." + key;
  })).value;
}

export async function signedBuyer(cookie: string) {
  return (await resolve(cookie,"devices"))?.state;
}

export async function forgetBuyer(cookie: string) {
  const match = await resolve(cookie,"devices");
  if (match) await withSession(match.state.id, s => {
    const a = access(s);
    if (a) a.devices = a.devices.filter(d => d.digest !== match.hash);
  });
}
