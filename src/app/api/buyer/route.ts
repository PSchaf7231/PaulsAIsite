import { filtersFor, preferences } from "@/buyer/profile";
import { listingSearchParams } from "@/lib/listing-query";
import {
  searchInventory,
  type InventoryResult,
} from "@/server/listings/service";

const headers = { "Cache-Control": "private, no-store" };

// Like the neighborhood pages, branches without the live database can use the
// site's own synchronized inventory. Never forward cookies, buyer IDs or secrets.
export async function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const parsed = preferences.safeParse(params);
  if (!parsed.success)
    return Response.json(
      { error: "Invalid search." },
      { status: 400, headers },
    );
  const filters = filtersFor(parsed.data);
  try {
    let data: InventoryResult;
    if (process.env.VERCEL_ENV === "production") {
      data = await searchInventory(filters, { limit: 24 });
    } else {
      const response = await fetch(
        "https://www.pbrealestatepros.com/api/listings?" +
          listingSearchParams(filters),
        {
          redirect: "error",
          cache: "no-store",
          signal: AbortSignal.timeout(10000),
        },
      );
      if (!response.ok) throw Error();
      data = await response.json();
    }
    if (data.mode !== "live" || !Number.isFinite(Date.parse(data.checkedAt)))
      throw Error();
    const homes = data.listings.filter(
      (l) =>
        !l.isSample &&
        l.status === "ACTIVE" &&
        l.type === "SALE" &&
        l.source === "BEACHESMLS" &&
        l.office &&
        l.mlsNumber &&
        l.slug &&
        l.city === filters.city &&
        l.price >= filters.minPrice &&
        l.price <= filters.maxPrice &&
        l.beds >= filters.beds,
    );
    if (!homes.length && data.total > 0) throw Error();
    return Response.json(
      { homes, checkedAt: data.checkedAt, total: data.total },
      { headers },
    );
  } catch {
    return Response.json(
      { error: "Current listings unavailable." },
      { status: 503, headers },
    );
  }
}
