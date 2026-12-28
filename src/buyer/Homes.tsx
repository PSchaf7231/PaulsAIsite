import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Heart,
  Search,
  RotateCcw,
  X,
} from "lucide-react";
import { searchCities } from "@/lib/search-cities";
import { money, listingFact, type Listing } from "@/lib/listings";
import {
  dues,
  preferences,
  reasons,
  seasons,
  type BuyerState,
  type Preferences,
  filtersFor,
} from "./profile";
import ListingDisclosure from "@/components/listing-disclosure";
import { listingSearchParams } from "@/lib/listing-query";
import s from "./buyer.module.css";

function Dialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={close}
      className={s.dialog}
    >
      <div className={s.row}>
        <h2 id="dialog-title">{title}</h2>
        <button type="button" onClick={close} aria-label="Close">
          <X size={19} />
        </button>
      </div>
      {children}
    </dialog>
  );
}

export function EditSearch({
  search,
  save,
  close,
}: {
  search: Preferences;
  save: (next: Preferences) => void;
  close: () => void;
}) {
  return (
    <Dialog title="Your search preferences" close={close}>
      <form
        className={s.fields}
        onSubmit={(event) => {
          event.preventDefault();
          const next = preferences.safeParse(
            Object.fromEntries(new FormData(event.currentTarget)),
          );
          if (next.success) {
            save(next.data);
            close();
          }
        }}
      >
        <p>Check the suggested values before saving. We search within 10% of your target price. Timing and HOA are reminders only. Changes stay in this browser.</p>
        <label>
          City
          <select name="city" defaultValue={search.city}>
            {searchCities.map((city) => (
              <option key={city}>{city}</option>
            ))}
          </select>
        </label>
        <label>
          Minimum bedrooms
          <select name="beds" defaultValue={search.beds}>
            {[1, 2, 3, 4, 5, 6].map((b) => (
              <option value={b} key={b}>
                {b}+
              </option>
            ))}
          </select>
        </label>
        <label>
          Target price ($)
          <input
            required
            type="number"
            name="budget"
            min="10000"
            max="90000000"
            defaultValue={search.budget}
          />
        </label>
        <label>
          Move-in timing
          <select name="move" defaultValue={search.move}>
            {seasons.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          HOA preference
          <select name="hoa" defaultValue={search.hoa}>
            {dues.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <p>
          Search within 10% of your target. Low HOA puts verified no-dues homes
          first. Paul can confirm monthly fees and move-in dates.
        </p>
        <button className={s.gold}>Save and search</button>
      </form>
    </Dialog>
  );
}

function Facts({ home }: { home: Listing }) {
  return (
    <dl className={s.facts}>
      <div>
        <dt>Beds</dt>
        <dd>{listingFact(home, "beds")}</dd>
      </div>
      <div>
        <dt>Baths</dt>
        <dd>{listingFact(home, "baths")}</dd>
      </div>
      <div>
        <dt>Sq ft</dt>
        <dd>{listingFact(home, "sqft")}</dd>
      </div>
      <div>
        <dt>HOA</dt>
        <dd>{home.verifiedAmenities?.["no hoa"] ? "None" : "Verify"}</dd>
      </div>
    </dl>
  );
}

const site = "https://www.pbrealestatepros.com";
function url(home: Listing) {
  return site + "/listings/" + encodeURIComponent(home.slug);
}
function TourLink({ home }: { home: Listing }) {
  return (
    <a className={s.outline} href={url(home) + "#request-showing"}>
      <CalendarDays size={16} />
      Book a tour
    </a>
  );
}
function Photo({ home }: { home: Listing }) {
  const [broken, setBroken] = useState(false);
  const photo = home.photos[0];
  if (!photo || broken)
    return <strong className={s.noPhoto}>Photo unavailable</strong>;
  return (
    <img
      loading="lazy"
      alt={photo.alt}
      width={600}
      height={375}
      src={photo.url}
      onError={() => setBroken(true)}
    />
  );
}
type Feedback = BuyerState["feedback"];
type Reason = (typeof reasons)[number];
function Pass({
  home,
  close,
  save,
}: {
  home: Listing;
  close: () => void;
  save: (reason: Reason | null) => void;
}) {
  const [choice, choose] = useState<Reason | null>(null);
  return (
    <Dialog title="Pass on this home?" close={close}>
      <h3>{home.address}</h3>
      <p>What didn’t fit? Choose a reason if you’d like.</p>
      <div className={s.reasons}>
        {reasons.map((reason) => (
          <button
            key={reason}
            aria-pressed={choice === reason}
            onClick={() => choose(reason === choice ? null : reason)}
          >
            {reason}
          </button>
        ))}
      </div>
      <button className={s.gold} onClick={() => save(choice)}>
        {choice ? "Confirm pass" : "Pass without a reason"}
      </button>
    </Dialog>
  );
}

const views = ["Curated", "Favorites", "Passed"] as const;
export type View = (typeof views)[number];
type Modal = { action: "pass" | "detail"; home: Listing };
export function Homes({
  homes,
  search,
  feedback,
  onFeedback,
  view,
  setView,
  failed,
  loading,
  retry,
  edit,
}: {
  view: View;
  setView: (v: View) => void;
  loading: boolean;
  failed: boolean;
  retry: () => void;
  edit: () => void;
  homes: Listing[];
  search: Preferences;
  feedback: Feedback;
  onFeedback: (values: Feedback) => void;
}) {
  const [modal, show] = useState<Modal | null>(null);
  const [notice, setNotice] = useState("");
  const close = () => show(null);
  function rate(home: Listing, value?: Feedback[string]) {
    const next = { ...feedback };
    if (value) next[home.id] = value;
    else delete next[home.id];
    onFeedback(next);
    setNotice(
      home.address +
        (value === "love"
          ? " added to Favorites."
          : value
            ? " moved to Passed."
            : feedback[home.id] === "love"
              ? " removed from Favorites."
              : " restored to Curated."),
    );
    close();
  }
  const groups = {
    Curated: homes
      .filter((h) => typeof feedback[h.id] !== "object")
      .slice(0, 4),
    Favorites: homes.filter((h) => feedback[h.id] === "love"),
    Passed: homes.filter((h) => typeof feedback[h.id] === "object"),
  };
  const filters = filtersFor(search);
  const urlAll = site + "/listings?" + listingSearchParams(filters);
  return (
    <section className={s.section} id="homes" aria-labelledby="homes-title">
      <p className={s.eyebrow}>Curated for you</p>
      <h2 id="homes-title">Homes worth a look</h2>
      <div className={s.listHead}>
        <p>
          {search.city} · {search.beds}+ beds · {money(filters.minPrice)} to{" "}
          {money(filters.maxPrice)}
        </p>
        <div className={s.views}>
          {views.map((tab) => (
            <button
              key={tab}
              aria-pressed={tab === view}
              onClick={() => setView(tab)}
            >
              {tab} ({groups[tab].length})
            </button>
          ))}
        </div>
      </div>
      <span className={s.sr} role="status">
        {notice}
      </span>
      <div className={s.homes}>
        {groups[view].map((home) => {
          const rating = feedback[home.id];
          const loved = rating === "love";
          const passed = typeof rating === "object";
          return (
            <article className={s.home} key={home.id}>
              <button
                className={s.photo}
                aria-label={"View " + home.address + " details"}
                onClick={() => show({ action: "detail", home })}
              >
                <Photo home={home} />
                <span>For sale</span>
                <ArrowUpRight size={20} />
              </button>
              <div className={s.info}>
                <div className={s.row}>
                  <h3>{home.address}</h3>
                  <span>{money(home.price)}</span>
                </div>
                <p>
                  {home.city}, FL {home.postalCode} · BeachesMLS #
                  {home.mlsNumber}
                </p>
                <Facts home={home} />
                {passed && rating.pass && (
                  <p className={s.note}>Passed · {rating.pass}</p>
                )}
                <div className={s.courtesy}>
                  <ListingDisclosure listing={home} compact />
                </div>
                {passed ? (
                  <button className={s.outline} onClick={() => rate(home)}>
                    <RotateCcw size={15} />
                    Undo pass
                  </button>
                ) : (
                  <div className={s.actions}>
                    <button
                      aria-pressed={loved}
                      onClick={() => rate(home, loved ? undefined : "love")}
                    >
                      <Heart size={16} fill={loved ? "currentColor" : "none"} />
                      {loved ? "Loved" : "Love it"}
                    </button>
                    <button onClick={() => show({ action: "pass", home })}>
                      <X size={16} />
                      Pass
                    </button>
                    <TourLink home={home} />
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
      {loading ? (
        <p role="status" className={s.empty}>
          Checking current listings…
        </p>
      ) : failed ? (
        <div className={s.empty} role="alert">
          <p>
            Current listings are unavailable. Try again or open the full search.
          </p>
          <button onClick={retry}>Try again</button>
        </div>
      ) : (
        !groups[view].length && (
          <p className={s.empty}>
            {view === "Curated"
              ? homes.length
                ? "Undo a pass to bring a home back, or open the full search."
                : "No matches for these preferences. Try a different price or bedroom count."
              : view === "Favorites"
                ? "Choose “Love it” on a home in this search to save it here."
                : "Homes you pass on in this search will appear here."}
          </p>
        )
      )}
      {modal?.action === "pass" && (
        <Pass
          home={modal.home}
          close={close}
          save={(pass) => rate(modal.home, { pass })}
        />
      )}
      {modal?.action === "detail" && (
        <Dialog title={modal.home.address} close={close}>
          <p className={s.eyebrow}>BeachesMLS #{modal.home.mlsNumber}</p>
          <div className={s.detail}>
            <Photo home={modal.home} />
          </div>
          <h3>
            {money(modal.home.price)} · {modal.home.city}, FL{" "}
            {modal.home.postalCode}
          </h3>
          <Facts home={modal.home} />
          <div className={s.courtesy}>
            <ListingDisclosure listing={modal.home} compact />
          </div>
          <a className={s.gold} href={url(modal.home)}>
            Full details and photos <ArrowUpRight size={18} />
          </a>
          <TourLink home={modal.home} />
        </Dialog>
      )}
      <div className={s.browse}>
        <button onClick={edit}>
          <Search size={16} />
          Edit search
        </button>
        <a className={s.gold} href={urlAll}>
          View all matches <ArrowUpRight size={18} />
        </a>
      </div>
    </section>
  );
}
