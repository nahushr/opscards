# Custom shipment allocation test scenarios

This suite verifies the location-first workflow from eligibility and package fit through batch quoting. All records, addresses, inventory, and courier responses are synthetic. No rates are requested from a real courier.

## Run the suite

1. From the OpsCards root, start the fixture with `npm run dev --workspace opscards-example`.
2. Open [the allocation test fixture](http://localhost:7003/allocation-test.html?case=basic) in Browser. The links at the top switch the fixture data.
3. Click **Run allocation engine checks** in the diagnostics to run scenarios 01–24 in the page. The output shows a pass or a failure for every case.
4. For the full replay, use a Playwright installation and run `node resources/run-shipment-allocation-tests.mjs`. If Playwright is installed outside the project, set `OPSCARDS_PLAYWRIGHT` to its package directory. Set `OPSCARDS_BROWSER_PATH` to use an existing Chrome executable or install Playwright Chromium with `npx playwright install chromium`. Set `OPSCARDS_TEST_URL` if Vite uses a different port. To replay only specific scenarios, pass their numbers after the script path.

The fixture’s quote history lists request and response events by pickup location. It also shows each request’s units, package count, weight, and overlap with other quote requests. Tests use the same React component and allocation engine as the showcase.

## Default routing and package fit

| # | Fixture and action | Expected result |
| --- | --- | --- |
| 01 | Request 2 units, with 8 at the nearest hub and 3 at the next hub. Create the draft. | All units go to the closest stocked hub. |
| 02 | Set the closest hub to zero units. Give two farther hubs 3 and 8 units. | The next closest eligible hub wins. |
| 03 | Omit product-level stock and give the location a nonzero aggregate stock count. | The order line stays unplaced. Aggregate stock never becomes item inventory. |
| 04 | Give both hubs stock, but set the closest hub’s package quantity to zero. | The next stocked hub with a carton wins. |
| 05 | Give all three hubs product stock. The closest has zero cartons and the second has only cartons narrower than the item. | The third hub is selected. |
| 06 | Request 4 units. The nearest hub has 2 and the next hub has all 4. | The complete fit ships from the next hub in one shipment. |
| 07 | Request 7 units. Stock is split 3 and 4 at different hubs. | The draft contains two shipments for 3 and 4 units. |
| 08 | Request 7 units. Only 3 exist across the network. | Progress shows 3 placed and 4 remaining. |
| 09 | Place the first line at the second hub. Give the next line stock and a compatible package at that hub. | The previous hub is recommended again. |
| 10 | Place the first line at the closest hub, which has no stock for the next selected line. | The next stocked hub is recommended. |
| 11 | Pack 2 units in a carton with capacity for 4. Ask where to place the next 2 units. | The same carton is recommended and shows 2 units of capacity. |
| 12 | Fill a carton completely, then place a different line at the same hub. | The next line opens a new carton. |
| 13 | Request 10 units with enough product stock and only one carton that can hold 4. | Only 4 units are packed. |
| 14 | Request four 2 kg items. The only carton permits 3 kg of payload. | One item fits and the remaining three are unplaced. |
| 15 | Try a 40 × 5 × 5 cm item in a 20 cm cube. | The item is rejected even though its total volume is smaller. |
| 16 | Try an 8 × 21 × 4 cm item in a 22 × 10 × 8 cm carton with rotation enabled. | The item fits after rotation. |
| 17 | Repeat scenario 16 with rotation disabled. | The item remains unplaced. |
| 18 | Two order lines each request 2 units of the same variant. The hub has only 3 units. | The lines remain distinct and share the 3-unit stock limit. |
| 19 | Two variants share a product ID, with stock at different hubs and different requested quantities. | Each keeps its own quantity and shipment. |
| 20 | Pack a line using the only carton. Clear the line and pack it again. | Clearing frees the carton and restores all units for placement. |
| 21 | Submit 1.5 units to a package that can fit the line. | The placement is rejected and the draft is unchanged. |
| 22 | Pack four 0.75 kg units together using a 0.25 kg carton. | The shipment weighs 3.25 kg. Tare applies once. |
| 23 | Optimize 300 lines with eligible hubs at opposite ends of a 1,000-location directory. | A single shipment at the closest hub contains 300 units in 30 ten-unit cartons. |
| 24 | Optimize 300 lines, each with stock at a different hub among 1,000 locations. | Exactly 300 shipments are created, one for each stocked origin. |

## React workflow and courier review

| # | Fixture and action | Expected result |
| --- | --- | --- |
| 25 | Open **basic** and inspect the first product tile. | Image, title, brand, size, color, and SKU display. The fixture’s $42 price is absent. |
| 26 | Open **manual**, select the first product, then confirm the recommended hub. | Focus moves to pickup selection, then to the package quantity input. |
| 27 | In **manual**, select Lakeside Hub and inspect the pickup card. | Location name, both street lines, recipient, and actionable telephone and email links display. |
| 28 | In **manual**, search by SKU, enter an impossible search, and clear the search. | Only the SKU match appears at first, then no line appears, then the original list returns. |
| 29 | In **basic**, accept the ready recommendations and review shipments. | The consolidated plan retains Lakeside Hub and Oak Depot with one carton at each origin. |
| 30 | Open **split** and inspect the second and third lines. | The second line shows a partial placement and the third stays in review with no stock. |
| 31 | Open **pack-fallback**, select the product, and confirm the recommended origin. | Cedar Warehouse and Carton 3 are recommended because the nearest hub lacks cartons and the next does not have a fit. |
| 32 | Open **large**. Find product 300 by SKU, then find Regional Hub 1000. | Both are reachable through search while the queue mounts fewer than 300 product rows. |
| 33 | Open **quotes** and use the one batch quote action. | All three origins get requests. One succeeds, one throws, and one returns no rates. Both failures remain isolated. |
| 34 | Retry the failed quotes from scenario 33. | Only the two failed origins get a retry. The successful origin remains selected and is not requested again. |
| 35 | In **basic**, request quotes, open Lakeside Hub’s courier comparison, and choose Priority Express. | Economy Ground is initially selected. The manual selection is saved and neither the blocked nor negative-price option is selected. |
| 36 | Verify the first request in **basic** diagnostics. | Four units across two order lines use one actual carton, with gross weight 3.25 kg. |
| 37 | Start delayed requests in **race**, then remove Lakeside Hub from the source props before results arrive. | The removed origin stays absent and the delayed response cannot select its courier. |
| 38 | Quote the **distinct** fixture in one click. | There are 300 requests for 300 unique origins, request concurrency is bounded, and only a page of results mounts at once. |
| 39 | In **manual**, enter an over-limit quantity, then place one unit with Enter. Finish the split line in the same carton, then undo. | The invalid input is blocked, the partial quantity remains visible, the same carton is suggested, the next product is selected, and Undo returns the last placement. |

## Verification record

**39 of 39 passed on November 21, 2026.** The connected Browser plugin (Chrome) ran all 24 in-page engine scenarios and all 15 React interaction scenarios. The standalone Playwright replay passed all 39 again. The 300-origin fixture verified one quote request per origin, a bounded worker pool, and paged result rendering. Courier rates in both runs were simulated.

The live OpsCards showcase was also checked in the connected in-app Browser. The 300-line example opened with 288 suggestions and 12 lines in review. Pickup and packaging opened with the supplied contact information, all four draft shipments returned rates, and the courier comparison showed the lowest rate selected. The 340 px mobile preview stacked the queue and shipment list without horizontal overflow.
