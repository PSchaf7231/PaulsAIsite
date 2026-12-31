import { afterEach, describe, expect, it, vi } from "vitest";
import { newState } from "../src/server/pax/state";
import { conciergePrompt, conciergeTools, conciergeCanSearch, markConcierge, rememberLike, savePlace, mapsUrl } from "../src/server/pax/concierge";

afterEach(() => vi.unstubAllEnvs());

describe("Delray concierge", () => {
  it("remembers tastes once each, newest last, with a cap", () => {
    const state = newState("c1");
    rememberLike(state, { note: "loved Trattoria Romana", kind: "like" });
    rememberLike(state, { note: "loved trattoria romana", kind: "like" });
    rememberLike(state, { note: "seafood", kind: "dislike" });
    expect(state.concierge?.likes).toEqual(["loved Trattoria Romana", "Not a fan: seafood"]);
    for (let i = 0; i < 40; i++) rememberLike(state, { note: `spot ${i}`, kind: "like" });
    expect(state.concierge?.likes.length).toBe(30);
    expect(state.concierge?.likes.at(-1)).toBe("spot 39");
  });

  it("counts one visit per day", () => {
    const state = newState("c2");
    markConcierge(state); markConcierge(state);
    expect(state.concierge?.visits.length).toBe(1);
    expect(state.events.filter((e) => e.kind === "concierge_visit").length).toBe(1);
  });

  it("puts remembered tastes and honesty rules in the prompt", () => {
    const state = newState("c3");
    rememberLike(state, { note: "loves live jazz", kind: "like" });
    const prompt = conciergePrompt(state, true);
    expect(prompt).toContain("loves live jazz");
    expect(prompt).toContain("You are an AI assistant");
    expect(prompt).toContain("Never pitch real estate");
    expect(prompt).toContain("Never invent a restaurant");
    expect(conciergePrompt(state, false)).toContain("Live web search is not available");
  });

  it("offers no listing or MLS tools, and search only on the Anthropic provider", () => {
    vi.stubEnv("AI_PROVIDER", "anthropic");
    vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
    const tools = conciergeTools(newState("c4"));
    expect(Object.keys(tools).sort()).toEqual(["connect_with_paul", "remember_preference", "save_favorites", "save_place", "web_search"]);
    vi.stubEnv("AI_PROVIDER", "google");
    vi.stubEnv("AI_MODEL", "gemini-test");
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    expect(conciergeCanSearch()).toBe(false);
    expect(Object.keys(conciergeTools(newState("c5")))).not.toContain("web_search");
  });

  it("does not save contact details the guest never typed", async () => {
    vi.stubEnv("AI_PROVIDER", "anthropic");
    vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
    const state = newState("c6");
    state.messages.push({ id: "m1", role: "user", text: "please remember me", at: new Date().toISOString() });
    const tools = conciergeTools(state);
    const result = await tools.save_favorites.execute!({ name: "Ann", phone: "5615551234" }, {} as never);
    expect(result).toHaveProperty("error");
    expect(state.actions.length).toBe(0);
  });

  it("keeps a dated list of recommended places with the guest's verdict", () => {
    const state = newState("c7");
    state.messages.push({ id: "u1", role: "user", text: "dinner near the ocean?", at: new Date().toISOString() });
    savePlace(state, { name: "Test Kitchen", city: "Delray Beach", address: "100 E Atlantic Ave", about: "Italian" });
    state.messages.push({ id: "u2", role: "user", text: "we loved it", at: new Date().toISOString() });
    savePlace(state, { name: "test kitchen", feedback: "liked" });
    const places = state.concierge?.places ?? [];
    expect(places.length).toBe(1);
    expect(places[0]).toMatchObject({ name: "Test Kitchen", turnId: "u1", feedback: "liked", address: "100 E Atlantic Ave" });
    const prompt = conciergePrompt(state, true);
    expect(prompt).toContain("PLACES YOU RECOMMENDED BEFORE");
    expect(prompt).toContain("Test Kitchen");
    expect(prompt).toContain('"guestSaid":"liked"');
    for (let i = 0; i < 70; i++) savePlace(state, { name: `Spot ${i}` });
    expect(state.concierge?.places?.length).toBe(60);
  });

  it("builds a Google Maps link without an API key", () => {
    expect(mapsUrl({ name: "Test Kitchen", address: "100 E Atlantic Ave" })).toBe(
      "https://www.google.com/maps/search/?api=1&query=Test%20Kitchen%2C%20100%20E%20Atlantic%20Ave",
    );
    expect(mapsUrl({ name: "Beach" })).toContain("Delray%20Beach%2C%20FL");
  });
});

describe("concierge domain", () => {
  it("accepts requests from justaskmadison.com and the main site only", async () => {
    const { allowedOrigin } = await import("../src/server/pax/security");
    const req = (origin?: string) => new Request("https://www.pbrealestatepros.com/api/pax/chat", { method: "POST", headers: origin ? { origin } : {} });
    process.env.NEXT_PUBLIC_SITE_URL = "https://www.pbrealestatepros.com";
    expect(allowedOrigin(req("https://www.pbrealestatepros.com"))).toBe(true);
    expect(allowedOrigin(req("https://justaskmadison.com"))).toBe(true);
    expect(allowedOrigin(req("https://evil.example"))).toBe(false);
    expect(allowedOrigin(req())).toBe(false);
  });
});

describe("concierge reply limits", () => {
  it("saves every recommended place in one tool call", async () => {
    const state = newState("c9");
    const tools = conciergeTools(state);
    const result = await tools.save_place.execute!({ places: [
      { name: "Test Kitchen", city: "Delray Beach" },
      { name: "Sample Bistro", city: "Boca Raton" },
    ] }, {} as never);
    expect(result).toEqual({ saved: 2 });
    expect(state.concierge?.places?.map((p) => p.name)).toEqual(["Test Kitchen", "Sample Bistro"]);
  });

  it("tells a busy AI service apart from a broken one", async () => {
    const { AiServiceError } = await import("../src/server/pax/agent");
    expect(new AiServiceError(Object.assign(new Error("rate_limit_error"), { statusCode: 429 })).busy).toBe(true);
    expect(new AiServiceError(new Error("Overloaded")).busy).toBe(true);
    expect(new AiServiceError(new Error("invalid request")).busy).toBe(false);
  });
});
