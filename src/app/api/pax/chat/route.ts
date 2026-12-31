import { paxConfigured } from "@/server/pax/provider";
import { setFeedMode } from "@/lib/pax-inventory";
import { hydrateListing } from "@/server/pax/inventory";
import { sparkConfigured } from "@/server/listings/spark";
import { communities } from "@/lib/communities";
import { after } from "next/server";
import { z } from "zod";
import { readBody,identity,routeError,RequestError } from "@/server/pax/security";
import { withSession } from "@/server/pax/store";
import { streamPax, AiServiceError } from "@/server/pax/agent";
import { markConcierge } from "@/server/pax/concierge";
import { prepareTurn,finishTurn } from "@/server/pax/turn";
import { publicPaxState } from "@/lib/pax";
import { flushNotifications,dispatchQueued } from "@/server/pax/notifications";
export const runtime="nodejs";
export async function POST(req:Request){try{
 const input=z.object({text:z.string().trim().min(1).max(2000),turnId:z.string().uuid(),consent:z.literal(true),persona:z.enum(["madison","concierge"]).optional(),listingSlug:z.string().max(240).optional(),area:z.string().max(100).optional()}).strict().safeParse(await readBody(req));
 if(!input.success)throw new RequestError("Send a short message and acknowledge the chat privacy notice.");
 if(!paxConfigured()&&process.env.PAX_TEST_MODE!=="1")return Response.json({error:"Madison’s AI connection is not configured yet. You can browse listings or contact Paul directly."},{status:503});
 if(process.env.PAX_TEST_MODE==="1"&&(process.env.NODE_ENV==="production"||process.env.PAX_STORAGE!=="local"))throw new RequestError("Test mode is not available here.",503);
 const id=(await identity(true))!;const encoder=new TextEncoder();
 const stream=new ReadableStream({async start(controller){
  let connected=true;
  const send=(value:unknown)=>{if(connected)try{controller.enqueue(encoder.encode(JSON.stringify(value)+"\n"));}catch{connected=false;}};
  try{
   const {state}=await withSession(id,async (state,checkpoint)=>{
    if(!prepareTurn(state,input.data.turnId,input.data.text))return;
    if(input.data.persona==="concierge")markConcierge(state);
    setFeedMode(state,sparkConfigured()?"live":"sample");
    const listing=input.data.listingSlug?await hydrateListing(state,input.data.listingSlug):null;
    state.currentPage={listingSlug:listing?.slug,area:communities.find(c=>c.name===input.data.area)?.name};
    await checkpoint();
    await dispatchQueued(state,checkpoint);
    await checkpoint();
    const text=await streamPax(state,chunk=>send({type:"text",text:chunk}),AbortSignal.any([req.signal,AbortSignal.timeout(65000)]),checkpoint,input.data.persona);
    finishTurn(state,input.data.turnId,text);
   });
   send({type:"done",session:publicPaxState(state)});
   after(async()=>{try{await flushNotifications(id);}catch{/* Durable queue remains for the retry worker. */}});
  }catch(error){console.error("[pax] chat turn failed",error);send({type:"error",error:error instanceof RequestError?error.message:error instanceof AiServiceError&&error.busy?"Madison is getting a lot of questions right now. Give it a minute and try again.":"Madison couldn’t complete that reply. Please retry; your previous conversation is safe. Paul is also available directly."});}
  finally{if(connected)controller.close();}
 }});
 return new Response(stream,{headers:{"Content-Type":"application/x-ndjson; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
}catch(error){return routeError(error);}}
