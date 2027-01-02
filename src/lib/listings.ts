import {priceFloor} from './search-prices';
import {parseTextQuery,textQueryMatches,exactStreetMatch} from "./text-search";
export type ListingType = "SALE" | "RENT" | "COMMERCIAL";
export type Listing = {
 listedAt?:string;mlsNumber?:string;office?:string;updatedAt?:string;checkedAt?:string;missingFields?:string[];
 propertyType?:string; verifiedAmenities?:Record<string,boolean>;
 id: string; slug: string; title: string; address: string; city: string; postalCode: string;
 price: number; beds: number; baths: number; sqft: number; latitude: number|null; longitude: number|null;
 type: ListingType; status: string; description: string; features: string[]; source: string;
 attribution: string | null; isSample: boolean; photos: { url: string; alt: string; position: number }[];
};
export type ListingFilters = { city?: string; areas?:string[];mustHaves?:string[];pool?:boolean;waterfront?:boolean;noHoa?:boolean;garage?:boolean;propertyType?:string;baths?:number; type?: ListingType; minPrice?: number; maxPrice?: number; beds?: number; sort?: "price-asc" | "price-desc" | "newest"; postalCode?:string; text?:string };
export function eligibleListing(listing:Listing){return listing.type!=="COMMERCIAL"&&listing.price>=priceFloor[listing.type];}
// Typed address/ZIP/MLS search words. State and country words are dropped because they are not stored per listing.
export function searchTokens(text:string){return text.toLowerCase().replace(/[^a-z0-9\- ]+/g," ").split(/\s+/).filter(t=>t&&t!=="-"&&!["fl","florida","usa","us","unit","apt","#"].includes(t)).slice(0,8);}
function textMatches(l:Listing,text:string){return textQueryMatches(l,parseTextQuery(text));}
export function filterListings(listings: Listing[], filters: ListingFilters = {}) {
 const result = listings.filter(l => eligibleListing(l) && l.status === "ACTIVE" && (!filters.propertyType || l.propertyType === filters.propertyType) && (!filters.city || l.city === filters.city)&&(!filters.areas?.length||filters.areas.includes(l.city)) && (!filters.type || l.type === filters.type) && (filters.minPrice == null || l.price >= filters.minPrice) && (filters.maxPrice == null || l.price <= filters.maxPrice) && (filters.beds == null || (!l.missingFields?.includes("beds")&&l.beds >= filters.beds))&&(filters.baths==null||(!l.missingFields?.includes("baths")&&l.baths>=filters.baths)) && (!filters.pool || l.verifiedAmenities?.pool) && (!filters.waterfront || l.verifiedAmenities?.waterfront) && (!filters.noHoa||l.verifiedAmenities?.["no hoa"])&&(!filters.garage || l.verifiedAmenities?.garage)&&(!filters.postalCode||l.postalCode.startsWith(filters.postalCode))&&(!filters.text||textMatches(l,filters.text)));
 if (filters.sort==="newest") result.sort((a,b)=>(b.listedAt||"").localeCompare(a.listedAt||""));
 else if (filters.sort) result.sort((a,b) => filters.sort === "price-desc" ? b.price-a.price : a.price-b.price);
 // Typed street addresses: homes on exactly the typed street come first.
 if (filters.text){const q=parseTextQuery(filters.text);if(q.kind==="address")result.sort((a,b)=>Number(exactStreetMatch(b.address,q))-Number(exactStreetMatch(a.address,q)));}
 return result;
}
export const money = (value: number) => new Intl.NumberFormat("en-US", {style:"currency",currency:"USD",maximumFractionDigits:0}).format(value);
export const listingPrice = (listing: Listing) => money(listing.price) + (listing.type === "RENT" ? " / month" : "");

export function listingFact(listing:Listing,field:'beds'|'baths'|'sqft'){return listing.missingFields?.includes(field)?'—':listing[field].toLocaleString('en-US');}
// "1 bed", "3 beds", "1 bath", "2.5 baths"; a missing value shows a dash.
export function listingFactLabel(listing:Listing,field:'beds'|'baths'){
 const value=listingFact(listing,field),one=field==='beds'?'bed':'bath';
 return `${value} ${listing[field]===1&&value!=='—'?one:`${one}s`}`;
}
