import { Suspense } from "react";
import BocaDirectory, { BocaCards } from "@/neighborhoods/BocaDirectory";
import ListingDisclosure from "@/components/listing-disclosure";
import { sparkConfigured } from "@/server/listings/spark";
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { communities,communityFaqs } from '@/lib/communities';
import { pageMetadata,faqSchema,jsonLd } from '@/lib/seo';
import { listingsService } from '@/server/listings';
import ListingCard from '@/components/listing-card';
import CommunityPax from '@/components/community-pax';
export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props){const {slug}=await params;const c=communities.find(c=>c.slug===slug);return c?pageMetadata(`${c.name} Homes for Sale & Neighborhood Guide`,`Explore ${c.name} home-search ideas, pool-home criteria, schools, beaches, downtown, HOA and 55+ questions with Paul Schafranick.`,`/communities/${slug}`):{title:'Community not found'};}
export default async function Community({params}:Props){const {slug}=await params;const c=communities.find(c=>c.slug===slug);if(!c)notFound();const listings=await listingsService().search({city:c.name}),faqs=communityFaqs(c);
 return <article className="container section"><div className="breadcrumbs"><Link href="/communities">Neighborhoods</Link><span>/ {c.name}</span></div><h1>{c.name} homes and neighborhood guide</h1><div className="neighborhood-copy"><p>{c.description}</p></div>{slug==="boca-raton"&&<Suspense fallback={<BocaCards/>}><BocaDirectory/></Suspense>}<div className="neighborhood-copy"><h2>Downtown and everyday life</h2><p>{c.downtown}</p><h2>Beaches and outdoor plans</h2><p>{c.beaches}</p><h2>Schools</h2><p>{c.schools}</p><h2>HOA and 55+ communities</h2><p>{c.associations}</p><ul>{c.considerations.map(text=><li key={text}>{text}</li>)}</ul></div><h2>Explore {c.name} properties</h2>{!sparkConfigured()&&<p className="notice">Five fictional sample listings power this preview. These are not available homes.</p>}{listings.length?<div className="listing-grid">{listings.map(l=><ListingCard key={l.id} listing={l}/>)}</div>:<p>No matching properties are currently available here. Madison can save your criteria, or Paul can help with the search.</p>}<ListingDisclosure live={sparkConfigured()} checkedAt={listings[0]?.checkedAt||new Date().toISOString()}/><div className="actions"><Link className="btn outline" href={`/listings?city=${encodeURIComponent(c.name)}`}>Explore properties in {c.name}</Link></div><section className="section"><h2>Plan your {c.name} search with Madison</h2><CommunityPax area={c.name}/></section><section className="neighborhood-copy"><h2>Frequently asked questions</h2>{faqs.map(f=><div key={f.question}><h3>{f.question}</h3><p>{f.answer}</p></div>)}<h2>Verify address-specific information</h2><p><a href="https://www.palmbeachschools.org/">School District of Palm Beach County</a> · <a href="https://www.pbcgov.org/papa/">Palm Beach County Property Appraiser</a> · <a href="https://discover.pbcgov.org/parks/">Palm Beach County Parks</a> · <a href="https://msc.fema.gov/portal/home">FEMA flood maps</a></p></section><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(faqSchema(faqs))}}/></article>;
}
