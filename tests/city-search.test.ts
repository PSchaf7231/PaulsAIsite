import {initialListingFilters} from '../src/lib/listing-query';
import {it,expect} from 'vitest';
import {listingQuerySchema,cityHomeSearchUrl} from '../src/lib/listing-query';
import {filterListings,type Listing} from '../src/lib/listings';
import samples from '../src/lib/sample-listings.json';
import {homePlaces} from '../src/lib/home-places';
it.each(homePlaces)('filters the $city tile without extra price or style limits',({city})=>{
 const url=new URL(cityHomeSearchUrl(city),'https://example.com');
 const filters=initialListingFilters(Object.fromEntries(url.searchParams));
 expect(filters).toEqual({city});
 const homes=homePlaces.map(place=>({...samples[0],city:place.city,price:500000,propertyType:'CONDO'} as Listing));
 expect(filterListings(homes,filters).map(l=>l.city)).toEqual([city]);
});
it('accepts canonical filters and rejects unsupported property styles',()=>{expect(listingQuerySchema.parse({type:'SALE',propertyType:'HOUSE'}).propertyType).toBe('HOUSE');expect(listingQuerySchema.safeParse({propertyType:'something-else'}).success).toBe(false);});

import {listingPageFilters} from '../src/lib/listing-query';
it('keeps the listing page and city-only links free of implicit filters',()=>{
 expect(listingPageFilters({})).toEqual({});
 expect(listingPageFilters({city:'Delray Beach'})).toEqual({city:'Delray Beach'});
 expect(listingPageFilters({type:'RENT',maxPrice:'5000'})).toEqual({type:'RENT',maxPrice:5000});
});

it('uses launch defaults even with campaign tags, while preserving explicit search and Reset',()=>{
 expect(initialListingFilters({utm_source:'facebook'})).toEqual({type:'SALE',minPrice:400000,sort:'price-asc'});
 expect(initialListingFilters({sort:'price-desc'})).toMatchObject({type:'SALE',minPrice:400000,sort:'price-desc'});
 expect(initialListingFilters({all:'1'})).toEqual({});expect(initialListingFilters({q:'rent in Boca'})).toEqual({});
 expect(initialListingFilters({type:'RENT'})).toEqual({type:'RENT'});
});

import {priceRanges} from '../src/lib/search-prices';
it('offers the homepage budgets in order with an open default and upper band',()=>{
 expect(priceRanges.SALE.map(p=>p.label)).toEqual(['$400k+','$400k–$500k','$500k–$700k','$700k–$800k','$800k–$1M','$1M–$1.5M','$1.5M–$3M','$3M–$5M','$5M–$8M','$8M–$10M','$10M+']);
 expect(priceRanges.RENT.map(p=>p.label)).toEqual(['$2,000+','$2,000–$2,500','$2,500–$3,500','$3,500–$5,000','$5,000+']);
 for(const bands of Object.values(priceRanges)){
  expect(bands[0].max).toBeUndefined();
  expect(bands[bands.length-1].max).toBeUndefined();
  bands.slice(1,-1).forEach((band,i)=>expect(band.max).toBe(bands[i+2].min));
 }
});

it('keeps the selected price on a native form submission before hydration',()=>{
 expect(initialListingFilters({priceBand:'2',type:'SALE',minPrice:'400000'})).toMatchObject({minPrice:500000,maxPrice:700000});
});

it('carries the luxury price ranges through native form submissions',()=>{
 for(const [i,min,max] of [[7,3000000,5000000],[8,5000000,8000000],[9,8000000,10000000],[10,10000000,undefined]] as const){
  expect(initialListingFilters({type:'SALE',priceBand:String(i)})).toMatchObject({minPrice:min,maxPrice:max});
 }
});
