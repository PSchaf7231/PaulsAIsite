import { useEffect, useState } from "react";
import { type Listing } from "@/lib/listings";
import { type Preferences } from "./profile";

type Matches = { homes: Listing[]; checkedAt: string; total: number };
type Changes = { added: number; reduced: number };
type Loaded = Matches & { query: string; changes: Changes | null };
function changesSinceVisit(
  key: string,
  query: string,
  homes: Listing[],
): Changes | null {
  try {
    const raw = localStorage.getItem(key);
    const previous = raw && JSON.parse(raw);
    localStorage.setItem(
      key,
      JSON.stringify({
        query,
        prices: Object.fromEntries(homes.map((h) => [h.id, h.price])),
      }),
    );
    if (previous?.query === query && previous.prices) {
      return {
        added: homes.filter((h) => !(h.id in previous.prices)).length,
        reduced: homes.filter((h) => h.price < previous.prices[h.id]).length,
      };
    }
  } catch {
    /* Private browsing can restrict history. */
  }
  return null;
}

export function useInventory(
  profileKey: string,
  search: Preferences,
  ready: boolean,
) {
  const [result, setResult] = useState<Loaded | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  const query = new URLSearchParams(
    Object.entries(search).map(([key, value]) => [key, String(value)]),
  ).toString();
  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    setFailed(false);
    async function load() {
      try {
        const response = await fetch("/api/buyer?" + query, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) throw Error();
        const data: Matches = await response.json();
        if (controller.signal.aborted) return;
        const rank = (l: Listing) =>
          search.hoa === "Low HOA" && l.verifiedAmenities?.["no hoa"] ? 1 : 0;
        data.homes.sort(
          (a, b) =>
            rank(b) - rank(a) ||
            Math.abs(a.price - search.budget) -
              Math.abs(b.price - search.budget),
        );
        const changes = changesSinceVisit(
          profileKey + ":last",
          query,
          data.homes,
        );
        setResult({ ...data, changes, query });
      } catch {
        if (!controller.signal.aborted) {
          setResult(null);
          setFailed(true);
        }
      }
    }
    void load();
    return () => controller.abort();
  }, [profileKey, ready, query, attempt, search.budget, search.hoa]);
  return {
    result: result?.query === query ? result : null,
    failed,
    retry: () => retry((n) => n + 1),
  };
}
