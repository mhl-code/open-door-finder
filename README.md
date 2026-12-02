# Open Door: a financing finder for development finance

**A few questions in, the right programme and lender out.**

Built at the Claude Community Caribbean Impact Lab, Tech Beach Retreat, Jamaica, 2 December 2026.
For the Development Bank of Jamaica (DBJ) first. For the Caribbean next.

> Independent prototype. Not an official DBJ service. Uses only DBJ's public information and made-up example data. It gives guidance, never approvals: a person at the lender makes every credit decision.

## The problem

DBJ is a wholesale bank. It doesn't lend to businesses directly: it funds banks, credit unions and microfinance lenders, which lend on. So the baker in St. Elizabeth whose roof and oven went in Hurricane Melissa has to know that a J$50 million recovery loan at 8% exists, that she applies at her bank and not at DBJ, and that a DBJ guarantee can stand in for the collateral she doesn't have. Most don't.

Open Door is DBJ's prequalification funnel. It turns the many businesses who hear about the J$12 billion pool (M5 J$10B, ORBIT J$2B) into the few who are ready to borrow: registered, matched to the right programme, and walking into the right lender with the right papers.

## What it does

1. Nine plain-language questions, one per screen, big tap targets: need, hurricane damage, sector, yearly sales, time in business, registration, sales records, collateral, amount.
2. It says how ready the business is, at the top, in plain words:
   - **Ready now:** fits a programme today. Take these papers to this lender.
   - **Ready next:** one or two gaps that close in weeks (register, get the Tax Compliance Letter). Here's where to go.
   - Under J$2 million, a registered business still waiting on its Tax Compliance Letter can be ready now for a lender's own small loan that lists only a TRN (not DBJ funds; see the thresholds table in SOURCES.md).
   - **Building up:** a few steps away. Do them in this order, starting this week.
3. It returns the best-fitting programmes, ranked, each with:
   - why it fits, in one line
   - the key terms (amount, rate, term, grace period, collateral help)
   - what to bring, built from the answers
   - which lenders to visit, with microfinance and credit unions first for micro or informal businesses
   - a plain-words explainer for each hard term (collateral, guarantee, microfinance, grace period, Tax Compliance Letter, why not DBJ directly)
   - the source and the date it was checked
4. "Show this to the loan officer": a short summary the owner copies or shows at the counter, so the first meeting starts in the right place. It includes the readiness level and any gaps.
5. Honest gaps: if the business isn't registered, it offers no loan and shows the steps to get ready. If it is too large or needs more than J$50 million, it says what to do instead.
6. Sources shown and ranked: every rule says where it came from. DBJ's own word beats its public pages, which beat press reports, which beat anything else. When DBJ confirms a rule, it goes in as an override and the card shows "Rule updated" with the source and date (see docs/CONFLICTS.md).

Try the example: tap **See an example: a baker after the hurricane**.

## Why the J$2 million line matters

Most DBJ-backed loans are small. In 2024/25 DBJ's microenterprise lending averaged about J$391,000, and at least about 80% of those loans were under J$2M (our calculation from DBJ's reported totals, not a published figure; source: Impact Lab group notes). That is why the finder splits amounts at J$2M and checks lenders' own small-loan rules there.

## DBJ's pipeline view

Every result is tagged Ready now, Ready next or Building up. Counted across users, that is DBJ's pipeline: how many businesses can borrow today, how many are weeks away, and how many need help first (registration, records, a plan). It shows where DBJ's money can go now and where technical assistance or partners like JBDC would unlock the most demand.

## Built to scale across the Caribbean

| Design rule | How |
|---|---|
| Rules as settings, not code | Every question, programme, lender, document and rule is in `data/jamaica.json`. `app.js` holds no country logic. Another country copies the file and changes it. See `docs/ADD-A-COUNTRY.md`. |
| English, French, Kreyòl, Spanish from day one | All text, including programme text, ships in four languages. One tap switches. |
| Phone-first, weak signal | No images, no web fonts, no frameworks, no tracking. About 120 KB in total; the single shareable file is about 100 KB. After the first visit it opens with no signal (service worker). |
| Hand-off with no data | "Send to WhatsApp" and "Send by text message" put the loan-officer summary in the owner's own app. WhatsApp opens with no data and sends when signal returns; a text needs phone signal only. Nothing is sent until the owner presses Send. A WhatsApp chatbot stays on the 60-day roadmap. |
| Works with no internet at all | `open-door-jamaica.html` is one self-contained file. Send it by WhatsApp or USB and it opens in any phone browser offline. |
| Open data formats | Plain JSON, documented below. |
| Open source | MIT licence. |
| Privacy | Answers stay on the phone. Nothing is sent anywhere. |

