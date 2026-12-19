import { communities, root } from "@/neighborhoods/catalog";
import { inventory } from "@/neighborhoods/feed";
import { siteUrl } from "@/lib/config";
import { xmlResponse, urlset } from "@/server/listings/sitemaps";
export const dynamic = "force-dynamic";
export async function GET() {
  if (process.env.COMMUNITY_IDX_CREDITS !== "approved")
    return xmlResponse(urlset([]));
  try {
    const sets = await Promise.all(
      communities.map(async (c) =>
        (await inventory(c)).listings.map((l) => ({
          url: siteUrl() + root(c) + "/homes/" + l.slug,
          updatedAt: l.updatedAt,
        })),
      ),
    );
    return xmlResponse(urlset(sets.flat()));
  } catch {
    return new Response("Inventory unavailable", {
      status: 503,
      headers: { "Retry-After": "300" },
    });
  }
}
