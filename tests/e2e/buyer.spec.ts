import { test, expect } from "@playwright/test";

test("Buyer Page is linked once in the site footer only", async ({ page }) => {
  await page.goto("/", { waitUntil: "commit" });
  const link = page
    .locator("footer")
    .getByRole("link", { name: "Buyer Page", exact: true });
  await expect(page.locator('a[href="/b/me"]')).toHaveCount(1);
  await expect(link).toHaveAttribute("href", "/b/me");
  await expect(link).toBeVisible();
  await link.click();
  await expect(page).toHaveURL(/\/b\/jane$/);
  await expect(
    page.getByRole("heading", { name: "Welcome back, Jane" }),
  ).toBeVisible();
});

test("buyer choices, search, IDX credit and tour handoff", async ({ page }) => {
  const requests: URL[] = [];
  await page.route("https://unpkg.com/**", (route) => route.abort());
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
    const talk = button("Talk to " + name);
    const widget = page.getByRole("dialog", { name: "Talk to Madison" });
    await expect(page.getByRole("button", { name: /^Talk to / })).toHaveCount(1);
    await expect(page.locator("iframe")).toHaveCount(0);
    await talk.click();
    await expect(widget).toBeInViewport({ ratio: 0.99 });
    await expect(widget.locator("iframe")).toHaveAttribute(
      "srcdoc",
      /agent-id="cdb09e97-23af-4628-9df7-f8a270fb8265"/,
    );
    expect(page.context().pages()).toHaveLength(1);
    await expect(page).toHaveURL(/\/b\/jane$/);
    const handle = button("Move Madison window");
    const start = await widget.boundingBox();
    await handle.press("ArrowUp");
    await expect.poll(async () => (await widget.boundingBox())?.y).toBe(start!.y - 20);
    if (name === "Madison") await handle.press("Escape");
    else await button("Close Madison").click();
    await expect(widget).toHaveCount(0);
    await expect(talk).toBeFocused();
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

test("dragging the standalone Madison panel preserves its dimensions", async ({ page }) => {
  await page.route("https://unpkg.com/**", (route) => route.abort());
  await page.goto("/madison-drag-test.html");
  const panel = page.locator("section");
  const handle = page.getByRole("button", { name: /Move Madison window/ });
  const before = (await panel.boundingBox())!;
  await handle.press("ArrowUp");
  const after = (await panel.boundingBox())!;
  expect(after.height).toBe(before.height);
  expect(after.y).toBe(before.y - 20);
  const grip = (await handle.boundingBox())!;
  await page.mouse.move(grip.x + 20, grip.y + 10);
  await page.mouse.down();
  await page.mouse.move(50, 50, { steps: 5 });
  await page.mouse.up();
  const moved = (await panel.boundingBox())!;
  expect(moved.x).toBeLessThan(after.x);
  expect(moved.y).toBeLessThan(after.y);
  expect(moved.height).toBe(before.height);
  expect(moved.width).toBe(before.width);
  expect(await panel.evaluate((el) => [el.style.right, el.style.bottom])).toEqual(["auto", "auto"]);
});

test("MLS search recovers from two transient failures without a tap", async ({ page }) => {
  const requests: string[] = [];
  await page.route("**/api/buyer?*", (r) => {
    requests.push(r.request().url());
    if (requests.length === 1) return r.fulfill({ status: 503 });
    if (requests.length === 2) return r.abort("connectionreset");
    return r.fulfill({
      json: { homes: [], total: 0, checkedAt: "2026-01-10T13:00:00Z" },
    });
  });
  await page.goto("/b/jane");
  await expect(page.getByText(/No matches for these preferences/)).toBeVisible();
  expect(requests).toHaveLength(3);
  expect(new Set(requests).size).toBe(1);
  await expect(page.getByRole("button", { name: "Try again" })).toHaveCount(0);
});

test("invalid search requests are not repeated", async ({ page }) => {
  let attempts = 0;
  await page.route("**/api/buyer?*", (r) => {
    attempts++;
    return r.fulfill({ status: 400 });
  });
  await page.goto("/b/jane");
  await expect(page.locator("main").getByRole("alert")).toBeVisible();
  expect(attempts).toBe(1);
});

test("an outage can be retried and an empty search is explicit", async ({
  page,
}) => {
  let attempts = 0;
  await page.route("**/api/buyer?*", (r) =>
    ++attempts <= 3
      ? r.fulfill({ status: 503 })
      : r.fulfill({
          json: { homes: [], total: 0, checkedAt: "2026-01-10T13:00:00Z" },
        }),
  );
  await page.goto("/b/jane");
  await expect(page.locator("main").getByRole("alert")).toContainText(
    "unavailable",
  );
  expect(attempts).toBe(3);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(
    page.getByText(/No matches for these preferences/),
  ).toBeVisible();
  await expect(page.locator("main article")).toHaveCount(0);
  expect(attempts).toBe(4);
});

test("Buying leads get their own page only in the submitting session", async ({page, browser, baseURL}) => {
  await page.route("**/api/buyer?*", route => route.fulfill({
    json: {homes: [], total: 0, checkedAt: new Date().toISOString()}
  }));
  await page.goto("/contact");
  const form = page.locator("#lead-form form");
  await form.locator('[name=name]').fill("Robin Example");
  await form.locator('[name=email]').fill("robin@example.com");
  await form.locator('[name=phone]').fill("5615550145");
  await form.locator('[name=intent]').selectOption("Buying");
  await form.getByRole("button", {name:"Send my request"}).click();
  await page.getByRole("link", {name:"Open my buyer page"}).click({timeout:20000});
  await expect(page).toHaveURL(/\/b\/me$/);
  const dialog = page.getByRole("dialog", {name:"Your search preferences"});
  await dialog.getByLabel("City").selectOption("Jupiter");
  await dialog.getByRole("button", {name:"Save and search"}).click();
  await expect(page.getByRole("heading",{name:/Robin/})).toBeVisible();
  const response = await page.reload();
  expect(response?.headers()["cache-control"]).toContain("no-store");
  await expect(page.getByText("Jupiter", {exact:true}).first()).toBeVisible();
  await expect(dialog).toHaveCount(0);
  const other = await browser.newPage({baseURL});
  try {
    await other.goto("/b/me?name=Robin");
    await expect(other).toHaveURL(/\/b\/jane$/);
    await expect(other.getByRole("heading",{name:/Jane/})).toBeVisible();
  } finally { await other.close(); }
});

for (const intent of ["SELLER","RENTER"]) {
  test(intent + " inquiries do not activate a buyer page", async ({page,baseURL}) => {
    const response = await page.request.post("/api/pax/lead", {
      headers: {Origin: baseURL!},
      data: {intent, email:"test@example.com", name:"Casey"},
    });
    expect(await response.json()).toMatchObject({saved:true,buyerPage:false});
    await page.goto("/b/me");
    await expect(page).toHaveURL(/\/b\/jane$/);
  });
}
