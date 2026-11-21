const shortWait = { timeout: 6000 };

function check(condition, message) {
  if (!condition) throw new Error(message);
}

function same(actual, expected, label) {
  check(Object.is(actual, expected), `${label}: expected ${expected}, found ${actual}`);
}

export function makeBrowserScenarios(page, openFixture) {
  const tid = id => page.getByTestId(id);
  const button = name => page.getByRole("button", { name, exact: typeof name === "string" });
  const show = target => target.waitFor({ state: "visible", ...shortWait });
  const click = async target => { await show(target); await target.click(shortWait); };
  const rendered = async (target, expected) => {
    await show(target);
    const text = await target.innerText(shortWait);
    check(expected instanceof RegExp ? expected.test(text) : text.includes(expected), `Expected ${expected} in ${text.slice(0, 310)}`);
  };
  const selectProduct = id => click(tid(`allocation-product-L${id}`));
  const pending = async (testId, count) => {
    const end = Date.now() + 12000;
    while (Date.now() < end) {
      if (await tid(testId).count() >= count) return;
      await new Promise(resolve => setTimeout(resolve, 75));
    }
    throw new Error(`Missing ${testId} ×${count}`);
  };
  const quote = () => click(button("Get courier rates for all"));
  const events = async kind => {
    const lines = await page.locator(`[data-testid^="fixture-${kind}-"]`).allTextContents();
    return lines.map(line => JSON.parse(line));
  };
  const isFocused = id => page.evaluate(testId => document.activeElement?.getAttribute("data-testid") === testId, id);
  const focusIn = prefix => page.evaluate(value => document.activeElement?.getAttribute("data-testid")?.startsWith(value) ?? false, prefix);
  const countVisible = async prefix => page.locator(`[data-testid^="${prefix}"]`).count();
  const confirmed = async () => {
    const accept = button(/accept.*(?:ready|suggested)/i);
    if (await accept.count() && await accept.first().isEnabled()) await click(accept.first());
  };
  const shipments = () => tid("allocation-shipments");
  const chooseLocation = id => click(tid(`allocation-location-${id}`));
  const quoteRow = id => tid(`allocation-quote-${id}`);
  return [
    {
      id: 25, fixture: "basic", title: "Compact product identity uses the shared card without prices",
      run: async () => {
        const product = tid("allocation-product-L1");
        await rendered(product, "Field Utility Jacket");
        for (const value of [/Northline/i, "Large", "Olive", "SKU-0001"]) await rendered(product, value);
        check(!(await product.innerText(shortWait)).includes("$42"), "Price leaked into the identity card");
        const image = product.locator("img", {});
        same(await image.count(), 1, "Product images");
        same(await image.getAttribute("src"), "/products/field-jacket.svg", "Product image URL");
      },
    },
    {
      id: 26, fixture: "manual", title: "Selecting a product transfers focus to pickup and then packaging",
      run: async () => {
        await selectProduct(1);
        check(await focusIn("allocation-location-"), "Product selection did not focus pickup");
        await chooseLocation(1);
        check(await isFocused("allocation-quantity") || await focusIn("allocation-package-"), "Pickup selection did not focus package or quantity");
      },
    },
    {
      id: 27, fixture: "manual", title: "Pickup view shows address and actionable contact details",
      run: async () => {
        await selectProduct(1);
        await chooseLocation(1);
        const card = tid("allocation-card");
        for (const value of ["Lakeside Hub", "10 Warehouse Ave", "Receiving door 2", "Dock Manager 1", "dock1@example.test"]) await rendered(card, value);
        check(await card.locator('a[href^="tel:"]', {}).count() > 0, "Pickup phone link missing");
        check(await card.locator('a[href="mailto:dock1@example.test"]', {}).count() > 0, "Pickup email link missing");
      },
    },
    {
      id: 28, fixture: "manual", title: "Product search matches SKU and can recover from an empty search",
      run: async () => {
        const search = tid("allocation-product-search");
        await search.fill("SKU-0003", shortWait);
        await show(tid("allocation-product-L3"));
        same(await tid("allocation-product-L1").count(), 0, "Unmatched product count");
        await search.fill("does-not-exist", shortWait);
        same(await tid("allocation-product-L3").count(), 0, "Product matches for impossible SKU");
        await search.fill("", shortWait);
        await show(tid("allocation-product-L1"));
      },
    },
    {
      id: 29, fixture: "basic", title: "Bulk acceptance preserves the consolidated suggested plan",
      run: async () => {
        await confirmed();
        if (!(await shipments().isVisible())) await click(button("Review shipments"));
        await rendered(shipments(), "Lakeside Hub");
        await rendered(shipments(), "Oak Depot");
        await rendered(shipments(), /(?:1 packages?|1 box)/i);
      },
    },
    {
      id: 30, fixture: "split", title: "Partial stock remains visible and no stock is never silently allocated",
      run: async () => {
        await rendered(tid("allocation-product-L2"), /partial|2.*(?:left|remaining)|short/i);
        await rendered(tid("allocation-product-L3"), /unallocated|short|needs|no stock|1.*(?:left|remaining)/i);
      },
    },
    {
      id: 31, fixture: "pack-fallback", title: "UI proposes a hub with both stock and compatible packaging",
      run: async () => {
        await selectProduct(1);
        await show(tid("allocation-location-3"));
        await rendered(tid("allocation-location-3"), /recommended|best/i);
        await chooseLocation(3);
        await rendered(tid("allocation-card"), "Carton 3");
      },
    },
    {
      id: 32, fixture: "large", title: "300×1,000 workspace is searchable without rendering hundreds of product rows",
      run: async () => {
        await rendered(tid("fixture-input-counts"), "300 lines · 1000 locations");
        check(await countVisible("allocation-product-L") < 300, "All 300 product rows are mounted at once");
        await tid("allocation-product-search").fill("SKU-0300", shortWait);
        await selectProduct(300);
        const locationSearch = tid("allocation-location-search");
        if (!(await locationSearch.isVisible()) && await button("Browse pickup locations").count()) await click(button("Browse pickup locations"));
        await locationSearch.fill("Regional Hub 1000", shortWait);
        await show(tid("allocation-location-1000"));
      },
    },
    {
      id: 33, fixture: "quotes", title: "One action requests every shipment and isolates both rejection and empty rates",
      run: async () => {
        await confirmed();
        await quote();
        await pending("fixture-response-1", 1);
        await pending("fixture-response-2", 1);
        await pending("fixture-response-3", 1);
        same((await events("request")).length, 3, "Batch requests");
        await rendered(quoteRow(1), "Economy Ground");
        await rendered(quoteRow(2), /could not|timed out|retry|failed/i);
        await rendered(quoteRow(3), /no .*rate|retry|failed|no .*courier/i);
      },
    },
    {
      id: 34, fixture: "quotes", title: "Retry requests only failed origins and retains the successful choice",
      run: async () => {
        await confirmed();
        await quote();
        await pending("fixture-response-3", 1);
        await click(button(/retry failed quotes/i));
        await pending("fixture-response-2", 2);
        await pending("fixture-response-3", 2);
        const request = await events("request");
        same(request.filter(row => row.locationId === 1).length, 1, "Successful origin requests");
        same(request.filter(row => row.locationId === 2).length, 2, "Rejected origin attempts");
        same(request.filter(row => row.locationId === 3).length, 2, "Empty result attempts");
        await rendered(quoteRow(2), "Economy Ground");
        await rendered(quoteRow(3), "Economy Ground");
      },
    },
    {
      id: 35, fixture: "basic", title: "Lowest valid rate is selected and AvailableCouriersCard can override it",
      run: async () => {
        await confirmed();
        await quote();
        await pending("fixture-response-1", 1);
        await rendered(quoteRow(1), "Economy Ground");
        await click(quoteRow(1).getByRole("button", { name: "Compare services" }));
        const priority = page.getByRole("radio", { name: /Priority Express/i });
        const fallback = page.getByText("Priority Express", { exact: true });
        await click(await priority.count() ? priority.first() : fallback.first());
        await click(button("Use selected courier"));
        const selection = (await events("selection")).filter(row => row.locationId === 1);
        same(selection.at(-1)?.courier, "Priority Express", "Manual selection");
        check(!selection.some(row => /Unavailable Carrier|Invalid Carrier/.test(row.courier)), "Invalid rate was selected");
      },
    },
    {
      id: 36, fixture: "basic", title: "Quotes carry actual packed quantities, package count, and tare-inclusive weight",
      run: async () => {
        await confirmed();
        await quote();
        await pending("fixture-request-1", 1);
        const origin = (await events("request")).find(row => row.locationId === 1);
        same(origin.quantity, 4, "Origin quantity");
        same(origin.weight, 3.25, "Quote weight");
        same(origin.packageCount, 1, "Carton count");
        same([...origin.productQuantities].sort((a, b) => a - b).join(","), "2,2", "Order quantities");
      },
    },
    {
      id: 37, fixture: "race", title: "A changed allocation during quoting cannot receive obsolete rates",
      run: async () => {
        await confirmed();
        await quote();
        await pending("fixture-request-1", 1);
        await click(button("Remove Lakeside Hub from source data"));
        await pending("fixture-response-1", 1);
        same(await quoteRow(1).count(), 0, "Removed location quote row");
        check(!(await events("selection")).some(event => event.locationId === 1), "Old pickup received a selection");
      },
    },
    {
      id: 38, fixture: "distinct", title: "Batch quote handles 300 distinct origins with bounded concurrency",
      run: async () => {
        await confirmed();
        await quote();
        await pending("fixture-response-300", 1);
        const requests = await events("request");
        same(requests.length, 300, "Requests");
        same(new Set(requests.map(event => event.locationId)).size, 300, "Unique origins");
        const parallel = Math.max(...requests.map(event => event.concurrent));
        check(parallel > 0 && parallel <= 12, `Unbounded quote fan-out: ${parallel} concurrent requests`);
        check(await countVisible("allocation-quote-") < 300, "All 300 rate rows are mounted at once");
      },
    },
    {
      id: 39, fixture: "manual", title: "Manual quantity split, saved carton reuse, focused next product, and undo",
      run: async () => {
        await selectProduct(1);
        await chooseLocation(1);
        const quantity = tid("allocation-quantity");
        await quantity.fill("3", shortWait);
        check(!(await button("Place & next").isEnabled()), "An invalid quantity is enabled");
        await quantity.fill("1", shortWait);
        await quantity.press("Enter", shortWait);
        await rendered(tid("allocation-status"), "1 still to place");
        await rendered(tid("allocation-product-L1"), "1 / 2 placed");
        await chooseLocation(1);
        const selectedBox = page.locator('[data-testid^="allocation-package-"][aria-pressed="true"]');
        await rendered(selectedBox, "Reuse existing");
        await tid("allocation-quantity").press("Enter", shortWait);
        await rendered(tid("allocation-product-L1"), "2 / 2 placed");
        await show(tid("allocation-product-L2").and(page.locator('[aria-pressed="true"]')));
        await click(button("Undo"));
        await rendered(tid("allocation-product-L1"), "1 / 2 placed");
      },
    },
  ].map(scenario => ({
    ...scenario,
    run: async () => { await openFixture(scenario.fixture); await show(tid("allocation-card")); await scenario.run(); },
  }));
}

export async function runBrowserScenarios(page, openFixture, options = {}) {
  const scenarios = makeBrowserScenarios(page, openFixture).filter(scenario => !options.only?.length || options.only.includes(scenario.id));
  const results = [];
  for (const scenario of scenarios) {
    const started = Date.now();
    try {
      await scenario.run();
      results.push({ id: scenario.id, title: scenario.title, pass: true, ms: Date.now() - started });
    } catch (error) {
      results.push({ id: scenario.id, title: scenario.title, pass: false, message: String(error?.message ?? error), ms: Date.now() - started });
    }
    options.onResult?.(results.at(-1));
  }
  return results;
}
