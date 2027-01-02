import { describe, it, expect } from "vitest";
import { filterListings, listingPrice, type Listing } from "../src/lib/listings";
import samples from "../src/lib/sample-listings.json";
const listings = samples as Listing[];
describe("Property browsing",()=>{
 it("combines city, purchase type, bedrooms and inclusive budget",()=>{
  expect(filterListings(listings,{city:"Delray Beach",type:"SALE",beds:3,minPrice:585000,maxPrice:600000}).map(l=>l.slug)).toEqual(["delray-courtyard"]);
  expect(filterListings(listings,{city:"Delray Beach",maxPrice:584999})).toHaveLength(0);
 });
 it("separates monthly rentals from sale inventory",()=>{
  const rentals=filterListings([...listings,{...listings[3],price:3500}],{type:"RENT"});
  expect(rentals).toHaveLength(2);expect(listingPrice(rentals[1])).toBe("$3,500 / month");
  expect(filterListings(listings,{type:"SALE"})).toHaveLength(3);
 });
 it("excludes inactive listings and does not mutate the source",()=>{
  const source=[{...listings[0],status:"SOLD"},...listings.slice(1)];
  const before=JSON.stringify(source);const result=filterListings(source,{sort:"price-desc"});
  expect(result).toHaveLength(3);expect(result[0].price).toBe(925000);expect(JSON.stringify(source)).toBe(before);
 });
 it("returns no matches for incompatible filters",()=>{expect(filterListings(listings,{type:"COMMERCIAL",beds:3})).toEqual([])});
 it("has five distinct, explicitly fictional samples with valid map coordinates",()=>{
  expect(new Set(listings.map(l=>l.slug)).size).toBe(5);
  listings.forEach(l=>{expect(l.isSample).toBe(true);expect(l.latitude).toBeGreaterThan(26);expect(l.latitude).toBeLessThan(27.5);expect(l.longitude).toBeLessThan(-79);expect(l.photos.length).toBeGreaterThan(0)});
 });
});

it.each([["SALE",400000],["RENT",2000]] as const)("enforces the %s floor even with a low URL minimum",(type,floor)=>{
 const homes=[floor-1,floor,floor+1].map(price=>({...listings[0],type,price}));
 expect(filterListings(homes,{minPrice:1}).map(l=>l.price)).toEqual([floor,floor+1]);
});
it("keeps both endpoints of the selected range",()=>{
 const homes=[499999,500000,585000,700000,700001].map(price=>({...listings[0],price}));
 expect(filterListings(homes,{minPrice:500000,maxPrice:700000}).map(l=>l.price)).toEqual([500000,585000,700000]);
});

it("requires verified No HOA data when that feature is selected",()=>{
 const homes=[undefined,false,true].map(value=>({...listings[0],verifiedAmenities:value===undefined?{} as Record<string,boolean>:{"no hoa":value}}));
 expect(filterListings(homes,{noHoa:true})).toEqual([homes[2]]);
});
