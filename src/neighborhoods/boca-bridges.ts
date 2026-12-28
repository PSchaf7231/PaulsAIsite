import type { Community } from "./lotus";

export const bocaBridges: Community = {
  name: "Boca Bridges",
  slug: "boca-bridges",
  city: "Boca Raton",
  zip: "33496",
  source: "https://www.bocabridgessales.com/",
  featuredStreet: "brulee breeze",
  // The synchronized feed has street addresses but no subdivision field.
  // Verify coverage against current MLS inventory before publishing.
  streets: [
    "brulee breeze way",
    "cappuccino way",
    "ludovica lane", "ludovica ln",
    "coral cove way",
    "santaluce manor", "santaluce mnr",
    "ponte chiasso drive", "ponte chiasso dr",
  ],
  subdivisions: ["Boca Bridges"],
  intro: "Explore single-family homes in Boca Bridges, a gated GL Homes community on Lyons Road in West Boca Raton. Compare lake views, outdoor living spaces and the walk to the clubhouse.",
  guide: [
    "Where is the entrance to Boca Bridges?",
    "The community is on Lyons Road between Clint Moore Road and Atlantic Avenue. Ask your agent to arrange gate access and send the visitor entrance directions before you leave for a showing.",
    "Is Boca Bridges the same as The Bridges or Seven Bridges?",
    "They are separate communities. Boca Bridges has a Boca Raton address in ZIP code 33496. The Bridges and Seven Bridges are in Delray Beach. Check the association name on the listing and request the documents for the specific home.",
    "What should I ask about the HOA?",
    "Ask for the current budget, dues schedule, reserve information and any pending assessments. Request a breakdown of what you pay separately for landscaping, pool care, dining and guest use. A prior owner’s monthly expenses may differ from yours.",
  ],
  amenities: [
    ["Clubhouse dining", "Visit the clubhouse around the time you usually eat dinner. Ask about the restaurant schedule, guest reservations and any food and beverage minimum."],
    ["Pool and fitness", "Walk from the home to the pool deck and fitness center. Compare that trip with driving, and ask which classes require reservations or a separate fee."],
    ["Tennis and pickleball", "If you play after work, check the evening court schedule. Ask how far ahead residents can book, when leagues play and whether guests can join."],
  ],
  post: {
    slug: "lakefront-home-tour",
    title: "Touring a lakefront home in Boca Bridges? Start at the kitchen island",
    paragraphs: [
      "A listing photo taken at the edge of a pool can show a wide stretch of water. From inside the home, the spa wall, landscaping or a covered patio may change that view. Start at the kitchen island and look out through the glass. Then sit where the breakfast table would go.",
      "For a second look, visit in the late afternoon. Check where the sun falls across the covered seating area and whether the windows of homes across the lake face your patio. Take the same two photos at each showing, with permission.",
      "Before comparing prices, ask Paul for recent closed sales with a similar floor plan and lake exposure. Separate the value of a finished pool, outdoor kitchen and interior upgrades from the price difference you attribute to the water.",
      "If you plan to expand the deck, ask for the survey and association guidelines. Identify the lake maintenance easement and confirm what can be built before you include an addition in your plans.",
    ],
  },
};
