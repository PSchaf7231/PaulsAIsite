'use client';
import {useState,useTransition} from 'react';
import {useRouter} from 'next/navigation';
import {priceRanges} from '@/lib/search-prices';
import {searchCities,findTown} from '@/lib/search-cities';

// Compact homepage hero search: one card that fits above the fold on desktop and phone.
export default function HeroSearch(){
 const router=useRouter();
 const [pending,startTransition]=useTransition();
 const [type,setType]=useState<'SALE'|'RENT'>('SALE');
 const [index,setIndex]=useState(0);
 const prices=priceRanges[type], range=prices[index];
 const [criteria,setCriteria]=useState('');
 function search(form:HTMLFormElement){
  const params=new URLSearchParams();
  for(const [k,v] of new FormData(form))if(typeof v==='string'&&v.trim())params.set(k,v.trim());
  params.delete("priceBand");
  const q=params.get('q');
  if(q&&findTown(q))params.delete('city');
  return params;
 }
 const more=new URLSearchParams(criteria);
 more.set('type',type);
 more.set('minPrice',String(range.min));
 if(range.max)more.set('maxPrice',String(range.max));else more.delete('maxPrice');
 return <><form className="hero-search" aria-label="Search Palm Beach County homes" action="/listings" onChange={e=>setCriteria(search(e.currentTarget).toString())} onSubmit={e=>{e.preventDefault();const params=search(e.currentTarget);startTransition(()=>router.push(`/listings?${params}`));}}>
  <input type="hidden" name="minPrice" value={range.min}/>
  {range.max && <input type="hidden" name="maxPrice" value={range.max}/>}
  <label className="hero-search-q"><span className="sr-only">Describe the home you want</span><input name="q" maxLength={2000} placeholder="Try a 3-bedroom pool home"/></label>
  <div className="hero-search-row">
   <label>City<select name="city" defaultValue=""><option value="">All cities</option>{searchCities.map(c=><option key={c}>{c}</option>)}</select></label>
   <label>Looking to<select name="type" value={type} onChange={e=>{setType(e.target.value==='RENT'?'RENT':'SALE');setIndex(0);}}><option value="SALE">Buy</option><option value="RENT">Rent</option></select></label>
   <label className="hero-price">Price<span className="price-choice"><select name="priceBand" aria-label="Price" value={index} onChange={e=>setIndex(Number(e.target.value))}>{prices.map((v,i)=><option value={i} key={v.label}>{v.label}</option>)}</select><span aria-hidden="true">{range.label.replace("–","–\u200b")}</span></span></label>
   <label>Beds<select name="beds" defaultValue=""><option value="">Any</option>{[1,2,3,4,5].map(n=><option value={n} key={n}>{n}+</option>)}</select></label>
   <label>Baths<select name="baths" defaultValue=""><option value="">Any</option>{[1,2,3,4,5].map(n=><option value={n} key={n}>{n}+</option>)}</select></label>
   <button className="hero-search-btn" type="submit" disabled={pending}>{pending?'Searching…':'Search'}</button>
  </div>
 </form>
 <a className="hero-more" href={`/listings?${more}#filters`}>More filters (pool, waterfront, HOA) →</a></>;
}
