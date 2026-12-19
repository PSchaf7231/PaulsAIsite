import { fetchSpark } from "@/server/listings/spark";
import type { Community } from "./lotus";
export async function inventory({ city, zip, subdivisions }: Community) {
  const result = await fetchSpark(
    { city, type: "SALE", propertyType: "HOUSE" },
    { community: { city, zip, subdivisions }, fullPhotos: true },
  );
  if (result.hasMore) throw new Error("Incomplete inventory");
  return result;
}
