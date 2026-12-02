# Open Door: Roadmap for DBJ

One page. Claude Community Caribbean Impact Lab, Tech Beach, 2 December 2026.

**Open Door is DBJ's prequalification funnel.** Its two recovery and growth programmes total J$12B (M5 J$10B, ORBIT J$2B). Open Door turns the many who hear about it into the few ready to borrow: registered, matched to the right programme in two minutes on a phone, and walking into the right lender with the right papers. Unregistered businesses get the steps to register, not a dead end. It works today on DBJ's public information. It is the experience layer on top of what DBJ is already building (its credit-assessment pilot, its incoming loan management system and its digitised guarantee process, per the Impact Lab deck), not a competitor to them.

## Fix first

1. **Own one programme file.** Today the terms sit across six DBJ pages and many press releases, and they disagree (M5 collateral help is 80% on DBJ's page while press quotes 90%, which is ORBIT's; lenders still ask for a tax "Certificate", which the Letter replaced in 2015). Open Door's `data/jamaica.json` is that file. DBJ checks it, owns it and updates it when terms change, and every page, app and partner reads from it.
2. **Name the lenders.** The M5 page shows its lenders as logos only, and the lender list doesn't say which are banks, credit unions or microfinance. A business can't act on a logo.
3. **A checklist written for the borrower.** DBJ's document checklist is written for the lender. Owners need one list in plain words, by programme, before their first visit.
4. **A referral hand-off.** The "show this to the loan officer" summary becomes a referral the owner chooses to send to a lender. Then DBJ can see where people drop off between finding a programme and getting a decision.

## DBJ's pipeline view

Every result says **Ready now**, **Ready next** (gaps that close in weeks) or **Building up** (steps in order). Counted, that tells DBJ how much demand can borrow today, how much is weeks away, and where registration help, records or a plan would unlock the most. Success is measured past the loan: loans disbursed, plus jobs kept or created, revenue, and business survival at 12 months.

## Get the word out

- **Influencers:** trusted local voices (parish leaders, market associations, radio and social media) share one link and one WhatsApp file.
- **Testimonials:** short videos from the first businesses funded through the pilot, shown in the finder and by lenders.

## Where AI helps

- **Plain words and translation.** First drafts of programme text in English, Spanish, French and Kreyòl, reviewed by people before they go live.
- **A WhatsApp and SMS front door.** The same rules file answers "which programme?" by chat, for owners with weak signal or no data. AI explains; the rules decide who fits.
- **Paperwork pre-checks.** Flag a missing Tax Compliance Letter or unsigned form before the lender sees the file, so fewer applications bounce.
- **Gap spotting.** Read anonymised finder results to show DBJ which needs, parishes and sectors no programme covers.

## Where a person stays in charge

- **Every credit decision.** The finder only guides. The lender's officer and DBJ decide, and the app says so on every result.
- **The rules file is policy.** Changes need two named DBJ approvers, with the date and source recorded.
- **Exceptions and hard conversations.** Declines, arrears and hardship after a disaster stay with people.
- **Translations.** Native speakers sign off Kreyòl, French and Spanish.
- **Privacy.** Answers stay on the owner's phone unless they choose to send a referral.

## 30 / 60 / 90 days

| | What | Proof |
|---|---|---|
| 30 | DBJ checks the rules file and confirms ORBIT's remaining funds. Pilot in St. Elizabeth and Westmoreland with two banks and one microfinance lender. Host on a DBJ address. Lender links run through DBJ's Channel, Relationship & Marketing Division. | Finder completions; referrals; owners arriving with complete papers; approved loans per credit officer hour |
| 60 | WhatsApp and SMS chatbot from the same file (the WhatsApp and text hand-off is live today and works offline). Consent-based referral to lenders. Plain-words checklist live. Cash-flow helper: weekly sales and costs in, monthly cash left shown to the owner, never as a credit score. | Days from first visit to decision; drop-off by step |
| 90 | Second country file with a Caribbean partner (see Next islands) to prove "settings, not code". Publish the open data format. | A second country live without changing the code |

## Proof it matches correctly

Tested on 55 made-up businesses with expected matches worked out from DBJ's rules: 55 of 55 got the right programme first and the right readiness level, against a 90% target. The primary customer, a storm-hit micro farmer in St. Elizabeth, is also checked through to the loan officer's summary (docs/HANDOFF-EXAMPLE.md). The test also caught three rule faults on its first run. DBJ reruns it (`node tools/check-matches.js`) every time a programme changes.

## Next islands

Most national development banks in the region lend direct, so the closest matches to DBJ are regional. Start with: **(1) the Eastern Caribbean Partial Credit Guarantee Corporation**, which guarantees bank and credit union loans in six hurricane-exposed OECS states (one partner, six countries); **(2) the Caribbean Development Bank**, which funds DBJ and the national development banks through credit lines; **(3) Saint Lucia Development Bank**, with CDB lines, Green Climate Fund on-lending accreditation and hurricane exposure. Details: docs/CARIBBEAN-PARTNERS.md.

## What it costs to run

A static site of about 120 KB (one shareable file of about 100 KB) with no servers, accounts or customer data. Updating a programme is an edit to one file.

Open source (MIT). Built only on DBJ's public information and made-up example data.
