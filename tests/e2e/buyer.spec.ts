import { test, expect } from "@playwright/test";

test("Buyer Page is linked once in the site footer only", async ({ page }) => {
  await page.goto("/", { waitUntil: "commit" });
  const link = page
    .locator("footer")
    .getByRole("link", { name: "Buyer Page", exact: true });
  await expect(page.locator('a[href="/b/jane"]')).toHaveCount(1);
  await expect(link).toHaveAttribute("href", "/b/jane");
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/\/b\/jane$/);
  await expect(
    page.getByRole("heading", { name: "Welcome back, Jane" }),
  ).toBeVisible();
});

test("buyer choices, search, IDX credit and tour handoff", async ({ page }) => {
  const requests: URL[] = [];
  await page.route("**/api/buyer?*", (route) => {
    const url = new URL(route.request().url());
    requests.push(url);
    const homes = [1, 2, 3, 4].map((n) => ({
      id: "home-" + n,
      address: n + " Palm Way",
      city: url.searchParams.get("city"),
      postalCode: "33428",
      slug: n + "-palm-way-boca-raton-33428-r1234" + n,
      beds: 3,
      baths: 2,
      sqft: 1850,
      price: 700000 + n,
      photos: [],
      office: "Listing Office " + n,
      mlsNumber: "R1234" + n,
      updatedAt: "2026-01-10T13:00:00Z",
    }));
    return route.fulfill({
      json: { homes, total: homes.length, checkedAt: "2026-01-10T13:00:00Z" },
    });
  });
  const response = await page.goto("/b/jane");
  expect(response?.headers()["x-robots-tag"]).toContain("noindex");
  expect(response?.headers()["cache-control"]).toContain("no-store");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const cards = page.locator("main article");
  await expect(cards).toHaveCount(4);
  await expect(
    page.getByRole("heading", { name: "Welcome back, Jane" }),
  ).toBeVisible();
  await expect(
    page.getByText("AI Concierge — not a licensed real estate agent.", {
      exact: true,
    }),
  ).toHaveCount(3);
  await expect(
    page.getByRole("link", { name: "Call Paul (561) 255-7285" }),
  ).toHaveAttribute("href", "tel:+15612557285");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  for (const theme of ["Warm Sand", "Coastal Light", "Evening Navy"]) {
    await button(theme).click();
    await expect(button(theme)).toHaveAttribute("aria-pressed", "true");
  }
  for (const name of ["Claire", "Marcus", "Madison"]) {
    await page.getByRole("button", { name: new RegExp("^" + name) }).click();
    await expect(page.getByText(name + " is standing by")).toBeVisible();
    await expect(page.getByRole("link", { name: /Talk to / })).toHaveCount(1);
    await expect(
      page.getByRole("link", { name: "Talk to " + name }),
    ).toHaveAttribute(
      "href",
      "https://www.pbrealestatepros.com/madison-drag-test.html",
    );
  }
  expect(requests).toHaveLength(1);
  await button("Love it").first().click();
  await button("Favorites (1)").click();
  await expect(cards).toHaveCount(1);
  await button("View 1 Palm Way details").click();
  const modal = page.getByRole("dialog");
  await expect(modal).toContainText("Listing courtesy of Listing Office 1");
  await expect(
    modal.getByRole("link", { name: "Book a tour" }),
  ).toHaveAttribute(
    "href",
    "https://www.pbrealestatepros.com/listings/1-palm-way-boca-raton-33428-r12341#request-showing",
  );
  await button("Close").click();
  await button("Curated (4)").click();
  await button("Pass").nth(1).click();
  await expect(modal.locator("[aria-pressed=true]")).toHaveCount(0);
  await button("Price").click();
  await button("Confirm pass").click();
  await button("Pass").nth(1).click();
  await expect(modal.locator("[aria-pressed=true]")).toHaveCount(0);
  await button("Pass without a reason").click();
  await page.reload();
  await button("Passed (2)").click();
  await expect(page.getByText("Passed · Price")).toHaveCount(1);
  await button("Undo pass").first().click();
  await expect(button("Passed (1)")).toBeVisible();
  await expect(button("Favorites (1)")).toBeVisible();
  await expect(button("Evening Navy")).toHaveAttribute("aria-pressed", "true");
  await button("Edit").click();
  await modal.getByLabel("City").selectOption({ label: "Delray Beach" });
  await modal.getByLabel("Target price").fill("800000");
  await button("Save and search").click();
  await expect(cards.first()).toContainText("Delray Beach");
  expect(requests.at(-1)?.searchParams.get("budget")).toBe("800000");
  await expect(
    page.getByRole("link", { name: "View all matches" }),
  ).toHaveAttribute(
    "href",
    /city=Delray\+Beach&type=SALE&minPrice=720000&maxPrice=880000&beds=3/,
  );
});

test("an outage can be retried and an empty search is explicit", async ({
  page,
}) => {
  let unavailable = true;
  await page.route("**/api/buyer?*", (r) =>
    unavailable
      ? r.fulfill({ status: 503 })
      : r.fulfill({
          json: { homes: [], total: 0, checkedAt: "2026-01-10T13:00:00Z" },
        }),
  );
  await page.goto("/b/jane");
  await expect(page.locator("main").getByRole("alert")).toContainText(
    "unavailable",
  );
  unavailable = false;
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(
    page.getByText(/No matches for these preferences/),
  ).toBeVisible();
  await expect(page.locator("main article")).toHaveCount(0);
});
