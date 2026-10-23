# Business rules: intended contract and recovered deviations

Authority: PROJECT_BRIEF.md sets scope; this document owns intended economics. Implementation evidence is the archived deployment, not an accepted new implementation. Source links below point to that immutable file. Monetary examples use USD, matching the recovered formatter; future currency support is not implemented.

## Units and interpretation

`quantity` is a positive integer; when batch is off effective quantity is one. Grams are grams, material price is currency/kg, print duration is hours, labor/delivery duration is minutes, electricity is currency/kWh and machine/labor rates are currency/hour. Percentages must be explicitly converted to fractions.

Per-part input: entered grams and duration describe one part, so production quantities scale by effective quantity. Whole-batch input: grams and duration already describe the entire plate; count once. Do not multiply whole-batch values again. UI mode must never alter financial inputs or the quote.

## Intended cost model

Let q be effective quantity, f be q for per-part and 1 for whole-batch:

```text
totalGramsWithWaste = gramsInput * (1 + wastePct / 100) * f
totalPrintHours = parsedHours * f
material = totalGramsWithWaste / 1000 * materialCostPerKg
electricity = watts / 1000 * totalPrintHours * kwhRate
machine = totalPrintHours * machineRatePerHour
designLabor = designMinutes / 60 * laborRate * complexity
postLabor = postMinutes / 60 * laborRate * complexity * q
```

Complexity multiplying both types of labor is verified in the prototype and is the working reconstruction policy; it must be visible/documented. Machine rate should represent wear/depreciation/maintenance without silently charging electricity twice.

Design labor is charged once per order. Post labor is charged per part. Fixed overhead should have one explicit scope. Working intended default from the historic brief is **per order**; any per-part overhead needs a separate explicit policy. The recovered code violates that default in per-part batch mode.

Fulfillment is per order: packaging + label + delivery mileage cost + delivery minutes/60 × delivery hourly rate + tolls/parking. Actual presets assign editable defaults: pickup 1.50 packaging; delivery 1.50 packaging + 10 miles + 30 minutes; shipping 2 packaging + 6 label and fulfillment markup on. A preset is not proof that the entered delivery distance is one-way or round-trip; make that convention explicit in a rebuilt UI.

External design/file acquisition is separate from internal labor. Intended modes are current order, spread over current quantity, ignore/already recovered; notes/license information must be retained. **Open policy:** define whether spreading changes only per-unit presentation or total recovery. Do not invent amortization or multiply an order acquisition charge by q. Expected-sales/license amortization is deferred.

## Pricing sequence

Recovered sequence, suitable as a documented reconstruction candidate:

1. Compute production/acquisition cost and per-order fulfillment.
2. Apply markup to the selected base: production/acquisition only, or those plus fulfillment.
3. Apply the minimum to the order total.
4. Round the net target upward to the chosen increment (zero disables increment rounding).
5. If fees are enabled, gross up: `(netTarget + fixedFee) / (1 - feeFraction)`.
6. Round the customer total upward again to the increment.
7. Calculate fees from that final customer total; show net received and order-derived per-unit price.

The recovered prototype follows this sequence for its available categories, except that acquisition is absent and an undocumented `batchUnitRoundingMode` branch can change step 4. There is no corresponding visible selector/default. That branch is historical code, not an approved per-unit pricing policy.

The intended authoritative price is the final order total. Derived per-unit prices may not multiply exactly after display rounding; label them as averages. An explicit alternative per-unit pricing policy requires a business decision and numeric tests. Markup is not profit margin. Minimum is not automatically per unit.

**Open reconstruction decisions:** currency/decimal precision, cent rounding when increment is zero, fee range and invalid-input rejection, final ordering acceptance, and whether an alternative per-unit policy is needed. No silent clamping policy should be copied merely because it exists in the archive.

## Time and validation

Intended: decimal hours, H:MM, `15h6m`, `15h 6m`, `2h`, `45m`, with visible interpreted hours. Invalid or ambiguous text must produce a visible error rather than zero.

Recovered [parseHours](../archive/netlify/2026-10-23/index.html#L454) only handles decimal and a loose colon split; clamps minutes to 0–59 and coerces nonnumbers to zero. `15h6m` and `invalid` both become zero. The UI has no parsed-time preview or explicit time error.

Intended import/user validation must reject nonfinite/invalid values and unsupported semantics before updating valid state. Recovered numeric helper converts nonfinite values to zero; calculation silently clamps quantity (1–100,000), complexity (0.1–10), waste (0–80%), markup (0–1,000%) and fees (0–50%). These limits are facts about the prototype, not approved financial policy. Browser input min attributes are not a schema validator.

## Required output

Show quantity, input interpretation, total production/order cost, fulfillment, acquisition, final customer total, fee estimate, net received and average per-unit price. For multi-part jobs show meaningful first/additional/average costs with clear allocation rules. Whole-batch “first part” currently carries all plate production cost and “additional” means extra post labor; do not imply it is a physical marginal production cost.

Hidden Maker values must be discoverable through summaries/diagnostics. Current breakdown exposes labor/fulfillment values but no complete diagnostics for all hidden rates/policies. Material/electricity/machine breakdown rows currently show one entered input's cost even when totalBaseCost scales by q.

## Numeric truth cases

| Inputs | Intended result |
| --- | --- |
| 100 g, 10% waste, 20/kg, q=3 per-part | material 6.60 |
| Same, whole-batch | material 2.20 |
| 200 W, 2 h, 0.26/kWh | electricity 0.104 for one run; 0.312 for three per-part runs |
| Machine 1/h, same hours | 2 for one batch run; 6 for three per-part runs |
| Labor 30/h, design 10 min, post 5 min, q=3, complexity 1 | design 5 + post 7.50 = 12.50 |
| Fixed overhead 2/order, q=3 | intended 2 in either interpretation; recovered per-part charges 6 |
| Order minimum 10.20, round-up increment 1 | net target 11, not 33 for q=3 |
| Net target 100, fee 3% + 0.30 | gross 103.4020618557 before increment rounding |
| Same with increment 1 | customer 104; fee 3.42; net received 100.58 |

The recovery test suite characterizes current behavior, including deviations. A rebuilt suite must assert intended rules and must not simply preserve the known-gap expectations as desired behavior.

Source anchors are line hints for source viewers; use the corresponding numeric line in local/GitHub views when an HTML preview ignores the fragment.