## Run it

- Online: serve the folder with any static host (GitHub Pages works). Open `index.html`.
- Locally: `python3 -m http.server` in this folder, then open http://localhost:8000.
- Offline single file: open `open-door-jamaica.html` directly.
- Another country's file: `index.html?country=<name>` loads `data/<name>.json`.
- Rebuild the single file after editing data: `python3 tools/build-single.py jamaica > open-door-jamaica.html`.

## The data file

```
country     name, default language, date checked
questions   id, text, options (v + label), optional help and showIf
programmes  id, name, plain summary, base score,
            requires  [conditions that must all hold, else hidden]
            boosts    [conditions that add points, each with a "why" line]
            facts, bring, howTo, lenders, glossary terms, sources, verify note
notes       messages shown when conditions hold (e.g. not registered)
readiness   gaps (condition, size weeks|months, title, how), tier labels
sourceTiers source ranking; baseTier, minTier; overrides from higher sources
bring       documents always needed, plus documents added by answer
glossary    plain-words explanations
lenders     id, name, type (bank, credit union, microfinance, building society)
lenderOrder which lender types to list first for small or informal businesses
demo        the example story and its answers
```

A condition is `{ "q": "storm", "in": ["yes"] }`, `{ "q": "size", "notIn": ["large"] }` or `{ "any": [ ...conditions ] }`. An unanswered question never hides a programme.

Every text field is `{ "en": "...", "es": "...", "fr": "...", "ht": "..." }`.

## Tested: 55 of 55 made-up businesses matched correctly

`data/test-profiles.json` holds 55 made-up businesses (a storm-hit baker, a St. Elizabeth farmer, an unregistered vendor, a large manufacturer and so on). For each, the expected programmes were worked out by hand from DBJ's published eligibility, with the reason written next to it. A profile passes when the finder's first result is one of the expected programmes and nothing it isn't eligible for appears.

Each profile also states its expected readiness level. The primary customer, a storm-hit micro farmer in St. Elizabeth, is also walked through to the loan officer's summary, and the test checks that summary (see `docs/HANDOFF-EXAMPLE.md`; `node tools/check-matches.js --show` prints it). Run it: `node tools/check-matches.js` (uses the same engine as the page, with overrides applied; target 90%). `node tools/check-conflicts.js` lists where sources disagree.

The first run scored 26 of 33 and caught three rule faults, now fixed in the data file: M5 Refinance had no J$50M cap, the Credit Enhancement Facility was shown to unregistered businesses (DBJ requires registration), and the general SME loan outranked ORBIT and AgriBiz for businesses in their sectors. Ten more profiles were then written fresh as a check. Result: 43 of 43 (100%). After the Impact Lab briefing (registration required for every loan; ORBIT nearly committed), the expected results for unregistered businesses were updated to "no loan, register first" and the test still passes 43 of 43.

## What is verified and what isn't

See `SOURCES.md`. In short: M5 recovery, ORBIT, AgriBiz, the SME loan and the Credit Enhancement Facility terms come from DBJ's own pages, checked 2 December 2026. The microfinance lender list and the technical-assistance voucher come from an older DBJ guide and are marked "confirm" in the app.

## Files

```
index.html            the page
app.js                the engine (no country rules)
sw.js                 offline cache
data/ui.json          interface text in four languages
data/jamaica.json     Jamaica's questions, programmes, lenders and rules
open-door-jamaica.html  single offline file
tools/build-single.py builds the single file
tools/check-matches.js runs the 55-profile match, readiness and handoff test
docs/HANDOFF-EXAMPLE.md the St. Elizabeth farmer's summary, as the loan officer sees it
tools/check-conflicts.js lists where sources disagree and which wins
docs/CONFLICTS.md the conflict table
docs/CHECKLIST-CHECK.md the group's application checklist, item by item against DBJ
data/test-profiles.json made-up test businesses and expected matches
docs/ROADMAP.md       one-page roadmap for DBJ
docs/DEMO-SCRIPT.md   2-minute demo script
docs/ADD-A-COUNTRY.md how another country plugs in
docs/CARIBBEAN-PARTNERS.md development banks and funders to work through next
SOURCES.md            every source and what it supports
```

## Licence

MIT. See `LICENSE`.
