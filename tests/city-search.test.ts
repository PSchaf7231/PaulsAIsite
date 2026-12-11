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
 expect(initialListingFilters({utm_source:'facebook'})).toEqual({type:'SALE',minPrice:750000,maxPrice:9999999,sort:'price-asc'});
 expect(initialListingFilters({sort:'price-desc'})).toMatchObject({type:'SALE',minPrice:750000,sort:'price-desc'});
 expect(initialListingFilters({all:'1'})).toEqual({});expect(initialListingFilters({q:'rent in Boca'})).toEqual({});
 expect(initialListingFilters({type:'RENT'})).toEqual({type:'RENT'});
});
