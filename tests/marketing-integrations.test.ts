import {afterEach,describe,it,expect,vi} from 'vitest';
vi.mock('../src/server/pax/store',()=>({withSession:vi.fn()}));
import {captureLead} from '../src/server/pax/conversion';
import {newState} from '../src/server/pax/state';
import {deliverNotification} from '../src/server/pax/notifications';
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();});
const input={name:'Jane Smith',email:'jane@example.com',phone:'5612557285',wanted:'Looking in Jupiter',intent:'BUYER' as const,smsConsent:false,emailConsent:false,purpose:'CONTACT' as const,eventId:'b980e17c-5631-444e-afd8-99ea6f679c15'};
describe('website marketing integrations',()=>{
 it('cancels retired integration queue entries without making requests',async()=>{
  const state=newState('a'.repeat(64));captureLead(state,input);
  const notification={...state.notifications[0],integration:'retired-provider'} as unknown as Parameters<typeof deliverNotification>[0];
  const fetcher=vi.fn();expect(await deliverNotification(notification,fetcher)).toEqual({status:'cancelled'});expect(fetcher).not.toHaveBeenCalled();
 });
 it('deduplicates submissions and queues only direct notifications without analytics consent',()=>{
  const state=newState('a'.repeat(64));captureLead(state,input);const count=state.notifications.length;captureLead(state,input);
  expect(count).toBeGreaterThan(0);expect(state.notifications).toHaveLength(count);expect(state.notifications.every(n=>!n.integration)).toBe(true);
 });
 it('sends agent emails only to the configured recipient',async()=>{
  for(const [key,value] of Object.entries({PAX_NOTIFICATIONS:'email',PAX_AGENT_EMAIL:'paul@example.com',RESEND_API_KEY:'test',RESEND_FROM:'site@example.com'}))vi.stubEnv(key,value);
  const state=newState('a'.repeat(64));captureLead(state,input);const fetcher=vi.fn().mockResolvedValue(Response.json({id:'sent'}));await deliverNotification(state.notifications.find(n=>n.channel==='email')!,fetcher);
  const body=JSON.parse(fetcher.mock.calls[0][1].body);expect(body.to).toEqual(['paul@example.com']);expect(body.cc).toBeUndefined();expect(body.bcc).toBeUndefined();
 });
 it('requires consent for CAPI, hashes identifiers, and shares the browser event ID',async()=>{
  vi.stubEnv('META_CONVERSIONS_ACCESS_TOKEN','test');vi.stubEnv('NEXT_PUBLIC_META_PIXEL_ID','123456');const state=newState('a'.repeat(64));captureLead(state,input);expect(state.notifications.some(n=>n.integration==='meta')).toBe(false);
  captureLead(state,{...input,eventId:'086c55d9-23fa-43f8-89df-9a95a241a37e',analyticsConsent:true});const notification=state.notifications.find(n=>n.integration==='meta')!;const fetcher=vi.fn().mockResolvedValue(Response.json({events_received:1}));await deliverNotification(notification,fetcher);
  const body=JSON.parse(fetcher.mock.calls[0][1].body);expect(body.data[0].event_id).toBe('086c55d9-23fa-43f8-89df-9a95a241a37e');expect(body.data[0].user_data.em[0]).toMatch(/^[a-f0-9]{64}$/);expect(fetcher.mock.calls[0][1].body).not.toContain(input.email);
 });
});
