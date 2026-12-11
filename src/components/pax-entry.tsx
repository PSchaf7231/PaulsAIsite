'use client';
import {useRouter} from 'next/navigation';
import { useState,useTransition } from 'react';
import { usePax } from './pax-panel';
import { findTown } from '@/lib/search-cities';
export default function PaxEntry({title,placeholder,chips=[],initial='',search=false,seller=false}:{title:string;placeholder:string;chips?:string[];initial?:string;search?:boolean;seller?:boolean}){
 const [pending,startTransition]=useTransition();
 const [value,setValue]=useState(initial);const open=usePax(),router=useRouter();
 function submit(text:string){
  if(seller){
   // The embedded Anam widget cannot accept an initial message.
   const section=document.getElementById('lead-form');
   const intent=section?.querySelector<HTMLSelectElement>('select[name="intent"]');
   const message=section?.querySelector<HTMLTextAreaElement>('textarea[name="message"]');
   if(section&&intent&&message){
    intent.value='Selling';
    message.value=text||placeholder;
    section.scrollIntoView({block:'start'});
    message.focus({preventScroll:true});
    return;
   }
  }
  if(search){const params=new URLSearchParams(window.location.pathname==='/listings'?window.location.search:'');params.set('q',text);params.delete('page');if(findTown(text)){params.delete('city');params.delete('postalCode');params.delete('text');}startTransition(()=>router.push(`/listings?${params}`));}else open(text);}
 return <section className="pax-entry data-panel" aria-label={title}><div className="pax-entry-title"><span aria-hidden="true">✦</span><h2>{title}</h2></div><form onSubmit={e=>{e.preventDefault();if(seller||value.trim())submit(value.trim());}}><label><span className="sr-only">{title}</span><input value={value} onChange={e=>setValue(e.target.value)} placeholder={placeholder} maxLength={seller?600:2000} required={!seller}/></label><button className="btn" type="submit" disabled={pending}>{pending?"Finding homes…":"Ask Madison"}</button></form>{pending&&<p role="status">Searching for matching homes…</p>}{chips.length>0&&<div className="pax-entry-chips">{chips.map(text=><button key={text} onClick={()=>submit(text)}>{text}</button>)}</div>}</section>;
}
