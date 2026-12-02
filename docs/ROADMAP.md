# Open Door: Roadmap for DBJ

One page. Claude Community Caribbean Impact Lab, Tech Beach, 2 December 2026.

**Open Door is DBJ's prequalification funnel.** DBJ has announced a J$12B pool (M5 J$10B, ORBIT J$2B). Open Door turns the many who hear about it into the few ready to borrow: registered, matched to the right programme in two minutes on a phone, and walking into the right lender with the right papers. Unregistered businesses get the steps to register, not a dead end. It works today on DBJ's public information.

## Fix first

1. **Own one programme file.** Today the terms sit across six DBJ pages and many press releases, and they disagree (M5 collateral support is 80% on DBJ's page and 80 to 90% elsewhere; the tax document is a "Certificate" in one place and a "Letter" in another). Open Door's `data/jamaica.json` is that file. DBJ checks it, owns it and updates it when terms change, and every page, app and partner reads from it.
2. **Name the lenders.** The M5 page shows its lenders as logos only, and the lender list doesn't say which are banks, credit unions or microfinance. A business can't act on a logo.
3. **A checklist written for the borrower.** DBJ's document checklist is written for the lender. Owners need one list in plain words, by programme, before their first visit.
4. **A referral hand-off.** The "show this to the loan officer" summary becomes a referral the owner chooses to send to a lender. Then DBJ can see where people drop off between finding a programme and getting a decision.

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
| 30 | DBJ checks the rules file and confirms ORBIT's remaining funds. Pilot in St. Elizabeth and Westmoreland with two banks and one microfinance lender. Host on a DBJ address. | Finder completions; referrals; owners arriving with complete papers |
| 60 | WhatsApp and SMS version from the same file. Consent-based referral to lenders. Plain-words checklist live. | Days from first visit to decision; drop-off by step |
| 90 | Second country file with a Caribbean partner to prove "settings, not code". Publish the open data format. | A second country live without changing the code |

## Proof it matches correctly

Tested on 43 made-up businesses with expected matches worked out from DBJ's rules: 43 of 43 got the right programme first, against a 90% target. The test also caught three rule faults on its first run. DBJ reruns it (`node tools/check-matches.js`) every time a programme changes.

## What it costs to run

A static site of about 70 KB with no servers, accounts or customer data. Updating a programme is an edit to one file.

Open source (MIT). Built only on DBJ's public information and made-up example data.
