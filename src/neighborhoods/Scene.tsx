import type { Listing } from "@/lib/listings";
import styles from "./style.module.css";
export const fallback = "/images/hero-palm-beach-dusk.webp";
export default function Scene({
  home,
  base,
}: {
  home?: Listing;
  base: string;
}) {
  const photo = home?.photos[0];
  return (
    <figure className={styles.photo}>
      <img
        fetchPriority="high"
        src={photo?.url || fallback}
        alt={
          photo && home
            ? home.address
            : "Contemporary poolside home at dusk, illustrative photograph"
        }
        onError={(e) => {
          const img = e.currentTarget;
          if (img.getAttribute("src") !== fallback) {
            img.src = fallback;
            img.alt = "Illustrative poolside home";
            img.parentElement!.querySelector("figcaption")!.textContent =
              "Illustrative image";
          }
        }}
      />
      <figcaption>
        {home && photo ? (
          <a href={base + "/homes/" + home.slug}>
            {home.address} · MLS® {home.mlsNumber} ›
          </a>
        ) : (
          "Illustrative image"
        )}
      </figcaption>
    </figure>
  );
}
