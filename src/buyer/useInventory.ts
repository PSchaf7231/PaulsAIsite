import { useEffect, useState } from "react";
import { type Listing } from "@/lib/listings";
import { type Preferences } from "./profile";

type Matches = { homes: Listing[]; checkedAt: string; total: number };
type Changes = { added: number; reduced: number };
type Loaded = Matches & { query: string; changes: Changes | null };
const retryDelays = [350, 1000];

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
    const deadline = Date.now() + 18000;
    let cancelled = false;
    let controller: AbortController;
    let retryTimer: number | undefined;
    setFailed(false);
    async function load(attempt = 0) {
      controller = new AbortController();
      const timeout = window.setTimeout(
        () => controller.abort(),
        Math.min(12000, deadline - Date.now()),
      );
      let transient = true;
      try {
        const response = await fetch("/api/buyer?" + query, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) {
          transient = response.status === 408 || response.status >= 500;
          throw Error("Listing search failed");
        }
        const data: Matches = await response.json();
        if (cancelled) return;
        transient = false;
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
        if (cancelled) return;
        const delay = retryDelays[attempt];
        if (transient && delay !== undefined && Date.now() + delay < deadline) {
          retryTimer = window.setTimeout(() => void load(attempt + 1), delay);
        } else {
          setResult(null);
          setFailed(true);
        }
      } finally {
        window.clearTimeout(timeout);
      }
    }
    void load();
    return () => {
      cancelled = true;
      window.clearTimeout(retryTimer);
      controller.abort();
    };
  }, [profileKey, ready, query, attempt, search.budget, search.hoa]);
  return {
    result: result?.query === query ? result : null,
    failed,
    retry: () => retry((n) => n + 1),
  };
}
