import {filterListings,type Listing,type ListingFilters} from './listings';

export const featuredFilters={
 SALE:{type:'SALE',propertyType:'HOUSE',minPrice:1000000,maxPrice:3000000,sort:'newest'},
 RENT:{type:'RENT',minPrice:5000,maxPrice:15000,sort:'newest'}
} satisfies Record<'SALE'|'RENT',ListingFilters>;

export function featuredHomes(listings:Listing[],type:'SALE'|'RENT'){
 return filterListings(listings,featuredFilters[type]).filter(l=>!l.isSample).slice(0,6);
}
