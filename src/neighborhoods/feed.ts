import { searchInventory } from "../server/listings/service";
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
    h.postalCode.slice(0,5) === c.zip &&
    (c.propertyTypes ?? ["HOUSE"]).some(t => t === h.propertyType) &&
    (!c.requireSubdivision || c.subdivisions.some(name =>
      name.toLowerCase() === h.subdivision?.trim().toLowerCase())) &&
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
// Share the same ZIP snapshot across neighboring communities on the directory.
async function loadZip(city: string, zip: string, propertyType: "HOUSE" | "TOWNHOUSE" | "VILLA"): Promise<Batch> {
  const page = async (n: number) => {
    const filters = { city, type: "SALE" as const, postalCode: zip, propertyType };
    const data = process.env.VERCEL_ENV === "production"
      ? await searchInventory(filters, { limit: 500, offset: (n - 1) * 500 })
      : await read("?" + new URLSearchParams({ ...filters, page: String(n) }));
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
    listings: rows,
  };
}
const cache = new Map<string, { until: number; value: Promise<Batch> }>();
async function cached(key: string, load: () => Promise<Batch>) {
  const last = cache.get(key);
  if (last && last.until > Date.now()) return last.value;
  const value = load();
  cache.set(key, { until: Date.now() + 120000, value });
  try { return await value; }
  catch (error) { cache.delete(key); throw error; }
}

export function inventory(c: Community) {
  return cached(c.slug, async () => {
    const types = c.propertyTypes ?? ["HOUSE"];
    try {
      const batches = await Promise.all(types.map(type =>
        cached(c.city + ":" + c.zip + ":" + type, () => loadZip(c.city, c.zip, type))));
      const rows = batches.flatMap(b => b.listings);
      // Pre-upgrade snapshots lack the village field needed to disambiguate Woodfield.
      if (c.requireSubdivision && rows.length && !rows.some(h => h.subdivision))
        throw Error("Missing subdivision records");
      return { checkedAt: batches[0].checkedAt, listings: rows.filter(h => matches(h,c)) };
    } catch (error) {
      if (!sparkConfigured()) throw error;
      const { city, zip, subdivisions } = c;
      const result = await fetchSpark(
        { city, type: "SALE", ...(types.length === 1 ? {propertyType: types[0]} : {}) },
        { community: { city, zip, subdivisions }, fullPhotos: true },
      );
      if (result.hasMore) throw Error("Incomplete inventory");
      return { checkedAt: result.checkedAt, listings: result.listings.filter(h => matches(h,c)) };
    }
  });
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
