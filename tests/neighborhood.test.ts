import { bocaBridges } from "../src/neighborhoods/boca-bridges";
import { pages, root } from "../src/neighborhoods/catalog";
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
    { address: "1 Laurel Falls Drive" },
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
