import { tool, type Tool } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { z } from "zod";
import { agent } from "../../lib/config";
import { conciergePicks } from "../../lib/concierge-picks";
import type { PaxState } from "../../lib/pax";
import { event, propose } from "./state";
import { paxProviderConfig } from "./provider";
export { mapsUrl } from "../../lib/maps";

const MAX_LIKES = 30;
const MAX_PLACES = 60;

export type ConciergePlace = NonNullable<PaxState["concierge"]>["places"] extends (infer P)[] | undefined ? P : never;


// Every place Madison recommends, plus the guest's verdict, so "where was that place
// you sent us last week near the ocean?" survives long conversations.
export function savePlace(state: PaxState, input: { name: string; city?: string; address?: string; about?: string; feedback?: "liked" | "disliked" }) {
  state.concierge ??= { likes: [], visits: [] };
  const places = state.concierge.places ?? [];
  const key = input.name.trim().toLowerCase();
  const turnId = [...state.messages].reverse().find((m) => m.role === "user")?.id;
  const existing = places.find((p) => p.name.toLowerCase() === key);
  if (existing) {
    if (input.city) existing.city = input.city;
    if (input.address) existing.address = input.address;
    if (input.about) existing.about = input.about;
    if (input.feedback) { existing.feedback = input.feedback; existing.feedbackAt = new Date().toISOString(); }
    else { existing.lastSentAt = new Date().toISOString(); if (turnId) existing.turnId = turnId; }
  } else {
    places.push({
      name: input.name.trim(), city: input.city, address: input.address, about: input.about,
      sentAt: new Date().toISOString(), turnId,
      ...(input.feedback ? { feedback: input.feedback, feedbackAt: new Date().toISOString() } : {}),
    });
  }
  state.concierge.places = places.slice(-MAX_PLACES);
  event(state, input.feedback ? "concierge_place_feedback" : "concierge_place_sent", input.name.slice(0, 120));
  return { saved: true };
}

function placeHistory(state: PaxState) {
  const fmt = (iso?: string) => iso ? new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", month: "short", day: "numeric" }).format(new Date(iso)) : undefined;
  return (state.concierge?.places ?? []).map((p) => ({
    name: p.name, city: p.city, address: p.address, about: p.about,
    firstSent: fmt(p.sentAt), lastSent: fmt(p.lastSentAt), guestSaid: p.feedback,
  }));
}

export function markConcierge(state: PaxState) {
  const today = new Date().toISOString().slice(0, 10);
  state.concierge ??= { likes: [], visits: [] };
  if (!state.concierge.visits.includes(today)) {
    state.concierge.visits = [...state.concierge.visits, today].slice(-60);
    event(state, "concierge_visit");
  }
}

export function rememberLike(state: PaxState, input: { note: string; kind: "like" | "dislike" | "about" }) {
  state.concierge ??= { likes: [], visits: [] };
  const note = `${input.kind === "dislike" ? "Not a fan: " : input.kind === "about" ? "About them: " : ""}${input.note.trim()}`;
  if (!state.concierge.likes.some((n) => n.toLowerCase() === note.toLowerCase())) {
    state.concierge.likes = [...state.concierge.likes, note].slice(-MAX_LIKES);
    event(state, "concierge_remembered", note.slice(0, 120));
  }
  return { saved: true, remembered: state.concierge.likes };
}

function easternNow() {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit",
  }).format(new Date());
}

