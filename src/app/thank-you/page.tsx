import { identity } from "@/server/pax/security";
import { readSession } from "@/server/pax/store";
import { buyerProfile } from "@/server/buyer-profile";
import Link from 'next/link';
export const metadata={title:'Thank you',robots:{index:false,follow:true}};
export default async function ThankYou(){
 const id=await identity();
 const buyer=id && buyerProfile(await readSession(id).catch(()=>null));
 return <section className="container section"><h1>Thank you for reaching out.</h1><p>Your request is saved for Paul. He will follow up personally.</p>{buyer&&<div><h2>Your buyer page is ready</h2><p>Confirm your city, bedrooms and target price to see matches. Return using Buyer Page in the footer on this browser while your session is active.</p><a className="btn" href="/b/me">Open my buyer page</a></div>}<Link className="btn" href="/listings">Keep exploring homes</Link></section>;}
