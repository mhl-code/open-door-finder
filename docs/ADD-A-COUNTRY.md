# Add a country

Open Door holds no country rules in code. A country is one data file.

1. Copy `data/jamaica.json` to `data/<country>.json`, for example `data/barbados.json`.
2. Change `country` (name, default language, date checked).
3. Edit `questions`. Keep the ids the programmes use, or change both together. Set the sales bands to your own enterprise size chart.
4. Replace `programmes` with your development bank's. For each one:
   - `requires`: conditions that must all hold, or it is hidden. Unanswered questions never hide a programme.
   - `boosts`: conditions that add points, each with a plain "why" line.
   - `facts`, `bring`, `howTo`, `lenders`, `sources` and a `verify` note for anything you couldn't confirm.
5. Replace `lenders` with your on-lending institutions and their type (`bank`, `cu`, `mfi`, `bs`, `inv`). `lenderOrder` sets which types are listed first for small or informal businesses.
6. Translate every text field: `{ "en": "...", "es": "...", "fr": "...", "ht": "..." }`. Have a native speaker check each language before launch.
7. Write a made-up `demo` story. Never use real customer data.
8. Open `index.html?country=<country>` and walk the demo and three more cases.
9. Build the offline file: `python3 tools/build-single.py <country> > open-door-<country>.html`.
10. Add every source and its date to `SOURCES.md`.
11. Set `readiness.gaps` for your country's papers and steps (see below).
12. Run `node tools/check-matches.js <country>` and `node tools/check-conflicts.js <country>`.

## Conditions

```
{ "q": "storm", "in": ["yes"] }
{ "q": "size", "notIn": ["large"] }
{ "any": [ { "q": "size", "in": ["micro"] }, { "q": "registered", "in": ["no"] } ] }
```

## Sources and overrides

Every rule has a source tier, set in `sourceTiers` with a rank (higher wins):

```
"sourceTiers": { "dbj-direct": {rank 4}, "dbj-public": {rank 3}, "gov-press": {rank 2},
                 "group-notes": {rank 1}, "prototype": {rank 0} },
"baseTier": "dbj-public",   // what the rules in "programmes" count as
"minTier":  "gov-press"     // sources below this are checked but never change the app
```

A single rule can sit lower than the base with `ruleTiers`, for example
`"ruleTiers": { "req:amount": "prototype", "fact:pool": "gov-press" }`.

When the development bank tells you a rule directly, don't edit the programme. Add an entry to `overrides`:

```
{ "id": "m5-rebuild-cap", "tier": "dbj-direct", "source": "DBJ, email to the team", "date": "2026-12-05",
  "what": { "en": "Rebuild cap confirmed at J$50M", ... },
  "programmes": ["m5-rebuild"],
  "requires": [ { "q": "amount", "notIn": ["gt50"] } ],   // replaces the rule on the same question
  "facts":    [ { "k": "amount", "v": "J$50,000,000" } ], // replaces the fact with the same key
  "boosts":   [ ... ],                                     // added to the ranking
  "verify":   { "en": "..." },
  "notes":    [ { "id": "unregistered", "if": [...], "text": {...} } ] }  // replaces the note with that id
```

An override replaces a rule only if its tier is at least as high as the rule's. The card then shows "Rule updated: … (DBJ, said directly, 2026-12-05)", so the borrower and the loan officer can see where it came from. `tools/check-conflicts.js` lists each override as applied, agrees or outranked.

## Readiness: ready now, ready next, building up

`readiness.gaps` lists what a business may be missing, in the order to fix it. Each gap has a condition, a `size` (`weeks` or `months`), a title and a `how` line, plus an optional `note` that names its source and whether it is confirmed (shown in smaller type).

- **Ready now:** at least one loan fits today. Any gaps are shown as ways to open more options.
- **Ready next:** no loan fits yet, and there are no more than `nextMaxGaps` gaps, all of size `weeks`.
- **Building up:** anything longer. The first gap is shown as the step to take this week.

`readiness.notLoans` lists programmes that don't count as a loan (Jamaica: the voucher). The tier and the gaps go into the summary the loan officer sees, so DBJ can count who is ready now, next and later.

## Rule changes are policy

Treat the data file like policy, not content. Record who approved each change, when, and the source.
