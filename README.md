# Open Door: a financing finder for development finance

**A few questions in, the right programme and lender out.**

Built at the Claude Community Caribbean Impact Lab, Tech Beach Retreat, Jamaica, 2 December 2026.
For the Development Bank of Jamaica (DBJ) first. For the Caribbean next.

> Independent prototype. Not an official DBJ service. Uses only DBJ's public information and made-up example data. It gives guidance, never approvals: a person at the lender makes every credit decision.

## The problem

DBJ is a wholesale bank. It doesn't lend to businesses directly: it funds banks, credit unions and microfinance lenders, which lend on. So the baker in St. Elizabeth whose roof and oven went in Hurricane Melissa has to know that a J$50 million recovery loan at 8% exists, that she applies at her bank and not at DBJ, and that a DBJ guarantee can stand in for the collateral she doesn't have. Most don't.

Open Door is DBJ's prequalification funnel. It turns the many businesses who hear about the J$12 billion pool (M5 J$10B, ORBIT J$2B) into the few who are ready to borrow: registered, matched to the right programme, and walking into the right lender with the right papers.

## What it does

1. Eight plain-language questions, one per screen, big tap targets: need, hurricane damage, sector, yearly sales, time in business, registration, collateral, amount.
2. It returns the best-fitting programmes, ranked, each with:
   - why it fits, in one line
   - the key terms (amount, rate, term, grace period, collateral help)
   - what to bring, built from the answers
   - which lenders to visit, with microfinance and credit unions first for micro or informal businesses
   - a plain-words explainer for each hard term (collateral, guarantee, microfinance, grace period, Tax Compliance Letter, why not DBJ directly)
   - the source and the date it was checked
3. "Show this to the loan officer": a short summary the owner copies or shows at the counter, so the first meeting starts in the right place.
4. Honest gaps: if the business isn't registered, it offers no loan and shows how to register, then come back. If it is too new, too large or needs more than J$50 million, it says what to do first.
5. Live status: ORBIT is flagged as close to fully committed and ranks below M5 where both fit. The Credit Enhancement Facility is shown as what it is: a guarantee on top of a loan, not extra money.

Try the example: tap **See an example: a baker after the hurricane**.

## Built to scale across the Caribbean

| Design rule | How |
|---|---|
| Rules as settings, not code | Every question, programme, lender, document and rule is in `data/jamaica.json`. `app.js` holds no country logic. Another country copies the file and changes it. See `docs/ADD-A-COUNTRY.md`. |
| English, French, Kreyòl, Spanish from day one | All text, including programme text, ships in four languages. One tap switches. |
| Phone-first, weak signal | No images, no web fonts, no frameworks, no tracking. About 70 KB in total. After the first visit it opens with no signal (service worker). |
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
bring       documents always needed, plus documents added by answer
glossary    plain-words explanations
lenders     id, name, type (bank, credit union, microfinance, building society)
lenderOrder which lender types to list first for small or informal businesses
demo        the example story and its answers
```

A condition is `{ "q": "storm", "in": ["yes"] }`, `{ "q": "size", "notIn": ["large"] }` or `{ "any": [ ...conditions ] }`. An unanswered question never hides a programme.

Every text field is `{ "en": "...", "es": "...", "fr": "...", "ht": "..." }`.

## Tested: 43 of 43 made-up businesses matched correctly

`data/test-profiles.json` holds 43 made-up businesses (a storm-hit baker, an unregistered vendor, a large manufacturer and so on). For each, the expected programmes were worked out by hand from DBJ's published eligibility, with the reason written next to it. A profile passes when the finder's first result is one of the expected programmes and nothing it isn't eligible for appears.

Run it: `node tools/check-matches.js` (uses the same engine as the page; target 90%).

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
tools/check-matches.js runs the 43-profile match test
data/test-profiles.json made-up test businesses and expected matches
docs/ROADMAP.md       one-page roadmap for DBJ
docs/DEMO-SCRIPT.md   2-minute demo script
docs/ADD-A-COUNTRY.md how another country plugs in
SOURCES.md            every source and what it supports
```

## Licence

MIT. See `LICENSE`.
