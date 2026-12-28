import { useState } from "react";
import MadisonBubble from "@/components/madison-bubble";
import bubble from "@/components/madison-pages.module.css";
import Head from "next/head";
import type { GetServerSideProps } from "next";
import { communities, sections, root } from "@/neighborhoods/catalog";
import type { Community } from "@/neighborhoods/lotus";
import { inventory, expanded } from "@/neighborhoods/feed";
import { siteUrl } from "@/lib/config";
import { IDX_DISCLAIMER } from "@/lib/idx";
import type { Listing } from "@/lib/listings";
import { artwork } from "@/neighborhoods/art";
import Scene from "@/neighborhoods/Scene";
import s from "@/neighborhoods/style.module.css";
type Props = {
  c: Pick<Community, "name" | "slug" | "city" | "intro" | "guide" | "amenities" | "post" | "source" | "sourceLabel">;
  k: string;
  url: string;
  homes: Listing[];
  detail: Listing | null;
  checked: string | null;
  count: number;
  median: number;
  preview: boolean;
};
export const getServerSideProps: GetServerSideProps<Props> = async ({
  params,
  res,
}) => {
  const [slug, ...parts] = params!.path as string[],
    c = communities.find((x) => x.slug === slug);
  if (!c) return { notFound: true };
  const k = parts.join("/"),
    single = parts.length === 2 && parts[0] === "homes";
  if (!single && !Object.hasOwn(sections(c), k)) return { notFound: true };
  const data =
    single || ["", "market", "homes"].includes(k)
      ? await inventory(c).catch(() => null)
      : null;
  const all = data?.listings ?? [],
    prices = all.map((h) => h.price).sort((a, b) => a - b),
    count = prices.length;
  const median = count
    ? (prices[Math.floor(count / 2)] + prices[Math.floor((count - 1) / 2)]) / 2
    : 0;
  let detail = single ? (all.find((h) => h.slug === parts[1]) ?? null) : null;
  if (single && !detail) {
    if (data) return { notFound: true };
    res.statusCode = 503;
  }
  if (detail) detail = await expanded(detail, c);
  const preferred =
    all.find(
      (h) =>
        h.photos.length && h.address.toLowerCase().includes(c.featuredStreet),
    ) || all.find((h) => h.photos.length);
  const ordered = preferred
    ? [preferred, ...all.filter((h) => h.id !== preferred.id)]
    : all;
  const homes =
    k === "homes" || !k
      ? ordered
          .slice(0, k ? undefined : 3)
          .map((h) => ({ ...h, photos: h.photos.slice(0, 1), description: "" }))
      : [];
  const { name, city, intro, guide, amenities, post, source, sourceLabel } = c;
  const url = siteUrl() + root(c) + (k ? "/" + k : "");
  return {
    props: JSON.parse(
      JSON.stringify({
        c: { name, slug, city, intro, guide, amenities, post, source, sourceLabel },
        k,
        url,
        homes,
        detail,
        median,
        count,
        checked: data?.checkedAt ?? null,
        preview: process.env.VERCEL_ENV !== "production",
      }),
    ),
  };
};
const money = (v: number) => "$" + v.toLocaleString("en-US");
export default function Page({
  c,
  k,
  url,
  homes,
  detail,
  median,
  count,
  checked,
  preview,
}: Props) {
  const [madisonOpen, setMadisonOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [buyer, setBuyer] = useState(false);
  const [status, setStatus] = useState("");
  const base = root(c),
    link = (path: string) => base + "/" + path,
    labels = sections(c);
  const title =
    detail?.address || labels[k] || "Listing temporarily unavailable";
  const full = k ? title + " | " + c.name + ", " + c.city : title;
  const description = detail
    ? detail.address + ", " + detail.city + " · " + money(detail.price)
    : k.startsWith("blog")
      ? title + " — " + c.post.paragraphs[0].slice(0, 110) + "…"
      : title + ". " + c.intro;
  const post = "blog/" + c.post.slug;
  const schema = {
    "@context": "https://schema.org",
    "@type": detail
      ? "RealEstateListing"
      : k === post
        ? "BlogPosting"
        : k === "contact"
          ? "ContactPage"
          : "WebPage",
    name: full,
    url,
    description,
    ...(detail
      ? {
          offers: {
            "@type": "Offer",
            price: detail.price,
            priceCurrency: "USD",
          },
        }
      : {}),
    ...(k === post ? { headline: title } : {}),
  };
  const stamp =
    checked &&
    new Date(checked).toLocaleString("en-US", {
      timeZone: "America/New_York",
      dateStyle: "medium",
      timeStyle: "short",
    }) + " ET";
  const nav = ["homes", "guide", "amenities", "market", "blog", "contact"];
  const credit = (h: Listing) => (
    <small>
      MLS® {h.mlsNumber} · {h.attribution}
      <br />
      Updated {h.updatedAt?.slice(0, 10)}
    </small>
  );
  const source = <a href={c.source}>{c.sourceLabel ?? "Community facts & amenity source"} ›</a>;
  const home = !k;
  return (
    <div className={s.site}>
      <Head>
        <title>{full}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content={description} />
        <link rel="canonical" href={url} />
        {preview && <meta name="robots" content="noindex" />}
        {Object.entries({
          title: full,
          url,
          description,
          type: k === post ? "article" : "website",
          ...(detail?.photos[0]
            ? { image: detail.photos[0].url }
            : {
                image: homes[0]?.photos[0]?.url || new URL(artwork(c.slug), url).href,
              }),
        }).map(([p, v]) => (
          <meta key={p} property={"og:" + p} content={v} />
        ))}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
          }}
        />
      </Head>
      <header>
        <a href={base} className={s.logo}>
          {c.name}
        </a>
        <button
          className={s.menu}
          aria-expanded={menu}
          aria-controls="sections"
          onClick={() => setMenu(!menu)}
        >
          {menu ? "Close" : "Menu"}
        </button>
        <nav id="sections" className={menu ? s.open : undefined}>
          {nav.map((n) => (
            <a
              key={n}
              aria-current={k === n ? "page" : undefined}
              href={link(n)}
            >
              {labels[n]}
            </a>
          ))}
        </nav>
        <a className={s.button} onClick={() => setMenu(false)} href="#reach">
          Call or Text Paul
        </a>
      </header>
      <main>
        {home ? (
          <div className={s.hero}>
            <div>
              <b><a href="/communities/boca-raton#neighborhoods">← {c.city} neighborhoods</a></b>
              <h1>{c.name}</h1>
              <p>{c.intro}</p>
              <a className={s.button} href={link("homes")}>
                Homes for sale &nbsp; ›
              </a>{" "}
              <a href={link("guide")}>Read the guide</a>
            </div>
            <Scene base={base} home={homes[0]} />
          </div>
        ) : (
          <section>
            <a href={base}>← {c.name}</a>
            <h1>{title}</h1>
          </section>
        )}
        {(home || k === "market") && (
          <section className={s.market}>
            <div>
              <b>Market snapshot</b>
              <h2>{c.name} today</h2>
            </div>
            {checked ? (
              <>
                <div>
                  Active homes<h3>{count}</h3>
                </div>
                <div>
                  Median asking price<h3>{count ? money(median) : "—"}</h3>
                </div>
                <small>
                  BeachesMLS · Matching listings
                  <br />
                  {stamp}
                </small>
              </>
            ) : (
              <p>
                The market report could not refresh.{" "}
                <a href="#reach">Ask for a current market report →</a>
              </p>
            )}
          </section>
        )}
        {k === "market" && (
          <section>
            <p>
              The median is the middle asking price among matching active
              listings, averaging the two middle prices for an even count. It
              does not measure closed sales. Homes with incomplete subdivision
              information may be excluded.
            </p>
            <a href={link("homes")}>See homes for sale →</a>
          </section>
        )}
        {(home || k === "homes") && (
          <section className={s.properties}>
            {home && (
              <>
                <b>On the market</b>
                <h2>Homes for sale</h2>
              </>
            )}
            <div className={s.grid}>
              {homes.map((h) => (
                <article key={h.id}>
                  <a href={link("homes/" + h.slug)}>
                    {h.photos[0] && (
                      <img
                        loading="lazy"
                        src={h.photos[0].url}
                        alt={h.address}
                      />
                    )}
                    <h3>{money(h.price)}</h3>
                    {h.address} ›
                  </a>
                  <p>
                    {[
                      h.beds && h.beds + " beds",
                      h.baths && h.baths + " baths",
                      h.sqft && h.sqft.toLocaleString("en-US") + " sq ft",
                    ]
                      .filter(Boolean)
                      .join("  ·  ")}
                  </p>
                  {credit(h)}
                </article>
              ))}
            </div>
            {!homes.length && (
              <p>
                {!checked
                  ? "The listing feed did not respond."
                  : !count
                    ? "No matching active homes at the last update."
                    : "Request the current list directly."}{" "}
                <a href={link("contact")}>Request listings →</a>
              </p>
            )}
            {home && homes.length > 0 && (
              <a href={link("homes")}>View all homes →</a>
            )}
          </section>
        )}
        {detail && (
          <section>
            <h2>{money(detail.price)}</h2>
            <p>
              {detail.city}, FL {detail.postalCode} ·{" "}
              {[
                [detail.beds, "beds"],
                [detail.baths, "baths"],
                [detail.sqft, "sq ft"],
              ]
                .filter(([v]) => v)
                .map((a) => a.join(" "))
                .join(" · ")}
            </p>
            {credit(detail)}
            <p>{detail.description}</p>
            <div className={s.grid}>
              {detail.photos.map((p) => (
                <img key={p.position} loading="lazy" src={p.url} alt={p.alt} />
              ))}
            </div>
            <a href="#reach">Ask about a showing →</a>
          </section>
        )}
        {k === "guide" && (
          <section className={s.guide}>
            {c.guide.map((v, i) =>
              i % 2 ? <p key={i}>{v}</p> : <h3 key={i}>{v}</h3>,
            )}
            {source}
          </section>
        )}
        {(home || k === "amenities") && (
          <section className={s.life}>
            {home && <h2>Life in {c.name}</h2>}
            <div className={s.grid}>
              {c.amenities.map(([a, d], i) => (
                <article key={a}>
                  <b>0{i + 1}</b>
                  <h3>{a}</h3>
                  <p>{d}</p>
                </article>
              ))}
            </div>
            {home ? (
              <a href={link("amenities")}>Explore amenities →</a>
            ) : (
              source
            )}
          </section>
        )}
        {(home || k === "blog") && (
          <section className={s.notes}>
            <b>Buyer notes</b>
            <h2>
              <a href={link(post)}>{c.post.title} ›</a>
            </h2>
            <p>{c.post.paragraphs[0]}</p>
          </section>
        )}
        {k === post && (
          <section>
            {c.post.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
            <a href={link("homes")}>Browse homes →</a>
          </section>
        )}
        {k === "contact" && (
          <section>
            <h2>What would you like to know?</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (status === "Sending…" || status === "Request saved.")
                  return;
                const f = new FormData(e.currentTarget);
                setStatus("Sending…");
                try {
                  const response = await fetch("/api/pax/lead", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      name: f.get("name"),
                      phone: f.get("phone"),
                      email: f.get("email"),
                      intent:
                        f.get("topic") === "Home valuation"
                          ? "Selling"
                          : "Buying",
                      message:
                        c.name +
                        " — " +
                        f.get("topic") +
                        " — " +
                        f.get("message"),
                      sms_consent: false,
                      page_url: window.location.href,
                      timestamp: new Date().toISOString(),
                      eventId: crypto.randomUUID(),
                      analyticsConsent: false,
                    }),
                  });
                  const result = await response.json();
                  if (!response.ok || !result.saved)
                    throw Error();
                  setBuyer(!!result.buyerPage);
                  setStatus("Request saved.");
                } catch {
                  setStatus(
                    "Could not save your request. Please check your details or call Paul below.",
                  );
                }
              }}
            >
              <select aria-label="Topic" name="topic">
                <option>Current listings</option>
                <option>Private tour</option>
                <option>Home valuation</option>
              </select>
              <input
                name="name"
                required
                maxLength={100}
                placeholder="Your name"
                aria-label="Name"
              />
              <input
                name="phone"
                type="tel"
                required
                maxLength={20}
                placeholder="Phone number"
                aria-label="Phone"
              />
              <input
                name="email"
                type="email"
                required
                maxLength={254}
                placeholder="Email address"
                aria-label="Email"
              />
              <textarea
                name="message"
                maxLength={500}
                placeholder="What would you like to know?"
                aria-label="Message"
              />
              <small>
                Paul receives your details to follow up on this request.{" "}
                <a href="/privacy">Privacy policy</a>
              </small>
              <button
                disabled={status === "Sending…" || status === "Request saved."}
                className={s.button}
              >
                Send request
              </button>
              <div role="status">{status}</div>
              {buyer && <a className={s.button} href="/b/me">Open my buyer page</a>}
            </form>
          </section>
        )}
        {checked && (
          <section className={s.disclosure}>
            <small>
              Checked {stamp}. {IDX_DISCLAIMER}
            </small>
          </section>
        )}
      </main>
      <footer id="reach">
        <div>
          <b>
            {c.name} · {c.city}
          </b>
          <h2>Buying or selling here?</h2>Paul Schafranick, Realtor
          <br />
          Independent real estate guide · Unaffiliated with the HOA
        </div>
        <div>
          <h3>
            Call or Text Paul
            <br />
            (561) 255-7285
          </h3>
          <a href="https://www.pbrealestatepros.com/">pbrealestatepros.com</a>
          <br />
          <a href="tel:+15612557285">Call Paul</a> &nbsp;{" "}
          <a href="sms:+15612557285">Text Paul</a>
        </div>
      </footer>
      <div className={bubble.concierge}>
        <MadisonBubble
          open={madisonOpen}
          activation={0}
          onOpen={() => setMadisonOpen(true)}
          onClose={() => setMadisonOpen(false)}
          onPageAction={() => {}}
        />
      </div>
    </div>
  );
}
