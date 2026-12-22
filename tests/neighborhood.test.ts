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
