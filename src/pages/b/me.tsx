import type { GetServerSideProps } from "next";
import { buyerCookie, signedBuyer } from "@/server/buyer-access";
import { COOKIE, visitorId } from "@/server/pax/visitor";
import { readSession } from "@/server/pax/store";
import { buyerProfile } from "@/server/buyer-profile";
import type { BuyerProfile } from "@/buyer/profile";
export { default } from "./jane";

export const getServerSideProps: GetServerSideProps<{ profile: BuyerProfile }> = async ({ req, res }) => {
  res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.setHeader("Cache-Control", "private, no-store, max-age=0");
  res.setHeader("Referrer-Policy", "no-referrer");
  const cookie = req.cookies[buyerCookie];
  if (cookie) {
    const profile = buyerProfile(await signedBuyer(cookie) ?? null);
    if (profile) return {props:{profile:{...profile,emailSession:true}}};
    res.setHeader("Set-Cookie", buyerCookie + "=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax");
    return {redirect:{destination:"/b/sign-in",permanent:false}};
  }
  const id = visitorId(req.cookies[COOKIE]);
  if (id) {
    const profile = buyerProfile(await readSession(id));
    if (profile) return { props: { profile } };
  }
  return { redirect: { destination: "/b/jane", permanent: false } };
};
