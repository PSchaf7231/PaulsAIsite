export const cards: Record<string, [string, string]> = {
  lotus: ["Contemporary homes", "coastal-home.webp"],
  "boca-bridges": ["Clubhouse & lakes", "hero-palm-beach-dusk.webp"],
  "lotus-palm": ["Courts & pools", "communities/boca-raton.jpg"],
  "lotus-edge": ["Newer homes", "hero-glass-jupiter.webp"],
  "the-oaks": ["Gated estates", "communities/palm-beach-gardens.jpg"],
  "woodfield-country-club": ["Membership required", "communities/west-palm-beach.jpg"],
  "the-sanctuary": ["Marina & waterfront", "communities/jupiter.webp"],
  "royal-palm-yacht-and-country-club": ["Optional club membership", "communities/palm-beach.jpg"],
};
export function artwork(slug:string) {
  return "/images/" + (cards[slug]?.[1] ?? "hero-palm-beach-dusk.webp");
}
