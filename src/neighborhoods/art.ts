export const cards: Record<string, string> = {
  lotus: "Contemporary homes",
  "boca-bridges": "Clubhouse & lakes",
  "lotus-palm": "Courts & pools",
  "lotus-edge": "Newer homes",
  "the-oaks": "Gated estates",
  "woodfield-country-club": "Membership required",
  "the-sanctuary": "Marina & waterfront",
  "royal-palm-yacht-and-country-club": "Optional club membership",
};
export function artwork(slug: string, width: 640 | 1440 = 1440) {
  return cards[slug] ? `/images/neighborhoods/${slug}-${width}.webp` : "/images/hero-palm-beach-dusk.webp";
}
