import {afterEach,beforeEach,expect,it,vi} from "vitest";
import {randomBytes,randomUUID} from "node:crypto";
import {mkdtemp,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {publicPaxState} from "../src/lib/pax";
import {sendBuyerLink,redeemBuyerLink,signedBuyer,forgetBuyer} from "../src/server/buyer-access";
import {readSession,withSession} from "../src/server/pax/store";
import {processFacebook,receiveFacebook} from "../src/server/pax/facebook";

const email = "buyer@example.com";
const id = randomBytes(32).toString("hex");
let dir:string;
const mail = vi.fn(async (_url:unknown,_init?:RequestInit) => Response.json({id:"test"}));
function code() {
  const body = JSON.parse(String(mail.mock.calls[0][1]?.body));
  expect(body.to).toEqual([email]);
  return body.text.match(/sign-in#([\w.-]+)/)[1] as string;
}
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(),"buyer-auth-"));
  mail.mockClear();
  for (const [k,v] of Object.entries({
    PAX_STORAGE:"local",PAX_LOCAL_DIRECTORY:dir,PAX_NOTIFICATIONS:"email",VERCEL_ENV:"",
    RESEND_API_KEY:"fake",RESEND_FROM:"paul@example.com",NEXT_PUBLIC_SITE_URL:"https://example.com",
    FACEBOOK_BUYER_FORM_IDS:"300",FACEBOOK_PAGE_ID:"100",FACEBOOK_FORM_IDS:"300",
    FACEBOOK_PAGE_ACCESS_TOKEN:"test",FACEBOOK_APP_SECRET:"test",FACEBOOK_GRAPH_VERSION:"v23.0",
    FACEBOOK_EMAIL_CONSENT_FIELD:"email_permission",FACEBOOK_BUYER_INVITES:"true",
  })) vi.stubEnv(k,v);
  await withSession(id,s=>{
    s.lead={id:randomUUID(),name:"Test Buyer",email,capturedAt:s.createdAt};
    s.preferences.intent="BUYER";
  });
});
afterEach(async()=>{
  vi.restoreAllMocks();vi.unstubAllEnvs();vi.unstubAllGlobals();
  await rm(dir,{recursive:true,force:true});
});

it("issues a scoped single-use link, limits requests and revokes devices",async()=>{
  await sendBuyerLink(email,mail);
  await sendBuyerLink(email,mail);
  expect(mail).toHaveBeenCalledTimes(1);
  const token=code();
  const state=(await readSession(id))!;
  expect(JSON.stringify(state)).not.toContain(token.split(".")[1]);
  expect(publicPaxState(state)).not.toHaveProperty("buyerAccess");
  expect(await signedBuyer(token)).toBeUndefined();
  const device=await redeemBuyerLink(token);
  expect(device).toBeTruthy();
  expect(await redeemBuyerLink(token)).toBeUndefined();
  expect((await signedBuyer(device!))?.lead?.email).toBe(email);
  await forgetBuyer(device!);
  expect(await signedBuyer(device!)).toBeUndefined();
});

it("expires links and invalidates a session if the email changes",async()=>{
  const now=Date.now();
  await sendBuyerLink(email,mail);
  vi.spyOn(Date,"now").mockReturnValue(now+16*60000);
  expect(await redeemBuyerLink(code())).toBeUndefined();
  mail.mockClear();
  await sendBuyerLink(email,mail);
  const device=await redeemBuyerLink(code());
  expect(device).toBeTruthy();
  await withSession(id,s=>{s.lead!.email="other@example.com";});
  expect(await signedBuyer(device!)).toBeUndefined();
});

it("skips unknown addresses, non-buyers and preview deployments",async()=>{
  await sendBuyerLink("absent@example.com",mail);
  for (const intent of ["SELLER","RENTER","BUYER"] as const) {
    if(intent==="BUYER")vi.stubEnv("VERCEL_ENV","preview");
    await withSession(id,s=>{s.preferences.intent=intent;});
    await sendBuyerLink(email,mail);
  }
  expect(mail).not.toHaveBeenCalled();
});

it.each(["yes","no"])("respects Facebook invitation consent %s and duplicate events",async consent=>{
  vi.stubGlobal("fetch",vi.fn(async()=>Response.json({id:"test"})));
  const [job]=await receiveFacebook({object:"page",entry:[{id:"100",changes:[{field:"leadgen",value:{leadgen_id:"123",form_id:"300"}}]}]});
  const provider:typeof fetch=async(url,init)=>String(url).startsWith("https://graph.facebook.com/")?
    Response.json({id:"123",form_id:"300",field_data:[{name:"email",values:[email]},
      {name:"email_permission",values:[consent]}]}):mail(url,init);
  await processFacebook(job,provider);
  await processFacebook(job,provider);
  expect((await readSession(job))?.preferences.intent).toBe("BUYER");
  expect(mail).toHaveBeenCalledTimes(consent==="yes"?1:0);
  if(consent==="yes"){
    const device=await redeemBuyerLink(code());
    expect((await signedBuyer(device!))?.id).toBe(job);
  }
});
