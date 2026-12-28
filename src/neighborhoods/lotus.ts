export type Community = {
  name: string;
  slug: string;
  city: string;
  zip: string;
  streets: string[];
  requireStreetOnSpark?: boolean;
  featuredStreet: string;
  subdivisions: string[];
  source: string;
  sourceLabel?: string;
  intro: string;
  guide: string[];
  amenities: [string, string][];
  post: { slug: string; title: string; paragraphs: string[] };
};
export const lotus: Community = {
  name: "Lotus",
  slug: "lotus",
  city: "Boca Raton",
  zip: "33496",
  source: "https://www.bocaratonrealestate.com/lotus/",
  featuredStreet: "wandering wave",
  // Exact ZIP-scoped street variants verified against the linked Lotus inventory.
  streets: [
    "teton river road",
    "teton river rd",
    "rainbow fls trail",
    "rainbow falls trail",
    "rainbow fls trl",
    "rainbow falls trl",
    "wandering wave avenue",
    "wandering wave ave",
    "sparkling river road",
    "sparkling river rd",
    "new river falls",
    "new river fls",
    "skyward street",
    "skyward st",
    "aquavera way",
    "paradise bay avenue",
    "paradise bay ave",
  ],
  subdivisions: [
    "Lotus",
    "LOTUS",
    "LOTUS BOCA RATON",
    "Lotus Boca Raton",
    "BRIDGES MIZNER PUD BRIDGES SOUTH PLAT SIX",
    "BRIDGES MIZNER PUD BRIDGES SOUTH PLAT SEVEN",
  ],
  intro:
    "A gated neighborhood of contemporary single-family homes along Lyons Road in West Boca Raton.",
  guide: [
    "Where is Lotus?",
    "The entrance is on Lyons Road between Clint Moore Road and Atlantic Avenue. For a showing, confirm guest access with your agent before driving to 8190 Paradise Bay Avenue.",
    "What comes with the home?",
    "GL Homes built Lotus around a shared clubhouse. Residents have access to the pools and courts through the association. Ask for the current dues schedule and check which services carry separate charges.",
    "How do I identify the original Lotus?",
    "Look for Boca Raton ZIP code 33496 and confirm the subdivision with the listing agent. Similar community names can turn up in a broad search.",
  ],
  amenities: [
    [
      "The clubhouse",
      "Ask to walk through the clubhouse during your tour. Check the café schedule and which dining charges are separate from dues.",
    ],
    [
      "Pools & open space",
      "Visit the pool deck and covered playground. Walk the route from the house to see how long it takes and where you’ll find shade.",
    ],
    [
      "Racquet sports",
      "Lighted tennis and pickleball courts allow evening play. Ask how reservations work and whether lessons cost extra.",
    ],
  ],
  post: {
    slug: "comparing-lots",
    title: "Two Lotus homes, one layout. Which lot works better?",
    paragraphs: [
      "Before you compare finishes, stand at the back door of each home. Take a photo facing the yard from the same spot. Look at the view from a seated position, too. A wall or hedge that disappears when you stand may fill the view from the breakfast table.",
      "Try a second visit at the hour you expect to use the patio. Note how much of the seating area is shaded, where neighboring windows face and whether you hear activity from the courts or Lyons Road.",
      "For a home near the clubhouse, walk there from the front door. A short distance on a map can feel quite different once you follow the actual sidewalks.",
      "Finally, compare closed sales with similar lot positions, pools and living areas. Ask for the survey and association guidelines before assigning value to a future patio or pool. An asking price alone won’t tell you what buyers paid for that view.",
    ],
  },
};
