# Question bank review (Dec 2026)

Nothing in this folder is used by the game. The importer only reads `data/sheet/`.

## Files
- `technicals-batch-2.csv`: 364 new Daily Climb prompts, #57 to #420, all `Draft`. Same columns as the sheet plus a `Difficulty` column (Easy/Medium/Hard) that the importer ignores. Paste rows into the Technicals tab, review, then mark them `Checked`.
- This file: fixes suggested for the existing 56 prompts, and the new prompts worth a second look.

## Coverage
- Today: 56 prompts = 8 days (Jan 11 to Jan 18). Day 9 (Jan 19) starts repeating.
- With all 420: exactly 60 days with no repeats (Jan 11 to Mar 11). Checked with the real rotation code.
- Only `Checked` prompts count once 7+ are checked. 420 drafts with 30 checked = a 30-prompt rotation (4 days).

## Suggested fixes to the existing 56

No typos found. No exact duplicates.

**Ranking looks off**
- **T035 profitability metric:** ROA/ROE are Corner, NOPAT/ROIC are VP. ROE is only Intern in T036. Suggest ROA/ROE to Analyst, ROIC to Corner, NOPAT to VP.
- **T031 never on the income statement:** "Raising debt" and "Issuing preferred stock" are Corner but they're as basic as "Dividends" (Mailroom). Suggest moving them to Intern and putting something like "Purchase of intangibles" or "Changes in deferred revenue" at Corner.
- **T002 current asset:** "Other current assets" is a catch-all at Analyst. Anyone can say it. Suggest Mailroom or Intern.
- **T012 subtract to get EV:** NOLs at Corner is debated (your note already says so). Fine if the reveal explains it.

**Questionable answers**
- **T030 elite boutiques:** Ducera (restructuring) and LionTree (media) usually aren't on elite boutique lists. Guggenheim and Qatalyst are debatable. Check a current list or rename the prompt "Name an independent advisory bank".
- **T040 industry multiple:** "Price/MCFE" isn't a common multiple and "EV/Unique visitors" is dated. Suggest EV/EBITDAX, EV/Production or EV/Proved reserves instead.
- **T052:** the note says LIBOR is now SOFR. No answer needs changing.

**Overlaps**
- **T009 and T039** (valuation methods) share most answers. If both stay, a player can get the same answer key two days apart. Suggest keeping T039 and making T009 "Name one of the three main valuation methods" or cutting it.
- **T016 and T045** (raises cost of equity / raises WACC) share size and country risk at Corner. OK to keep, just know they overlap.
- Naming: T009 says "Liquidation analysis", T039 says "Liquidation value". Pick one so aliases work the same.

**Too few answers (5 to 7)**
T004, T012, T019, T029, T033, T041, T042, T043, T044, T045, T046, T047, T049, T050, T052, T054.
T043, T044 and T052 are the worst: their answers are long sentences nobody types word for word, so they almost always go to the AI, which caps at VP. Corner is nearly impossible on those. Add short versions (e.g. "control premium", "earnouts", "secured", "call protection") as answers or aliases.

## New prompts to double-check

These are correct to my knowledge but are judgment calls or niche:
- **#67 deferred tax liability / #68 deferred tax asset:** check the deeper items (undistributed foreign earnings, capitalized R&D for tax).
- **#73 reduces retained earnings:** buybacks only hit RE if shares are retired. Noted in the row.
- **#72 OCI components:** equity securities moved out of OCI in 2018. Noted in the row.
- **#98 GAAP vs IFRS and #99 lease rules:** worth confirming against your source.
- **#100 hits net income but not EBITDA:** depends on how a company defines EBITDA.
- **Enterprise value prompts** (#153 to #155): "changes equity value but not EV" assumes the textbook view that financing doesn't change EV.
- **Industry metric prompts** (bank, REIT, O&G, insurance, utility, pharma, homebuilder, trucking, marketplace): rankings are my best guess at what's common vs deep.
- **#173 pre-revenue valuation** (Berkus, scorecard, First Chicago): startup methods, not classic IB. Keep or cut.
- **#256 liability management** (uptier, drop-down, double dip) and **#388 continuation vehicles:** current and real, but advanced for most students.
- **#403 to #404 takeover rules / board duties** (Revlon, Unocal, Williams Act): more legal than technical. Keep as Hard or cut.
- **Excel prompts, #363 to #366** (functions, modeling mistakes, circular references, balance sheet not balancing): not "technicals" in the strict sense but common in interviews.

Most new prompts have 6 answers (one or two per tier). Any other correct answer still goes to the AI grader, which can award up to VP.
