# What the loan officer receives

The primary customer: a made-up micro farmer in St. Elizabeth whose crops were lost in Hurricane Melissa. She is registered with RADA, keeps some sales records, has no collateral and needs under J$1 million to replant. She answers nine questions on her phone, then shows or sends this summary to the loan officer:

```
My business (from the Open Door finder):
Business name: ____
Contact (phone or email): ____

Need: Restock, pay staff, keep the doors open
Hurricane damage: Yes
Type of business: Farming, fishing or livestock
Yearly sales: Under J$15 million
Time in business: More than 2 years
Registered, with Tax Compliance Letter: Yes, both
Sales records: Some, on paper or my phone
Security for a loan: No
Amount: Under J$1 million

Readiness: Ready now
What's missing: Put your records in order

I would like to ask about: M5 Recovery: Reboot; AgriBiz loan; Credit Enhancement Facility (collateral help)
```

What the officer gets: a pre-checked file. It gives her need, sector, size, years trading, registration, records, collateral and amount, plus her readiness level, what is still missing, and which DBJ programmes she qualifies for. She fills in her business name and contact by hand, because the finder sends and stores nothing. The officer makes every credit decision.

This summary is checked automatically: `node tools/check-matches.js` fails if it loses the readiness line, the matched programme or the name and contact lines.
