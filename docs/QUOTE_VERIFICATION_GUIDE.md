# Verify Print Shop Calculator with four example quotes

Use these practice jobs to check the calculator by hand. The same four quotes also run as automated tests (`tests/guide.test.mjs` for the math, and a browser test that follows these steps), so this answer key fails the build if a price ever changes. Enter the numbers in **Seller** mode. Compare the line items under **Where the money goes** before comparing the **Customer order total**. All amounts are USD.

## Set up a practice workspace

1. From the project folder, run `npm.cmd run dev` and open [the local calculator](http://127.0.0.1:4173/). The intended page has **The print**, **Time & shop costs**, and **Pricing policy** sections. Use this local version for the guide. The archived single-file prototype has different behavior.
2. Open the local address in a fresh InPrivate or Incognito window to keep the examples separate from your saved quotes. Use the same window throughout, then close it when you finish.
3. Select **Seller**. Before each example, click **New job** and confirm. This resets job inputs and retains shop settings. Apply the shared setup before every example so settings from one case cannot carry into the next.

### Shared setup for all four quotes

Select the fulfillment preset **first** since it sets fulfillment values. Then enter the values below. Each quote lists what to enter or change afterward.

| Section | Enter or confirm |
| --- | --- |
| The print | Material price **20 $/kg**, waste **0%**, average printer power **200 W**. Batch unchecked, quantity **1**, grams and time describe **One part**. |
| Time & shop costs | Electricity **0.33 $/kWh**, machine **1 $/hour**, labor **30 $/hour**, fixed overhead **0**, design minutes **0**, post-processing minutes **0**, complexity **Normal × 1.00**. |
| Design & file acquisition | Cost **0**, allocation **Charge once to this order**. |
| Fulfillment | Select **Pickup / local**, then set packaging to **0**. Shipping label, total delivery miles, total delivery minutes, and tolls/parking should all be **0**. Mileage and delivery labor rates can keep their defaults because distance and time are zero. |
| Pricing policy | Markup **0%**, minimum **0**, round up to **0**, payment processing **2.8%**, fixed transaction fee **0.30**. Uncheck **Apply markup to fulfillment too** and **Cover payment processing fees**. |

### Answer key at a glance

| Quote | Total order cost | Net target | Customer order total | Average price / part |
| --- | ---: | ---: | ---: | ---: |
| 1. Single bracket | $7.33 | $7.33 | **$7.33** | $7.33 |
| 2. Three clips, per-part inputs | $25.70 | $32.50 | **$32.50** | $10.83 |
| 3. Four feet, whole plate | $41.50 | $41.50 | **$41.50** | $10.38 |
| 4. Shipped spacer | $9.80 | $15.50 | **$16.50** | $16.50 |

The calculator carries fractions of a cent through the cost math. Displayed line items and averages are rounded for reading, so they can differ by a cent when added back together. Use the order total for the quote.

## Quote 1 · Single bracket with a five-hour print

1. In **The print**, name the job `Test 1 - Single bracket`, enter **100 g** and type **`5`** for print time. Leave batch pricing unchecked.
2. Check **Parsed time** for **5.00 hr** and confirm these amounts in the breakdown:
   - Material **$2.00** — 0.100 kg × $20/kg.
   - Electricity **$0.33** — 200 W = 0.2 kW. Over five hours that uses 1 kWh, which costs $0.33.
   - Machine **$5.00** — 5 hr × $1/hr. Labor, overhead, acquisition and fulfillment are all **$0.00**.
3. Add $2.00 + $0.33 + $5.00. Order cost, customer total, and estimated net received should all be **$7.33**.
4. Change average printer power to **400 W**. Electricity should rise to **$0.66**, and the customer total to **$7.66**. Restore **200 W**. Switch to **Maker** and verify that **$7.33** remains visible and **Settings affecting this quote** shows the $0.33/kWh rate. Return to Seller.

## Quote 2 · Three identical clips with per-part inputs

1. Apply the shared setup. In **The print**, name the job `Test 2 - Three clips`. Enter **50 g**, **10% waste**, and **`2h`**. Check batch pricing, enter quantity **3**, and select **One part — multiply by quantity**.
2. In **Time & shop costs**, enter **10 design minutes**, **6 post-processing minutes**, and **$2 fixed overhead**. In **Pricing policy**, enter **25% markup** and **0.50** for rounding. Leave the minimum at zero and fees off.
3. Check **2.00 hr** parsed and **6.00 hr for the order**. Open **Batch cost allocation** and check **165.00 g** total material including waste. Compare the breakdown:
   - Material **$3.30** — 50 g × 1.10 × 3 = 165 g at $20/kg.
   - Electricity **$0.40** — 0.2 kW × 6 hr × $0.33 = $0.396 before display rounding. Machine **$6.00**.
   - Design **$5.00** — 10 minutes once. Post-processing **$9.00** — 6 minutes × 3 at $30/hr. Overhead **$2.00** for the order.
4. Exact cost is $25.696, displayed as **$25.70**. Markup gives $25.696 × 1.25 = $32.12. Rounding up to the next $0.50 gives **$32.50** for the order and **$10.83** average price per part.
5. Allocation should show **$13.23** first part, **$6.23** for each additional part, and **$8.57** average cost including fulfillment. The first part carries the once-per-order design labor and overhead.

## Quote 3 · Four feet printed on one plate

1. Apply the shared setup. In **The print**, name the job `Test 3 - Four feet`. Enter **250 g** and **`3:45`** for the entire plate. Check batch pricing, enter quantity **4**, and select **Whole plate / batch — already totals**.
2. Enter **12 design minutes**, **4 post-processing minutes**, **Complex × 1.25**, and **$3 fixed overhead**. In **Design & file acquisition**, enter **$12** and choose **Spread once across current quantity**.
3. Check that the order uses **3.75 hr** and **250.00 g** with zero waste. Quantity four should only scale post-processing. Compare the breakdown:
   - Material **$5.00**, electricity **$0.25** ($0.2475 before display rounding), machine **$3.75**.
   - Design **$7.50** — 12 minutes × $30/hr × 1.25 after converting minutes to hours. Post-processing **$10.00** — 4 minutes × 4 at the same adjusted rate.
   - Overhead **$3.00** and external design/file **$12.00**. Fulfillment is **$0.00**.
4. Exact cost is $41.4975. The customer total should be **$41.50**, with **$10.38** average price per part. Allocation should show **$18.25** for the first part and **$7.75** for each additional part. The acquisition allocation contributes $3 to each part.
5. Try **Charge once to this order**. Total stays **$41.50**. First/additional allocations change to **$27.25 / $4.75**. Try **Ignore — already recovered**. The acquisition line becomes **$0.00** and the total becomes **$29.50**. Restore **Spread once across current quantity**.

## Quote 4 · Shipped spacer with minimum, rounding and fees

1. Apply the shared setup. In **The print**, name the job `Test 4 - Shipped spacer`. Enter **50 g** and **`45m`**. Keep batch pricing unchecked.
2. Select **Shipping**. Confirm packaging **$2.00**, shipping label **$6.00**, zero miles/time/tolls, and **Apply markup to fulfillment too** checked. Enter **25% markup**, minimum net target **$15.20**, and round up to **$0.50**. Enable **Cover payment processing fees** and verify **2.8% + $0.30**.
3. Confirm **0.75 hr** parsed. Material is **$1.00**, electricity **$0.05** ($0.0495 before display rounding), and machine **$0.75**. Production subtotal is **$1.80**, fulfillment **$8.00**, and total order cost **$9.80**.
4. Work through the price in order:
   1. Markup on production plus shipping gives $9.7995 × 1.25 = $12.249375.
   2. The $15.20 minimum applies. Rounding up to the next $0.50 sets the **Net target** to **$15.50**.
   3. Gross up for processing. ($15.50 + $0.30) ÷ 0.972 ≈ $16.2551. Round up again to get **$16.50** charged.
   4. The estimated fee is $16.50 × 2.8% + $0.30 = $0.762, shown as **$0.76**. Estimated net received is **$15.74**.
5. To check markup scope separately, temporarily set the minimum to **0**. With fulfillment markup checked, expect a **$12.50** net target and a **$13.50** charge. Uncheck it and expect **$10.50** net target and **$11.50** charged. Restore fulfillment markup and the **$15.20** minimum.

### Save and reopen the last quote

Click **Save quote** while Quote 4 shows **$16.50**. Change the print time to **`10min`** and check that the calculator displays a validation error and disables **Save quote**. Switch to **Operator**, find `Test 4 - Shipped spacer`, and select **Reopen quote**. Confirm that **`45m`** and **$16.50** return. Reload the page and check that the quote and settings still appear.

If a case differs, record the quote number, the first mismatched line, the amount shown, and the settings you entered. Check the batch interpretation, fulfillment preset, and fee checkbox first. These practice examples exercise the calculator with known inputs. For shop acceptance, repeat the same checks with your own slicer estimates and shop rates.
