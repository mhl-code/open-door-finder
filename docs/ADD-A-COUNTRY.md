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

## Conditions

```
{ "q": "storm", "in": ["yes"] }
{ "q": "size", "notIn": ["large"] }
{ "any": [ { "q": "size", "in": ["micro"] }, { "q": "registered", "in": ["no"] } ] }
```

## Rule changes are policy

Treat the data file like policy, not content. Record who approved each change, when, and the source.
