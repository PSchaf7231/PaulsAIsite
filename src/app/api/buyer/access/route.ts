import { after } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { readBody, routeError } from "@/server/pax/security";
import { buyerMailOrigin, buyerCookie, deviceSeconds, forgetBuyer, redeemBuyerLink, sendBuyerLink } from "@/server/buyer-access";

const input = z.discriminatedUnion("action", [
  z.object({action:z.literal("request"),email:z.string().trim().email().max(254).toLowerCase()}),
  z.object({action:z.literal("confirm"),token:z.string().max(120)}),
  z.object({action:z.literal("logout")}),
]);
const headers = {"Cache-Control":"private, no-store"};
export async function POST(request: Request) {
  try {
    if (process.env.VERCEL_ENV === "preview") return Response.json({ok:false},{status:503,headers});
    const body = input.safeParse(await readBody(request));
    if (!body.success) return Response.json({ok:false},{status:400,headers});
    const data = body.data;
    if (data.action === "request") {
      if (!buyerMailOrigin()) return Response.json({ok:false},{status:503,headers});
      // Same response and timing whether the email is on file or not.
      after(async () => {
        try { await sendBuyerLink(data.email); }
        catch { console.error("Buyer sign-in email could not be processed"); }
      });
      return Response.json({ok:true},{status:202,headers});
    }
    const jar = await cookies();
    if (data.action === "logout") {
      await forgetBuyer(jar.get(buyerCookie)?.value || "");
      jar.delete(buyerCookie);
    } else {
      const device = await redeemBuyerLink(data.token);
      if (!device) return Response.json({ok:false},{status:400,headers});
      jar.set(buyerCookie, device, {
        httpOnly:true, secure:process.env.NODE_ENV==="production",
        sameSite:"lax", maxAge:deviceSeconds, path:"/",
      });
    }
    return Response.json({ok:true},{headers});
  } catch (e) { return routeError(e); }
}
