import type { Community } from "./lotus";

export const bocaBridges: Community = {
  name: "Boca Bridges",
  slug: "boca-bridges",
  city: "Boca Raton",
  zip: "33496",
  source: "https://www.grsmgt.com/association/boca-bridges/",
  featuredStreet: "brulee breeze",
  // The synchronized feed has street addresses but no subdivision field.
  requireStreetOnSpark: true,
  streets: [
    "abruzzo avenue", "abruzzo ave",
    "benedetta place", "benedetta pl",
    "biaggio road", "biaggio rd",
    "brulee breeze way",
    "cappuccino way",
    "carretto court", "carretto ct",
    "chauvet way",
    "chianti classico terrace", "chianti classico ter",
    "dulcetto court", "dulcetto ct",
    "espresso manor", "espresso mnr",
    "fiano place", "fiano pl",
    "ludovica lane", "ludovica ln",
    "macchiato avenue", "macchiato ave",
    "ponte chiasso drive", "ponte chiasso dr",
    "ristretto trail", "ristretto trl",
    "rosella road", "rosella rd",
    "santaluce manor", "santaluce mnr",
    "vescovato way",
  ],
  // Spark can report a legal plat in place of the marketing name.
  subdivisions: [
    "Boca Bridges", "BOCA BRIDGES", "boca bridges",
    ...["ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT"]
      .map(number => "HYDER AGR PUD SOUTH PLAT " + number),
  ],
  sourceLabel: "Visit the Boca Bridges HOA management page",
  intro: "Explore single-family homes for sale in Boca Bridges, a gated community in West Boca Raton with lake views, clubhouse dining and racquet sports.",
  guide: [
    "Where is Boca Bridges?",
    "Boca Bridges is west of Lyons Road in West Boca Raton, just south of Seven Bridges in Delray Beach.",
    "What should I compare on a tour?",
    "GL Homes built both single-story and two-story homes here. Look at how the main living space opens to the patio, how much privacy the yard offers and how far you’d walk to the clubhouse.",
    "Where can I check HOA details?",
    "Contact the association directly for current dues, what they cover, community rules and any upcoming assessments.",
  ],
  amenities: [
    ["Clubhouse", "Meet friends for a poolside meal or fit a workout into your day at the fitness center."],
    ["Pools and play areas", "Choose between the lap pool and the resort pool, with a water play area and shaded playground nearby."],
    ["Racquet sports", "Lighted tennis and pickleball courts make evening play an option."],
  ],
  post: {
    slug: "lakefront-home-tour",
    title: "Touring a lakefront home in Boca Bridges? Start at the kitchen island",
    paragraphs: [
      "A listing photo taken at the edge of a pool can show a wide stretch of water. From inside the home, the spa wall, landscaping or a covered patio may change that view. Start at the kitchen island and look out through the glass. Then sit where the breakfast table would go.",
      "For a second look, visit in the late afternoon. Check where the sun falls across the covered seating area and whether the windows of homes across the lake face your patio. Take the same two photos at each showing, with permission.",
      "Ask Paul for recent closed sales with a similar floor plan and lake exposure. Separate the value of a finished pool, outdoor kitchen and interior upgrades from the price difference you attribute to the water.",
    ],
  },
};
