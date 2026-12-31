// Places Paul personally vouches for. Madison mentions these first when they fit
// what the guest asked for, and still checks the web for current hours and events.
// Add entries here; keep "why" short and in Paul's own words. Leave empty rather
// than guessing: an empty list just means Madison relies on live web search.
export type ConciergePick = {
  name: string;
  city: "Delray Beach" | "Boca Raton" | "Boynton Beach" | "Palm Beach" | "West Palm Beach" | "Other";
  kind: "dinner" | "happy hour" | "brunch" | "coffee" | "nightlife" | "live music" | "beach" | "activity" | "shopping";
  why: string;
  address?: string;
  phone?: string;
};

export const conciergePicks: ConciergePick[] = [];
