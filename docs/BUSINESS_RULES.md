# Business rules — reconstructed baseline v0.1

Authority: PROJECT_BRIEF.md sets scope; this document owns economics. Actual implementation: src/core.js; acceptance tests: tests/core.test.mjs. The pre-reconstruction audit is archived under archive/recovery-audit and describes the old prototype, not current behavior.

## Units and input validation

Currency is USD. Grams are g, material price is $/kg, duration is hours, labor/delivery time is minutes, electricity is $/kWh, rates are $/hour. Markup is cost markup, not profit margin. No tax/VAT calculation is included.

Quantity is an integer 1–100,000; effective quantity is one when batch is off. Other numeric inputs must be finite, nonnegative numbers no greater than 1e9 (additional constraints below). Invalid inputs block pricing and are not saved; no silent clamping or substitution with zero. Calculated values over 1e12 are rejected. These bounds prevent nonsensical/overflowing estimates, not promises about operational capacity.

Time accepts decimal hours (`15.1`), H:MM (`3:30`, minutes 00–59), and suffixed values (`15h6m`, `15h 6m`, `2h`, `45m`, `90m`). It must parse to 0–1,000,000 hours. Empty/ambiguous input is an error. The interface shows interpreted hours and order-total hours.

## Costs

Let q be effective quantity. Input multiplier f is q in per-part mode and one in whole-batch mode:

```text
totalGrams = gramsInput * (1 + wastePct / 100) * f
totalHours = parsedHours * f
material = totalGrams / 1000 * materialCostPerKg
electricity = printerWatts / 1000 * totalHours * kwhRate
machine = totalHours * machineRatePerHr
design = designMinutes / 60 * laborRate * complexity
post = postMinutes / 60 * laborRate * complexity * q
production = material + electricity + machine + design + post + overhead + acquisition
```

Design/setup applies once per order. Post-processing applies per part. Complexity multiplies both labor categories and must be between 0.1 and 10; UI shortcuts are 1, 1.25 and 1.5. Imported custom values remain editable. Fixed overhead applies **once per order in both batch interpretations**. Machine rate represents machine use/wear/maintenance separate from the explicitly charged electricity.

External design/file acquisition is independent of internal labor:

- `order`: include cost once and allocate it to the first part in the allocation view.
- `spread`: include the same cost once, divide it across the current quantity for allocation only.
- `ignore`: exclude it from the quote, retain the entered cost/notes for reference.

Order and spread yield identical order prices. Neither amortizes across future sales. Source/license notes are preserved but no license compliance determination is performed.

Fulfillment applies once per order: packaging + shipping label + total delivery miles × mileage rate + total delivery minutes/60 × delivery rate + tolls/parking. Distances/time include return travel if applicable, as labeled. Choosing a preset resets fulfillment costs explicitly: pickup = 1.50 packaging; delivery = 1.50 packaging + 10 miles + 30 min; shipping = 2 packaging + 6 label and markup on fulfillment. Rates remain editable. A preset name is not a rule that disables other nonzero fulfillment costs.

## Pricing order and precision

1. Production/acquisition cost plus fulfillment gives total order cost.
2. Apply markup to production/acquisition, optionally to fulfillment as explicitly selected.
3. Apply minimum to the complete order net target.
4. Round net target upward to the chosen increment; zero means whole cents.
5. If processing fees are enabled, gross up `(netTarget + fixedFee) / (1 - feePct/100)`.
6. Round customer total upward using the same increment (at least cents).
7. Estimate fees from the final transaction total; net received is customer total minus that estimate.

Rounding increments must be nonnegative whole-cent amounts up to $1,000,000; processing percentage must be >=0 and <100, even when fees are disabled. Inputs/cost components retain floating-point precision until pricing rounding. Fee display is a rounded estimate; payment processors may apply their own fee rounding. The model protects the net target using the unrounded fee formula, with numerical tolerance in invariant tests.

The rounded order total is authoritative. Per-unit customer price is an average; its two-decimal display need not multiply exactly to the order total. There is no per-unit pricing policy selector. Legacy hidden per-unit rounding is explicitly rejected rather than silently changed.

The optional customer-quote deposit splits the final customer total and never changes it. Deposit is the percentage of the total rounded to the nearest cent; balance is the remainder, so both always sum to the total. The payment fee estimate still assumes one transaction: taking deposit and balance as two card payments incurs the processor's fixed fee twice.

## Multi-part orders

An order can list 1–50 different parts. Each part has a name (≤120 characters), whole-number quantity, grams, print time, per-piece or all-pieces input mode, waste and post-processing minutes per piece. A part may override material price, printer power, electricity, machine and labor rates; a blank override uses the order's rate. Complexity is set for the order.

- Direct cost of a part = its material + electricity + machine + post-processing for all its pieces, using the same formulas as a single job.
- Design, overhead, acquisition and fulfillment are charged once for the order. Markup, minimum, rounding and payment fees apply once to the order total, never per part.
- Each part's selling price is its share of the final customer total in proportion to direct cost (by quantity if every direct cost is zero). Leftover cents go to the largest remainders, so part prices always add up to the exact total. This is an allocation for display, not a price for buying one part alone.

Acceptance order: 2 bases (166.84 g, 3:01 each), 2 bodies (334.96 g, 7:25) and 2 wing sets (170.73 g, 5:26), 8% waste, $25/kg, 200 W at $0.34, machine $2/h, labor $25/h, 30 min design, 35% markup, round to $1, 2.9% + $0.30, no fulfillment: cost 114.44, net target 155, customer pays **$160** at the actual 31:44. Rounding the time up to 32 hours gives $161.

## Batch allocation and presentation

Every material/electricity/machine breakdown row shows the **order total**, fixing the prototype's per-input rows. Design, post, overhead, acquisition, production and fulfillment remain separate.

The allocation view concerns production only. Per-part inputs already scale by q; whole-plate variable production is divided evenly among q for allocation. Design and overhead are allocated to the first part. Acquisition follows order/spread/ignore. First allocated production + additional allocated production × (q−1) equals total production. This is cost allocation, not a physical marginal-cost prediction. Average total cost includes fulfillment; average customer price derives from the final order price.

Maker/Seller/Operator change visibility only. The accessible Settings affecting this quote panel lists hidden rate, labor, markup/minimum, rounding, overhead/acquisition, fulfillment and fee policies.

## Numeric acceptance examples

| Inputs | Expected |
| --- | --- |
| 100 g, 10% waste, 20/kg, q=3 per-part | Material 6.60 |
| Same, whole-batch | Material 2.20 |
| 200 W, 2h, 0.26/kWh | Electricity 0.104 per run; 0.312 for q=3 per-part |
| Labor 30/h, design 10 min, post 5 min, q=3 | Design 5 + post 7.50 = 12.50 at complexity 1 |
| Overhead 2, q=3, either interpretation | Overhead 2 total |
| Acquisition 30, q=3 | Order/spread both 30 total; allocation differs |
| Minimum 10.20, increment 1, q=3 | Net target 11 total |
| Net 100, fee 3%+0.30, increment 0 | Customer 103.41 (whole cents) |
| Same with increment 1 | Customer 104; estimated net 100.58 |

These policies are explicit reconstruction decisions based on recovered intent. They intentionally differ from old overhead handling, invalid-time coercion, fractional-cent totals and hidden per-unit rounding.
