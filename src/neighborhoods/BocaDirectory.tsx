import { ArrowUpRight } from "lucide-react";
import { communities, root } from "./catalog";
import { inventory } from "./feed";
import { IDX_DISCLAIMER } from "@/lib/idx";
import s from "./directory.module.css";

import { cards, artwork } from "./art";
import CardPhoto from "./CardPhoto";
const price = new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0});

const neighborhoods = communities.filter(c => c.city === "Boca Raton");
export default async function BocaDirectory() {
  const batches = await Promise.all(neighborhoods.map(c => inventory(c).catch(() => null)));
  return <BocaCards batches={batches}/>;
}

export function BocaCards({batches=[]}:{batches?:(Awaited<ReturnType<typeof inventory>>|null)[]}) {
  return <section id="neighborhoods" className={s.directory} aria-labelledby="boca-title">
    <span className="eyebrow">Neighborhood guides</span>
    <h2 id="boca-title">Explore Boca Raton neighborhoods</h2>
    <div className={s.grid}>
      {neighborhoods.map((c,i) => {
        const label = cards[c.slug]?.[0] ?? c.city;
        const homes = batches[i]?.listings;
        const featured = homes?.find(h => h.photos[0]?.url && h.office);
        return <a href={root(c)} key={c.slug} className={s.card}>
          <CardPhoto key={featured?.id ?? c.slug} src={featured?.photos[0].url} office={featured?.office} fallback={artwork(c.slug)}/>
          <div className={s.copy}>
            <span>{label}</span>
            <h3>{c.name}</h3>
            <p>{!homes ? "View neighborhood guide" : homes.length ?
              homes.length+(homes.length===1 ? " home" : " homes")+" · From "+price.format(Math.min(...homes.map(h=>h.price))) :
              "No active matches"}</p>
            <b aria-hidden="true"><ArrowUpRight size={17}/></b>
          </div>
        </a>;
      })}
    </div>
    {batches.some(Boolean) && <small>BeachesMLS · Checked {new Date(Math.min(...batches.flatMap(b => b ? [Date.parse(b.checkedAt)] : []))).toLocaleString("en-US",{timeZone:"America/New_York"})} ET. {IDX_DISCLAIMER}</small>}
  </section>;
}
