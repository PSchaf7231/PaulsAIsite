import { useEffect, useRef, useState } from "react";
import {
  Check,
  Heart,
  House,
  LockKeyhole,
  MapPin,
  MessageCircle,
  Clock3,
  Phone,
  SlidersHorizontal,
  Tag,
} from "lucide-react";
import MadisonBubble from "@/components/madison-bubble";
import bubble from "@/components/madison-pages.module.css";
import { money } from "@/lib/listings";
import { IDX_DISCLAIMER } from "@/lib/idx";
import {
  team,
  themes,
  savedState,
  type BuyerState,
  type BuyerProfile,
} from "./profile";
import { useInventory } from "./useInventory";
import { EditSearch, Homes, type View } from "./Homes";
import s from "./buyer.module.css";

const disclosure = "AI Concierge — not a licensed real estate agent.";

function Branding() {
  return (
    <a className={s.brand} href="/">
      <img src="/images/pb-logo.jpg" width={48} height={48} alt="" />
      <span>
        Palm Beach Real Estate Pros<small>Paul Schafranick, Realtor®</small>
      </span>
    </a>
  );
}

function Concierge({
  choice,
  onSelect,
}: {
  choice: keyof typeof team;
  onSelect: (name: keyof typeof team) => void;
}) {
  const selected = team[choice];
  const opener = useRef<HTMLButtonElement>(null);
  const [activation, setActivation] = useState(0);
  const openMadison = () => setActivation((n) => n + 1);
  return (
    <section className={s.section} aria-labelledby="team-title">
      <p className={s.eyebrow}>Your AI concierge team</p>
      <h2 id="team-title">Choose who you'd like to work with</h2>
      <div className={s.team}>
        {(Object.keys(team) as (keyof typeof team)[]).map((name) => {
          const member = team[name];
          return (
            <div key={name}>
              <button
                type="button"
                aria-pressed={name === choice}
                onClick={() => onSelect(name)}
                className={s.person}
                aria-describedby={name + "-info"}
              >
                <span className={s.portrait}>
                  <img src={member.image} alt="" width={420} height={420} />
                  <span className={s.name}>{name}</span>
                  {choice === name && (
                    <span className={s.tick}>
                      <Check size={18} aria-hidden />
                    </span>
                  )}
                </span>
                <span className={s.role}>{member.role}</span>
              </button>
              <p className={s.disclosure} id={name + "-info"}>
                {disclosure}
              </p>
            </div>
          );
        })}
      </div>
      <div className={s.banner}>
        <img src={selected.image} width={58} height={58} alt="" />
        <div aria-live="polite">
          <h3>{choice} is standing by</h3>
          <p>{selected.topic}</p>
        </div>
        <button
          ref={opener}
          type="button"
          className={s.gold}
          aria-haspopup="dialog"
          aria-expanded={activation > 0}
          onClick={openMadison}
        >
          <MessageCircle size={18} /> Talk to {choice}
        </button>
      </div>
      {activation > 0 && (
        <div className={bubble.concierge}>
          <MadisonBubble
            open
            activation={activation}
            onOpen={openMadison}
            onClose={() => {
              setActivation(0);
              opener.current?.focus({ preventScroll: true });
            }}
            onPageAction={() => {}}
          />
        </div>
      )}
    </section>
  );
}

