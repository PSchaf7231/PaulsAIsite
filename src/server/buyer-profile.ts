import { eligibleBuyer } from "./buyer-access";
import type { PaxState } from "@/lib/pax";
import { preferences, type BuyerProfile } from "@/buyer/profile";
import { searchCities } from "@/lib/search-cities";

// Only send display data to the browser. The storage key is not a credential.
export function buyerProfile(state: PaxState | null): BuyerProfile | null {
  if (!state?.lead || !eligibleBuyer(state)) return null;
  const { area, beds, maxPrice } = state.preferences;
  const search = preferences.parse({
    city: searchCities.find(c => c.toLowerCase() === area?.toLowerCase()) ?? "Boca Raton",
    beds: beds && Number.isInteger(beds) && beds >= 1 && beds <= 6 ? beds : 3,
    budget: maxPrice && maxPrice >= 11000 && maxPrice <= 90000000
      ? Math.floor(maxPrice * 10 / 11) : 750000,
    move: "Flexible Move-In",
    hoa: "Flexible HOA",
  });
  return {
    id: state.lead.id,
    firstName: state.lead.name?.trim().split(/\s+/)[0] || "there",
    search,
  };
}
