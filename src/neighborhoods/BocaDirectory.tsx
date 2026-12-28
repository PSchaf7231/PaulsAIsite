import { ArrowUpRight } from "lucide-react";
import { communities, root } from "./catalog";
import { inventory } from "./feed";
import { IDX_DISCLAIMER } from "@/lib/idx";
import s from "./directory.module.css";

import { cards } from "./art";
import CardPhoto from "./CardPhoto";
const price = new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0});

const bocaCommunities = communities.filter(c => c.city === "Boca Raton");
export default async function BocaDirectory() {
  const batches = await Promise.all(bocaCommunities.map(c => inventory(c).catch(() => null)));
  return <BocaCards batches={batches}/>;
}

export function BocaCards({batches=[]}:{batches?:(Awaited<ReturnType<typeof inventory>>|null)[]}) {
  return <section id="neighborhoods" className={s.directory} aria-labelledby="boca-title">
    <span className="eyebrow">Community guides</span>
    <h2 id="boca-title">Explore Boca Raton communities</h2>
    <div className={s.grid}>
      {bocaCommunities.map((c,i) => {
        const label = cards[c.slug] ?? c.city;
        const homes = batches[i]?.listings;
        return <a href={root(c)} key={c.slug} className={s.card}>
          <CardPhoto slug={c.slug}/>
          <div className={s.copy}>
            <span>{label}</span>
            <h3>{c.name}</h3>
            <p>{!homes ? "View community guide" : homes.length ?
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