export default function BuyerHome({ profile }: { profile: BuyerProfile }) {
  const [state, setState] = useState<BuyerState>({
    theme: "coastal",
    concierge: "Madison",
    search: profile.search,
    feedback: {},
  });
  const [storage, setStorage] = useState<"loading" | "ready" | "unavailable">(
    "loading",
  );
  const [logoutError,setLogoutError] = useState(false);
  const demo = profile.id === "jane";
  const [editing, setEditing] = useState(false);
  const key = "pb-buyer:v1:" + profile.id;
  useEffect(() => {
    try {
      const data = savedState.safeParse(
        JSON.parse(localStorage.getItem(key) ?? "null"),
      );
      if (data.success) setState(data.data);
      else if (!demo) setEditing(true);
      setStorage("ready");
    } catch {
      setStorage("unavailable");
    }
  }, [key, demo]);
  useEffect(() => {
    if (storage !== "ready") return;
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      setStorage("unavailable");
    }
  }, [state, key, storage]);
  const { search, theme, concierge, feedback } = state;
  const [view, setView] = useState<View>("Curated");
  const { result, failed, retry } = useInventory(
    key,
    search,
    storage !== "loading",
  );
  const homes = result?.homes ?? [];
  const favorites = homes.filter((h) => feedback[h.id] === "love").length;
  const available = homes.filter((h) => typeof feedback[h.id] !== "object");
  const count = Math.min(4, available.length);
  const changes = result?.changes;
  const checked = result
    ? new Date(result.checkedAt).toLocaleString("en-US", {
        timeZone: "America/New_York",
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short",
      })
    : "";
  const change = (next: Partial<BuyerState>) =>
    setState((prev) => ({ ...prev, ...next }));
  const budget =
    search.budget % 1000 === 0
      ? money(search.budget / 1000) + "K"
      : money(search.budget);

  return (
    <div data-theme={theme} className={s.root}>
      <header className={s.hero}>
        <div className={s.wrap}>
          <div className={s.top}>
            <Branding />
            <a className={s.call} href="tel:+15612557285">
              <Phone size={15} />
              <span>(561) 255-7285</span>
            </a>
          </div>
          <div className={s.intro}>
            <p className={s.eyebrow}>
              <LockKeyhole size={14} /> Private home search <span>·</span>{" "}
              {search.city}
            </p>
            {profile.emailSession ? <button type="button" onClick={async () => {
              try {
                const response = await fetch("/api/buyer/access", {
                  method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"logout"}),
                });
                if (!response.ok) throw Error();
                location.replace("/b/sign-in");
              } catch { setLogoutError(true); }
            }}>Sign out of email session</button> :
              <a style={{color:"inherit",textDecoration:"underline"}} href="/b/sign-in">Sign in with email</a>}
            {logoutError && <p role="alert">Sign-out failed. Please try again.</p>}
            {demo && <p>Sample page · <a style={{color:"inherit"}} href="/contact#lead-form">Choose Buying on Paul’s contact form to get your own page</a></p>}
            <h1>
              Welcome back, <em>{profile.firstName}</em>
            </h1>
            <div className={s.whatsNew}>
              <h2>{demo ? "What's new since your last visit" : "Your home search"}</h2>
            </div>
            <ul aria-live="polite">
              {!result ? (
                <li>
                  <House size={16} />
                  {failed
                    ? "Current listings are temporarily unavailable."
                    : "Checking BeachesMLS for homes…"}
                </li>
              ) : (
                <>
                  <li>
                    <House size={16} />
                    <span>
                      <b>
                        {result.total} active{" "}
                        {result.total === 1 ? "match" : "matches"}
                      </b>{" "}
                      in {search.city} within 10% of your target price.
                    </span>
                  </li>
                  {changes ? (
                    <li>
                      <Tag size={16} />
                      <span>
                        <b>Since your last visit</b> · {changes.added} new to
                        your list · {changes.reduced} price{" "}
                        {changes.reduced === 1 ? "drop" : "drops"}
                      </span>
                    </li>
                  ) : (
                    <li>
                      <Tag size={16} />
                      {available.length ? (
                        <span>
                          <b>First look</b> · {available[0].address} at{" "}
                          {money(available[0].price)}
                        </span>
                      ) : (
                        "Edit your preferences to explore more homes."
                      )}
                    </li>
                  )}
                  <li>
                    <Clock3 size={16} />
                    <span>
                      <b>BeachesMLS</b> · Updated {checked}
                    </span>
                  </li>
                </>
              )}
            </ul>
            <div className={s.counts}>
              <a href="#homes" onClick={() => setView("Curated")}>
                <House size={15} />
                {result
                  ? count + " " + (count === 1 ? "home" : "homes") + " for you"
                  : "View homes"}
              </a>
              <a href="#homes" onClick={() => setView("Favorites")}>
                <Heart size={15} />
                {favorites} {favorites === 1 ? "favorite" : "favorites"}
              </a>
            </div>
          </div>
        </div>
      </header>
      <main className={s.wrap}>
        <section className={s.preferences} aria-labelledby="search-title">
          <div className={s.row}>
            <h2 id="search-title" className={s.eyebrow}>
              Your search preferences
            </h2>
            <button type="button" onClick={() => setEditing(true)}>
              <SlidersHorizontal size={16} />
              Edit
            </button>
          </div>
          <div className={s.pills}>
            <span>
              <MapPin size={14} />
              {search.city}
            </span>
            <span>{search.beds}+ Beds</span>
            <span>Around {budget}</span>
            <span>{search.move}</span>
            <span>{search.hoa}</span>
          </div>
          <p className={s.hint}>
            {storage === "unavailable"
              ? "Storage is off. Changes last until you leave this page."
              : "Your preferences and feedback stay in this browser."}
          </p>
        </section>
        {editing && (
          <EditSearch
            search={search}
            save={(search) => {
              setView("Curated");
              change({ search });
            }}
            close={() => setEditing(false)}
          />
        )}
        <section className={s.personalize} aria-labelledby="theme-title">
          <h2 id="theme-title">Make this space yours</h2>
          <div className={s.themes}>
            {(Object.keys(themes) as (keyof typeof themes)[]).map((id) => (
              <button
                type="button"
                key={id}
                aria-pressed={theme === id}
                onClick={() => change({ theme: id })}
              >
                <span className={s.swatches}>
                  {themes[id].colors.map((color) => (
                    <i key={color} style={{ backgroundColor: color }} />
                  ))}
                </span>
                {themes[id].label}
                <span className={s.radio}>
                  {theme === id && <Check size={13} />}
                </span>
              </button>
            ))}
          </div>
        </section>
        <Concierge
          choice={concierge}
          onSelect={(concierge) => change({ concierge })}
        />
        <Homes
          homes={homes}
          view={view}
          setView={setView}
          loading={!result && !failed}
          failed={failed}
          retry={retry}
          edit={() => setEditing(true)}
          search={search}
          feedback={feedback}
          onFeedback={(feedback) => change({ feedback })}
        />
      </main>
      <footer className={s.footer}>
        <div className={s.wrap}>
          <div className={s.row}>
            <div>
              <p className={s.eyebrow}>Personal guidance, every step</p>
              <h2>When you're ready, Paul takes it from here.</h2>
            </div>
            <a className={s.gold} href="tel:+15612557285">
              <Phone size={17} />
              Call Paul (561) 255-7285
            </a>
          </div>
          <div className={s.signature}>
            <Branding />
            <span>Florida license SL3016579</span>
            <a href="/privacy">Privacy</a>
            <a href="/terms">Terms</a>
          </div>
          <div className={s.legal}>
            <p>{IDX_DISCLAIMER}</p>
            <p>© {new Date().getFullYear()} BeachesMLS. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
