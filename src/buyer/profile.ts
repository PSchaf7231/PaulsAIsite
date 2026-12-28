import { z } from "zod";
import { searchCities } from "@/lib/search-cities";

export const themes = {
  coastal: { label: "Coastal Light", colors: ["#fff", "#c8e8e5", "#0b223b"] },
  sand: { label: "Warm Sand", colors: ["#fbf4e6", "#ebd5b1", "#563824"] },
  navy: { label: "Evening Navy", colors: ["#09192c", "#31506b", "#f3e4c6"] },
};
export const team = {
  Madison: {
    role: "Team Leader",
    image: "/buyer/madison.webp",
    topic: "Talk through your search and plan your next step with Paul.",
  },
  Claire: {
    role: "Neighborhoods & Lifestyle",
    image: "/buyer/claire.webp",
    topic:
      "Explore neighborhoods and what life there might feel like with Madison.",
  },
  Marcus: {
    role: "Numbers, HOA & Comps",
    image: "/buyer/marcus.webp",
    topic:
      "Talk through costs and HOA questions with Madison. Paul can verify comparable sales.",
  },
};
export const reasons = ["Price", "Area", "Size", "Condition"] as const;
export const seasons = [
  "Spring Move-In",
  "Summer Move-In",
  "Fall Move-In",
  "Winter Move-In",
  "Flexible Move-In",
] as const;
export const dues = ["Low HOA", "Flexible HOA"] as const;
export const preferences = z.object({
  city: z.string().refine((city) => searchCities.includes(city)),
  beds: z.coerce.number().int().min(1).max(6),
  budget: z.coerce.number().int().min(10000).max(90000000),
  move: z.enum(seasons),
  hoa: z.enum(dues),
});
export type Preferences = z.infer<typeof preferences>;
export const savedState = z.object({
  theme: z.enum(["coastal", "sand", "navy"]),
  concierge: z.enum(["Madison", "Claire", "Marcus"]),
  search: preferences,
  feedback: z.record(
    z.string(),
    z.union([
      z.literal("love"),
      z.object({ pass: z.enum(reasons).nullable() }),
    ]),
  ),
});
export type BuyerState = z.infer<typeof savedState>;

export interface BuyerProfile {
  id: string;
  firstName: string;
  emailSession?: boolean;
  search: Preferences;
}
export const jane: BuyerProfile = {
  id: "jane",
  firstName: "Jane",
  search: {
    city: "Boca Raton",
    beds: 3,
    budget: 700000,
    move: "Spring Move-In",
    hoa: "Low HOA",
  },
};
export function filtersFor({ city, beds, budget }: Preferences) {
  return {
    city,
    beds,
    type: "SALE" as const,
    minPrice: Math.round(budget * 0.9),
    maxPrice: Math.round(budget * 1.1),
  };
}
