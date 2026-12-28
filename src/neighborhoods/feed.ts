import { fetchSpark, sparkConfigured } from "../server/listings/spark";
import type { Listing } from "@/lib/listings";
import type { Community } from "./lotus";

const origin = "https://www.pbrealestatepros.com/api/listings";
type Batch = { listings: Listing[]; checkedAt: string };
export function matches(h: Listing, c: Community) {
  const street = h.address
    .toLowerCase()
    .replace(/^\d+\s+/, "")
    .replaceAll(".", "")
    .replace(/\s+/g, " ")
    .trim();
  return (
    h.source === "BEACHESMLS" &&
    !h.isSample &&
    h.status === "ACTIVE" &&
    h.city.toLowerCase() === c.city.toLowerCase() &&
    h.postalCode === c.zip &&
    h.propertyType === "HOUSE" &&
    h.type === "SALE" &&
    h.price > 0 &&
    !!h.attribution &&
    c.streets.includes(street)
  );
}
// Preview environments may have no direct Spark token. Use the owned site's
// public, synchronized IDX inventory. Never forward cookies or API credentials.
async function read(path: string) {
  const response = await fetch(origin + path, {
    signal: AbortSignal.timeout(12000),
    redirect: "error",
    cache: "no-store",
  });
  if (!response.ok) throw Error("IDX response " + response.status);
  return response.json();
}
async function synced(c: Community): Promise<Batch> {
  const page = async (n: number) => {
    const data = await read(
      "?" +
        new URLSearchParams({
          city: c.city,
          type: "SALE",
          propertyType: "HOUSE",
          postalCode: c.zip,
          page: String(n),
        }),
    );
    if (
      data.mode !== "live" ||
      !Array.isArray(data.listings) ||
      !Number.isFinite(Date.parse(data.checkedAt))
    )
      throw Error("Invalid IDX snapshot");
    return data;
  };
  const first = await page(1);
  const pages = Math.ceil(first.total / Math.max(1, first.listings.length));
  if (!Number.isSafeInteger(pages) || pages > 30 || pages < 0)
    throw Error("Invalid page count");
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, i) => page(i + 2)),
  );
  const sets = [first, ...rest];
  const rows: Listing[] = sets.flatMap((s) => s.listings);
  if (
    sets.at(-1).hasMore ||
    rows.length !== first.total ||
    sets.some((s) => s.checkedAt !== first.checkedAt) ||
    new Set(rows.map((h) => h.id)).size !== rows.length
  )
    throw Error("Incomplete IDX snapshot");
  return {
    checkedAt: first.checkedAt,
    listings: rows.filter((h) => matches(h, c)),
  };
}
const cache = new Map<string, { until: number; value: Promise<Batch> }>();
export async function inventory(c: Community) {
  const last = cache.get(c.slug);
  if (last && last.until > Date.now()) return last.value;
  const value = (async () => {
    try {
      return await synced(c);
    } catch (error) {
      if (!sparkConfigured()) throw error;
      const { city, zip, subdivisions } = c;
      const result = await fetchSpark(
        { city, type: "SALE", propertyType: "HOUSE" },
        { community: { city, zip, subdivisions }, fullPhotos: true },
      );
      if (result.hasMore) throw Error("Incomplete inventory");
      // Legal plats can also include nonresidential parcels such as guardhouses.
      if (c.requireStreetOnSpark)
        return { checkedAt: result.checkedAt, listings: result.listings.filter(h => matches(h, c)) };
      return result;
    }
  })();
  cache.set(c.slug, { until: Date.now() + 120000, value });
  try {
    return await value;
  } catch (e) {
    cache.delete(c.slug);
    throw e;
  }
}
export async function expanded(h: Listing, c: Community) {
  if (h.photos.length > 1) return h;
  try {
    const { listing } = await read("/" + encodeURIComponent(h.slug));
    if (listing?.id === h.id && matches(listing, c))
      return { ...h, photos: listing.photos, description: listing.description };
  } catch {
    /* Keep the verified summary if the gallery is offline. */
  }
  return h;
}
