import type { Community } from "./lotus";
import { lotusPalmFilters, lotusEdgeFilters, theOaksFilters, woodfieldFilters, sanctuaryFilters, royalPalmFilters } from "./filters";

export const boca: Community[] = [
  {
    ...lotusPalmFilters, city: "Boca Raton", zip: "33434", name: "Lotus Palm",
    slug: "lotus-palm", featuredStreet: "crystal downs",
    source: "https://www.grsmgt.com/association/lotus-palm-homeowners-association-inc/",
    sourceLabel: "Lotus Palm association management",
    intro: "Contemporary GL Homes residences east of Lyons Road pair open living spaces with a clubhouse, pools and a yoga garden.",
    guide: [
      "Which Lotus community is this?", "Lotus Palm sits east of Lyons Road near Glades Road. Lotus Edge is across Lyons, and the original Lotus is farther north.",
      "What should I look for on a tour?", "Compare the path from kitchen to patio and the amount of shade at the time you usually eat outdoors. Ask which outdoor features the owner added after closing.",
      "Where can I check association information?", "Contact the association manager for current services, dues and rules for the home you’re considering.",
    ],
    amenities: [
      ["Pool mornings", "Choose a lane for a swim or ease into the beach-entry pool."],
      ["Court time", "Tennis and pickleball courts share a racquet program with a pro shop."],
      ["A change of pace", "The yoga garden offers a quiet outdoor alternative to the indoor sports and fitness facilities."],
    ],
    post: {slug:"comparing-patios",title:"How much of a Lotus Palm patio will you actually use?",paragraphs:[
      "Stand under the covered part of the patio and picture your table with the chairs pulled out. Is there still a clear path from the sliding doors to the pool?",
      "Visit a second home at the same time of day and compare the shade. Ask for the survey before making plans for a larger outdoor kitchen."
    ]},
  },
  {
    ...lotusEdgeFilters, city:"Boca Raton", zip:"33434", name:"Lotus Edge",
    slug:"lotus-edge", featuredStreet:"tulip leaf",
    source:"https://www.glhomes.com/lotus-edge/", sourceLabel:"Explore Lotus Edge with GL Homes",
    intro:"West of Lyons Road near Glades Road, Lotus Edge brings contemporary single-family homes together with a racquet club and an extensive clubhouse.",
    guide:[
      "How does Lotus Edge differ from Lotus Palm?", "Lotus Edge is the newer of the two GL Homes communities. It sits west of Lyons Road and includes padel among its court sports.",
      "What comes with a particular home?", "Compare the written finish schedule with what you see on the tour. A model can feature different flooring, built-ins or pool packages.",
      "Where can I check availability?", "The homes displayed here come from MLS listings. Ask Paul to check builder releases and expected delivery dates separately.",
    ],
    amenities:[
      ["Racquet club","Try padel alongside tennis and pickleball, with a pro shop on site."],
      ["Pool and fitness","The clubhouse combines resort and lap pools with fitness and recovery spaces."],
      ["Room to play","An indoor sports complex, splash zone and shaded play area offer options in different weather."],
    ],
    post:{slug:"model-home-checklist",title:"From the Lotus Edge model to the home you buy",paragraphs:[
      "Pick three details you loved in the model. For each, ask whether it appears in the written specifications for the particular home you’re considering.",
      "Check the lot plan alongside the floor plan. Garage orientation, side setbacks and the position of the covered patio can change how the same layout feels."
    ]},
  },
  {
    ...theOaksFilters, city:"Boca Raton", zip:"33496", name:"The Oaks", slug:"the-oaks",
    featuredStreet:"circle pond", source:"https://theoaksatbocaraton.net/", sourceLabel:"The Oaks property owners association",
    intro:"In West Boca Raton, the streets of The Oaks curve around lakes and single-family estates. The clubhouse brings dining, tennis and fitness close to home.",
    guide:[
      "Where is The Oaks?", "The Oaks at Boca Raton sits north of Clint Moore Road between US 441 and Lyons Road.",
      "What makes the clubhouse different?", "The property owners association runs the amenities. Ask the association about current access and services before you buy.",
      "How do I compare estate homes?", "Look at the relationship between the pool, main living spaces and neighboring homes. A lake view can look very different from the breakfast table and the pool deck.",
    ],
    amenities:[
      ["The Oaks Social","Meet for a meal inside the clubhouse or on the patio."],
      ["Racquet sports","Lighted tennis courts and pickleball courts make it easy to plan a game around your day."],
      ["Pool and spa","The pool has space for swimming laps and relaxing in cabanas. Fitness studios and spa services are nearby."],
    ],
    post:{slug:"reading-a-lake-view",title:"Comparing lake views at The Oaks",paragraphs:[
      "Try looking down the length of a lake and then across a narrower bend. In each home, sit in the family room and notice how much of the opposite shore you see.",
      "Ask Paul for comparable sales with similar exposure and outdoor improvements. A renovated pool deck can account for part of a price difference you might otherwise attribute to the view."
    ]},
  },
  {
    ...woodfieldFilters, city:"Boca Raton", zip:"33496", name:"Woodfield Country Club",
    slug:"woodfield-country-club", featuredStreet:"coventry", requireSubdivision:true,
    propertyTypes:["HOUSE","TOWNHOUSE","VILLA"],
    source:"https://www.woodfield.org/membership",sourceLabel:"Woodfield membership information",
    intro:"Club membership is mandatory at Woodfield Country Club. Its twenty villages offer a choice of townhomes, villas and single-family estates around lakes and golf fairways.",
    guide:[
      "Does buying here require membership?", "Yes. Every homeowner must join Woodfield Country Club. Ask the club directly about current membership categories, costs and golf access.",
      "Where should I start looking?", "Consider Cambridge Park for townhomes. For a single-family home, compare several villages for lot size, views and proximity to club facilities.",
      "Is Woodfield Hunt Club included?", "Woodfield Hunt Club is a separate neighborhood. These listings focus on Woodfield Country Club.",
    ],
    amenities:[
      ["Golf","An 18-hole course winds through the community. Check playing privileges directly with the club."],
      ["Tennis and fitness","Clay courts, a fitness center and group classes give members several ways to stay active."],
      ["Dining and downtime","Members can choose among several dining venues, card rooms and spa services."],
    ],
    post:{slug:"choosing-a-village",title:"How to narrow down Woodfield’s twenty villages",paragraphs:[
      "Start with the home you want to care for. Tour a townhome in Cambridge Park and a detached house on the same day, then compare outdoor space, storage and garage access.",
      "Ask each village association which exterior tasks it handles. Review those answers alongside the country club’s membership information so you can distinguish the two responsibilities."
    ]},
  },
  {
    ...sanctuaryFilters, city:"Boca Raton", zip:"33431", name:"The Sanctuary",
    slug:"the-sanctuary", featuredStreet:"sanctuary", source:"https://www.thesanctuaryofbocaraton.com/",
    sourceLabel:"The Sanctuary homeowners association",
    intro:"The Sanctuary is a gated enclave of custom estates along the Intracoastal in East Boca Raton, with a community marina and a wildlife preserve.",
    guide:[
      "Where is The Sanctuary?", "It lies on the west bank of the Intracoastal Waterway, north of Spanish River Boulevard and south of Boca Marina.",
      "Does every home have a private dock?", "Dockage varies by property. Ask for the survey, dock dimensions and water depth for any home on your shortlist.",
      "Who manages marina access?", "Contact the homeowners association for current slip availability, rental terms and vessel restrictions.",
    ],
    amenities:[
      ["On the water","A community marina offers another option to investigate when a home lacks suitable private dockage."],
      ["The preserve","A protected wildlife area adds a natural backdrop to the neighborhood waterways."],
      ["Recreation","Tennis, pickleball and a playground offer ways to spend time away from the dock."],
    ],
    post:{slug:"dock-fit",title:"Will your boat fit at a home in The Sanctuary?",paragraphs:[
      "Bring the boat’s overall length, beam and draft, including the swim platform and any fixed extensions. Ask for the usable dock length and space for maneuvering.",
      "Have a marine professional check low-tide depth and the condition of the seawall and dock. If you plan to use the marina instead, confirm availability before relying on a slip."
    ]},
  },
  {
    ...royalPalmFilters, city:"Boca Raton", zip:"33432", name:"Royal Palm Yacht & Country Club",
    slug:"royal-palm-yacht-and-country-club", featuredStreet:"royal palm",
    source:"https://www.rpycc.org/",sourceLabel:"Visit Royal Palm Yacht & Country Club",
    intro:"In southeast Boca Raton, Royal Palm offers waterfront, golf-course and interior estates. The private club is separate from homeownership. Membership is optional and by invitation.",
    guide:[
      "Does a home purchase include club access?", "No. Membership is optional and by invitation. Contact the club directly about its selection process and access to golf, dining and marina facilities.",
      "How do the homesites differ?", "Compare the canals around the community’s islands, the open outlook of a fairway lot and the more enclosed garden setting of an interior property.",
      "What should boat owners confirm?", "Verify private dock permits, water depth and the navigation route for your vessel. Ask the club separately about marina access.",
    ],
    amenities:[
      ["Waterways","Canals connect the neighborhood’s islands to the Intracoastal Waterway."],
      ["Golf for members","The private club features a Jack Nicklaus Signature golf course."],
      ["Yacht club","Club members can inquire about marina services, athletics and dining privileges."],
    ],
    post:{slug:"water-or-fairway",title:"Waterfront or fairway at Royal Palm?",paragraphs:[
      "On a waterfront tour, look beyond the boat at the dock. Trace the route to open water and check the turning space, tide and exposure to passing traffic.",
      "On a fairway tour, compare the patio’s distance from play and the position of the cart path. Return at the time of day you’re most likely to sit outside."
    ]},
  },
];
