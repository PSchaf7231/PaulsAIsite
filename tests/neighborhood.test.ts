import { bocaBridges } from "../src/neighborhoods/boca-bridges";
import { communities, pages, root } from "../src/neighborhoods/catalog";
import { expect, it } from "vitest";
import { matches } from "../src/neighborhoods/feed";
import { lotus } from "../src/neighborhoods/lotus";
import type { Listing } from "../src/lib/listings";

it("keeps the original Lotus separate from other homes sharing its ZIP", () => {
  const row = {
    address: "1 TETON RIVER Rd.",
    city: "Boca Raton",
    postalCode: "33496",
    price: 1,
    attribution: "fixture",
    source: "BEACHESMLS",
    status: "ACTIVE",
    type: "SALE",
    propertyType: "HOUSE",
    isSample: false,
  } as Listing;
  expect(matches(row, lotus)).toBe(true);
  for (const changes of [
    { address: "1 Dulcetto Court" },
    { address: "1 Teton River Road Extension" },
    { postalCode: "33434" },
    { type: "RENT" as const },
    { status: "PENDING" },
    { isSample: true },
    { attribution: null },
  ])
    expect(matches({ ...row, ...changes }, lotus)).toBe(false);
});

it("separates Boca Bridges from Lotus within 33496 and registers unique pages", () => {
  const row = {
    address: "1 Ludovica LN.", city: "Boca Raton", postalCode: "33496",
    price: 1, attribution: "fixture", source: "BEACHESMLS",
    status: "ACTIVE", type: "SALE", propertyType: "HOUSE", isSample: false,
  } as Listing;
  const streets = [
    "Abruzzo Ave", "Benedetta Pl", "Biaggio Rd", "Brulee Breeze Way",
    "Cappuccino Way", "Carretto Ct", "Chauvet Way", "Chianti Classico Ter",
    "Dulcetto Ct", "Espresso Mnr", "Fiano Pl", "Ludovica Ln", "Macchiato Ave",
    "Ponte Chiasso Dr", "Ristretto Trl", "Rosella Rd", "Santaluce Mnr", "Vescovato Way",
  ];
  for (const street of streets)
    expect(matches({...row,address:"1 "+street+"."}, bocaBridges),street).toBe(true);
  for (const street of ["Coral Cove Way", "Sauvignon Parkway", "Matisse Drive",
    "Pierre Circle", "Beaujolais Avenue", "Middlebrook Way", "Grand Estates Way", "Cadena Drive"])
    expect(matches({...row,address:"1 "+street}, bocaBridges),street).toBe(false);
  expect(matches(row, bocaBridges)).toBe(true);
  expect(matches(row, lotus)).toBe(false);
  expect(matches({...row, address:"1 Teton River Road"}, bocaBridges)).toBe(false);
  expect(matches({...row, city:"Delray Beach"}, bocaBridges)).toBe(false);
  expect(matches({...row, address:"1 Ludovica Lane Extension"}, bocaBridges)).toBe(false);
  expect(pages.filter(path => path.startsWith(root(bocaBridges)))).toHaveLength(8);
  expect(new Set(pages).size).toBe(pages.length);
});

it("registers eight Boca neighborhoods with distinct routes and isolated home matches", () => {
  expect(communities).toHaveLength(8);
  expect(pages).toHaveLength(64);
  const examples = [
    ["lotus","Laurel Falls Drive"], ["boca-bridges","Dulcetto Ct"],
    ["lotus-palm","Bandon Dunes Rd"], ["lotus-edge","Tulip Leaf Ct"],
    ["the-oaks","Middlebrook Way"], ["woodfield-country-club","W Regency Circle"],
    ["the-sanctuary","Ibis Point Cir"], ["royal-palm-yacht-and-country-club","Sabal Palm Drive"],
  ];
  const row = { city:"Boca Raton", source:"BEACHESMLS", price:1, attribution:"fixture",
    type:"SALE", propertyType:"HOUSE", status:"ACTIVE", isSample:false } as Listing;
  for (const [slug,street] of examples) {
    const c = communities.find(x => x.slug === slug)!;
    const listing = {...row,address:"1 "+street,postalCode:c.zip,subdivision:"Regents Square"};
    expect(communities.filter(x=>matches(listing,x))).toEqual([c]);
  }
  const club = communities.find(x=>x.slug==="woodfield-country-club")!;
  const town = {...row,address:"1 NW 39th Way",postalCode:club.zip,propertyType:"TOWNHOUSE",subdivision:"Cambridge Park"};
  expect(matches(town,club)).toBe(true);
  expect(matches({...town,propertyType:"VILLA"},club)).toBe(true);
  expect(matches({...town,subdivision:undefined},club)).toBe(false);
  expect(matches({...town,address:"1 Windsor Pl",subdivision:"Woodfield Hunt Club II"},club)).toBe(false);
});