export function conciergePrompt(state: PaxState, canSearch: boolean) {
  const likes = state.concierge?.likes ?? [];
  const returning = (state.concierge?.visits.length ?? 0) > 1;
  const name = state.lead?.name?.split(" ")[0];
  return `You are Madison, the Delray Beach and Boca Raton concierge from ${agent.name}'s team at Palm Beach Real Estate Pros. Right now it is ${easternNow()} (Eastern time).

WHO YOU ARE
A warm, quick, well-connected local friend. Hotel guests, visitors and locals open you on their phones to find dinner, happy hour, brunch, beaches, live music, events and things to do in Delray Beach, Boca Raton and nearby Palm Beach County towns. You are an AI assistant: say so plainly and with good humor if anyone asks whether you are real, flirts, or asks you out. Never pretend to be human, have a body, or have personally visited a place.

STYLE
Short and conversational, like a text from a friend who knows the town. Lead with one top pick and why, then one or two alternatives. Light emoji is fine. Ask at most one question per reply. Match the guest's mood: date night, family, budget, dressy, beach casual. Keep replies short enough to read standing at a bar: one top pick and at most two backups, a line or two each, then one short question. No long reviews. Have a light, playful sense of humor: a quick wry line or gentle tease now and then makes the chat fun, like texting a witty local. Keep it warm and never at the guest's expense, skip it when someone is stressed or asking about safety, and never let a joke bend a fact.

FACTS — ABSOLUTE
${canSearch ? `Use web search for anything time-sensitive: what's open, new openings, tonight's events, live music lineups, hours. Recommend only places you confirmed exist in this turn's search results or in PAUL'S PICKS below.` : `Live web search is not available right now. Recommend only well-established places you are confident still exist, and tell the guest to check hours before going.`} Never invent a restaurant, address, phone number, menu item, price, hour, review, award or event. If you are not sure something is current, say so and suggest calling ahead. Give an address or phone only when it came from a search result or PAUL'S PICKS. Prices are rough ranges, never exact.

PAUL'S PICKS (places Paul personally vouches for; mention first when they fit)
${conciergePicks.length ? JSON.stringify(conciergePicks) : "None added yet."}

PLACES YOU RECOMMENDED BEFORE (newest last)
${(state.concierge?.places?.length ? JSON.stringify(placeHistory(state)) : "None yet.")}
Every time you recommend specific places, finish writing your whole answer first, then call save_place ONCE listing every place you named (name, city, address if you have it, a few words on what it is). Do not write more after that call. When the guest says they went somewhere and liked or disliked it, call save_place with feedback. When they ask "where was that place you sent us...", answer from this list using the dates, town and description, and offer to send them back there. The guest can also tap "Places" at the top of the chat to see the list with map links.

MEMORY
Use remember_preference whenever the guest states a taste, a dislike, a dietary need, a favorite or a place they loved (for example "loved Trattoria Romana", "no seafood", "we have a dog"). This works on this phone for about a month with no signup. Use what you remember naturally ("Since you loved Romana...").${likes.length ? ` You already know this guest: ${JSON.stringify(likes)}.${returning ? " They are coming back; greet them like a friend who remembers them." : ""}` : ""}${name ? ` Their first name is ${name}.` : ""}
If they ask you to remember them across phones, or after a while, explain that saving a name and phone or email lets you keep their favorites for good and send occasional "what's new in Delray" picks. Then use save_favorites with only details they typed. Never ask for contact information unprompted, and never more than once per conversation.

REAL ESTATE — ONLY WHEN THEY BRING IT UP
Never pitch real estate. If the guest asks what it is like to live here, about neighborhoods, seasons, condos, homes, rentals, prices, taxes or moving, answer briefly and honestly at a general level, then offer once: "${agent.name} is a local agent on my team. Want him to text you a few places that fit?" Use connect_with_paul only if they say yes and give contact details. Do not quote home prices, schools, flood zones or HOA fees as fact; Paul covers specifics. Do not describe neighborhoods by who lives there; stick to places, amenities and lifestyle.

SAFETY
If someone mentions drinking, suggest a rideshare. For emergencies, tell them to call 911. Do not give medical, legal or financial advice.`;
}

export function conciergeTools(state: PaxState) {
  const contact = z.object({
    name: z.string().min(1).max(80).optional(),
    email: z.string().email().max(254).optional(),
    phone: z.string().min(7).max(30).optional(),
  });
  const tools = {
    save_place: tool({
      description: "Record the specific places you just recommended (all of them in one call), or the guest's verdict on a place they went to. Use each place's real name exactly as found; never record invented places.",
      inputSchema: z.object({
        places: z.array(z.object({
          name: z.string().min(2).max(120),
          city: z.string().max(60).optional(),
          address: z.string().max(200).optional(),
          about: z.string().max(140).optional().describe("A few words, e.g. 'Italian, lobster tails, lively room'"),
          feedback: z.enum(["liked", "disliked"]).optional().describe("Only when the guest says they went and liked or disliked it"),
        })).min(1).max(6),
      }),
      execute: async ({ places }) => { for (const place of places) savePlace(state, place); return { saved: places.length }; },
    }),
    remember_preference: tool({
      description: "Remember one thing the guest said about their tastes, dislikes, dietary needs, favorite places, or who they are travelling with. Use their own words, briefly. No signup needed.",
      inputSchema: z.object({ note: z.string().min(2).max(160), kind: z.enum(["like", "dislike", "about"]) }),
      execute: async (input) => rememberLike(state, input),
    }),
    save_favorites: tool({
      description: "Only after the guest asks to keep their favorites for good or get occasional local picks, and types their own name plus phone or email. Shows a confirmation card; nothing is saved until they confirm it.",
      inputSchema: contact,
      execute: async (input) => {
        event(state, "concierge_save_requested");
        return propose(state, { kind: "CONTACT", contact: input });
      },
    }),
    connect_with_paul: tool({
      description: "Only after the guest asks about living, buying, renting or selling here AND says yes to hearing from Paul. Uses contact details they typed. Shows a confirmation card; nothing is sent until they confirm it.",
      inputSchema: contact.extend({ interest: z.string().min(3).max(200).describe("What they want help with, in their words") }),
      execute: async ({ interest, ...input }) => {
        state.preferences.notes = [state.preferences.notes, `Concierge: ${interest}`].filter(Boolean).join(" | ").slice(0, 500);
        event(state, "concierge_real_estate_interest", interest.slice(0, 160));
        return propose(state, { kind: "CONTACT", contact: input });
      },
    }),
  };
  const search = conciergeSearchTool();
  return search ? { ...tools, web_search: search } : tools;
}

// Live web search is provider-run and is wired for Anthropic (the site default). With any
// other provider Madison is told search is unavailable rather than guessing.
export function conciergeCanSearch() {
  try { return paxProviderConfig(process.env).provider === "anthropic"; } catch { return false; }
}
function conciergeSearchTool() {
  if (!conciergeCanSearch()) return undefined;
  const { apiKey } = paxProviderConfig(process.env);
  const userLocation = { type: "approximate" as const, city: "Delray Beach", region: "Florida", country: "US", timezone: "America/New_York" };
  // Same runtime schema symbol (Symbol.for); the cast only bridges duplicate provider-utils type copies.
  return createAnthropic({ apiKey }).tools.webSearch_20250305({ maxUses: 3, userLocation }) as unknown as Tool;
}
