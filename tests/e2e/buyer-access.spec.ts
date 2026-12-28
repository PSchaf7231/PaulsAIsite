import { expect, test } from "@playwright/test";
import { randomBytes, randomUUID } from "node:crypto";
import { withSession } from "../../src/server/pax/store";
import { sendBuyerLink } from "../../src/server/buyer-access";

test("a link from a simulated inbox opens only after confirmation on a new device",async({page})=>{
  const email=randomUUID()+"@example.com";
  const env={...process.env};
  let path="";
  try {
    Object.assign(process.env,{
      PAX_STORAGE:"local",PAX_LOCAL_DIRECTORY:".pax-test-data",VERCEL_ENV:"",
      RESEND_API_KEY:"fake",RESEND_FROM:"paul@example.com",PAX_NOTIFICATIONS:"email",
      NEXT_PUBLIC_SITE_URL:"https://example.com",
    });
    await withSession(randomBytes(32).toString("hex"),s=>{
      s.preferences.intent="BUYER";
      s.lead={id:randomUUID(),email,name:"Jordan Example",capturedAt:s.createdAt};
    });
    await sendBuyerLink(email,async(_,init)=>{
      path=JSON.parse(String(init?.body)).text.match(/\/b\/sign-in#[\w.-]+/)[0];
      return Response.json({id:"test"});
    });
  } finally {process.env=env;}
  expect(path).toBeTruthy();
  await page.route("**/api/buyer?*",route=>route.fulfill({json:{homes:[],total:0,checkedAt:new Date().toISOString()}}));
  await page.goto(path);
  await expect(page.getByText("Confirm sign-in")).toBeVisible();
  expect(page.url()).not.toContain("#");
  await page.reload();
  await expect(page.getByLabel("Email address")).toBeVisible();
  await page.goto(path);
  await page.getByText("Confirm sign-in").click();
  await expect(page).toHaveURL(/\/b\/me$/);
  await page.getByRole("dialog").getByLabel("Close").click();
  await expect(page.getByRole("heading",{name:/Jordan/})).toBeVisible();
  expect((await page.context().cookies()).find(c=>c.name==="pb_buyer")?.httpOnly).toBe(true);
  await page.getByText("Sign out of email session").click();
  await expect(page).toHaveURL(/\/b\/sign-in$/);
  await page.goto(path);
  await page.getByText("Confirm sign-in").click();
  await expect(page.getByRole("status")).toContainText("already used");
});
