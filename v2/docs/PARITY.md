# v0.8 → v2 feature parity

Status: ✅ in v2 · 🟡 partial · ⏳ not yet (planned) · ➖ not carried over on purpose (reason given)

Last full audit: 2026-09-26. Two independent passes compared every tab, wizard step, scenario and slider in `FinancialPlanner_v0_8.py` with v2 and checked each item in the running app.

Data compatibility is ✅ for everything: v2 reads and writes the same household files and never drops keys, so features not rebuilt yet keep their data.

## Accounts & data
| Feature | Status | Notes |
|---|---|---|
| Cloudflare Access sign-in (header) | ✅ | Same header. The email login is a dev/LAN fallback; set `ALLOW_DEV_LOGIN=0` behind Cloudflare |
| Households: create, join by code, switch | ✅ | Same `households_index.json` and `households/<id>.json` |
| Standard or encrypted household at creation | ✅ | Same cipher, verified against v0.8-format files; passphrase needs 8+ characters and confirmation |
| Household & members page (rename, member list, remove member, invite code) | ✅ | v0.8 Users tab. Rename backs up the index and household file first |
| Admin: test household with a demo | ✅ | Isolated `_test_` household (no backups, per policy). The Test mode banner's **Exit** deletes it and returns to your own household; admins can clean up all their test households |
| Auto-save with backups before every write | ✅ | Load-then-merge, 10 rolling backups, atomic writes |
| Named scenarios (save/load/rename/delete) | ✅ | Stored in the household file like v0.8 |
| Scenario comparison + what-if buttons | ✅ | Side-by-side chart and inputs table; quick what-ifs save "Current Plan (before what-if)" first |
| Scenario matrix: every life scenario × every economy (as planned, weak/strong markets, high inflation, crash at retirement, 1970s-style, real history) | ✅ | New in v2. Same market paths in every cell; verdict per scenario (holds up / fragile / falls short); median net-worth chart per economy; in PDF/Excel/JSON reports |
| New life scenario builder (number of kids and birth years, a move, retirement ages, lifestyle) | ✅ | New in v2 |
| JSON export/import (v0.8, V14, V13 formats) | ✅ | V13 migration covered by a test |
| Reset to defaults | ✅ | |
| Demo households | ✅ | Re-tuned for the corrected math (originals kept); each explains what changed |
| Version history | ✅ | Last 10 saves plus one snapshot a day for 120 days; preview and restore |
| Sidebar quick summary | ✅ | Net worth, income, spending, kids · homes, location, alert counts |
| Help for each page | ✅ | Help button in the header (v0.8 tab "What this tab does" text) |
| "What's new" changelog | ⏳ | |
| About panel | ⏳ | Minor |

## Guided setup (v0.8 wizard, phase 1 + 2)
| Feature | Status | Notes |
|---|---|---|
| Single or couple, names, emojis, ages, marriage year | ✅ | |
| Tax filing status | ✅ | Couples choose joint or separate |
| Location: country → state → city, planned moves | ✅ | |
| Income, raise, retirement age, job changes | ✅ | Warns when a change falls after retirement |
| Career stages (label, ages, salary, raise %) | ✅ | Optional; replaces the single income. Warns when a stage runs past retirement |
| Savings, retirement accounts, 401(k) contribution | ✅ | |
| Social Security: estimate or from statement; insolvency toggle | ✅ | Estimate uses the 2026 SSA formula |
| Housing: rent / own (value, mortgage, rate, years, property tax) / other; buying later | ✅ | |
| Children (name, birth year, school, college) | ✅ | |
| Spending style | ✅ | Now a calibrated slider with milestones (see Spending) |
| Household bills (utilities, water & garbage, internet, subscriptions, pets, other) | ✅ | Garbage is asked together with water, not double counted |
| Vacation budget | ✅ | Asked under big plans; goes into household "Family Vacations" (not also a recurring cost) |
| Healthcare: employer premium share, marketplace/bridge premium, out-of-pocket, HSA balance and contribution | ✅ | |
| Custom one-time and recurring purchases | ✅ | |
| Planning horizon per person | ✅ | |
| Check-in cadence | ✅ | New in v2 |

## People & income
| Feature | Status |
|---|---|
| Names, emojis, current year, marriage year | ✅ |
| Age, net worth, retirement age, life expectancy, SS benefit | ✅ (+ SS claim age, pre-tax balance) |
| Income, raise %, job changes (with optional new raise %) | ✅ |
| Career phases (salary, raise, bonus, RSUs with vesting, options) | ✅ Style defaults per phase; RSU income ramps over the vesting period |
| Pooled / Separate finances with split % | ✅ |
| Single-person plans | ✅ |
| Pensions & annuities (start age, COLA, survivor %, taxable share, annuity purchase) | ✅ New in v2 |
| Guided mode / tab walkthroughs | ➖ The guided setup plus per-page Help replace it |
| Tab visibility settings | ➖ v2 navigation has no tabs to hide |

## Spending
| Feature | Status | Notes |
|---|---|---|
| Per-person categories (grouped) + location/lifestyle templates | ✅ | Data option: BLS/BEA calibrated (default) or v0.8 original (audited) |
| Spending-level slider with milestones | ✅ | New: one slider per adult (or both), categories follow; manual edits kept in proportion |
| Shared household categories, add/remove custom | ✅ | |
| Recurring expenses (frequency, start/end, inflation, financing, owner) | ✅ (financing now actually applied) | |
| One-time purchases (financing, asset type, appreciation) | ✅ (edit & delete, which V13 lacked) | |
| Loans & debts (student, car, card: balance, rate, payment, extra; payoff year; counts against net worth) | ✅ | New in v2 (Spending → Loans) |
| Custom named templates per location | ✅ | Save, edit, delete; offered as a lifestyle for that place in Moves, Assumptions and Spending |
| Save a template as a new city | ✅ | Creates the place under My places, taxed and priced like the source |
| Custom locations / world map | ✅ | My places (map position, taxed like, prices like); Where you live page with Equal Earth map and flight paths |

## Where you live (v0.8 Settings → location timeline)
| Feature | Status |
|---|---|
| Location & lifestyle timeline (moves) | ✅ Now three lanes: where, which home (or renting, homes rented out), kids at home; also on the Dashboard |
| Timeline Gantt, "now / next 5 years", relocation journey text | ✅ |
| Everyday prices and rent follow moves | ✅ New; can be turned off to match v0.8 |
| Tax rules per location, including countries | ✅ |

## Who owns what (new in v2; v0.8 had only Pooled/Separate finances)
| Feature | Status | Notes |
|---|---|---|
| Separate vs marital property, year by year (cash, retirement accounts, each home) | ✅ | Labels only: totals, taxes and success rates never change |
| Rules from the state (community property vs equitable distribution), editable for a prenup | ✅ | Pay during marriage marital or separate; growth/rent on separate property per state; marital split % |
| Separate part of today's balances, with a wedding-day growth helper | ✅ | Couples marrying later: everything stays separate until the wedding year |
| Homes: separate money put in, equity shared by contributions | ✅ | Pro-rata contribution method (planning estimate) |
| Gifts & inheritances | ✅ | Cash in that year, not taxed as income; separate or joint |
| Warning when separate money pays shared costs | ✅ | Page, Dashboard insight |
| Division snapshot for any year | ✅ | |
| Check-ins record the separate part of balances | ✅ | Otherwise carried forward from the projection |
| Guided setup question | ✅ | Separate balances, prenup, expected inheritances |
| Reports | ✅ | PDF section, Excel sheets, JSON |

## Linked accounts (new in v2)
| Feature | Status | Notes |
|---|---|---|
| CSV import (Fidelity positions export, generic account/balance files) | ✅ | No setup; re-import to update |
| Optional automatic sync via SnapTrade (read-only, daily) | ✅ | Personal or commercial keys; connect/reconnect portal; background sync |
| Account mapping: owner, kind, separate property, include | ✅ | Kept across syncs |
| Check-ins start from linked balances (after you confirm they're complete) | ✅ | Otherwise a "Use these" hint |
| Broken-connection banners | ✅ | Linked accounts and Check-ins |

## Kids
| Feature | Status |
|---|---|
| Children list, duplicate-name prevention | ✅ |
| Template location & lifestyle, public/private school, college type & location | ✅ |
| Cost by age range, lifetime and peak | ✅ |
| CSV export/import of the per-age cost table | ✅ (per child) |
| Template explorer (costs by age before adding a child) | ✅ |
| 529 plan per child (balance, monthly saving, pays college costs, leftover to a sibling or back to savings) | ✅ New in v2 |

## Homes
| Feature | Status |
|---|---|
| Multiple homes, owner, value, mortgage, tax, insurance, maintenance, upkeep, appreciation | ✅ |
| Timeline: live in / rent out (monthly rent) / sell | ✅ |
| Equity by owner | ✅ |
| Mortgage calculator: estimate or actual loan | ✅ new |
| PMI, HOA, closing costs, property tax as % or $/yr, amortization chart | ✅ new |

## Healthcare
| Feature | Status |
|---|---|
| Health insurance plans by age range | ✅ (+ Marketplace/ACA flag: premium credit from income, v2) |
| Medicare B/D/Medigap | ✅ (2026 Part B default) |
| Long-term care premiums | ✅ (benefits stored, not modeled) |
| Health expenses | ✅ (now used in projections) |
| HSA balance/contribution | ✅ (pre-tax bucket) |
| Summary tiles (this year, Medicare at 65, lifetime) | ✅ |

## Assumptions
| Feature | Status |
|---|---|
| Investment return, inflation, healthcare inflation, expense growth (stored) | ✅ |
| Historical-average buttons + historical returns chart & stats | ✅ |
| SS insolvency (cut %, start year) | ✅ (+ COLA toggle) |
| Tax: 401(k), state override, filing status | ✅ |
| State/country timeline (moves) | ✅ |
| Monte Carlo: runs, traditional asymmetric / symmetric, historical, today's $ | ✅ (+ allocation, sequential sampling) |
| Monte Carlo start year / horizon overrides | ➖ v0.8 stored them but the simulation ignored them |
| Roth balances and yearly Roth contributions per person | ✅ New in v2 |
| Required minimum distributions (73/75, Uniform Lifetime Table) | ✅ New in v2, toggle in Assumptions |
| Spousal Social Security (up to 50%, reduced if claimed early) | ✅ New in v2, toggle in Assumptions |
| Spending guardrails in Monte Carlo (cut/raise flexible spending vs the expected path) | ✅ New in v2 |
| Capital-gains tax, IRMAA and ACA credit toggles, taxable cost basis % | ✅ New in v2 (Tax planning) |

## Analysis
| Feature | Status |
|---|---|
| Dashboard with key metrics & alerts | ✅ v0.8 alerts ported (separate-finance per person, peak/drawdown, healthcare share, years covered, plan end) plus health lights, peer comparison, RMD / commingling / saving-rate alerts |
| "What would it take?" (smallest change to reach a target success rate; headroom when already there; one-click apply) | ✅ New in v2 |
| Deterministic cashflow chart + year-by-year table with drill-down | ✅ |
| Cashflow explorer: timeline with surplus/deficit and event stars, year drill-down (donuts, Sankey, full expense summary, taxes) | ✅ |
| Cashflow "critical years" and "life stages" views | ✅ Life stages use planned retirement ages and the youngest living adult |
| CSV export of the projection | ✅ (+ line-item detail option) |
| Monte Carlo fan chart (10/25/50/75/90), success rate, final stats | ✅ |
| Median-return statistic in MC summary | ⏳ Minor |
| Timeline of life events | ✅ (swim lanes + by decade; career-phase changes now included) |
| **Plan editor on the life timeline** (zoom/pan; drag milestones to change the year; drop moves, kids, homes, sales, jobs, purchases, recurring costs, gifts, pensions, loans, goals from a palette; click to edit or delete; undo; edits the plan or a saved scenario; net-worth strip and change readout) | ✅ New in v2 |
| **Decision playground** (`/decisions`, FinP4l-style; `lib/whatifs.ts`, `components/DecisionPlayground.tsx`, `DecisionChart.tsx`): 58 what-if decisions in 6 categories (career, family, purchases, wealth, costs, stress tests) as on/off chips you can stack; a catalog with search; question pills; drag a decision's flag on the projection chart to change when it starts/ends, drag the Retire flag to try another retirement year, drag a pill or catalog card onto the chart to add it at that year; per-decision effect on money left; KPI strip vs the plan (retire, work optional, chance of success, lifetime taxes, money left); plan in words; Best/Likely/Conservative/Worst market lens; find earliest retirement; undo; make a decision part of the plan; save all as a scenario. Stored in `plan.whatifs` / `plan.whatif_lens`; never changes the plan until you choose to. Sidebar "Work optional at" card and Dashboard strip | ✅ New in v2 |
| **Check-up bar** on every page (FinP4l-style; `components/CheckUp.tsx`, `lib/checkup.ts`): status (At risk / Needs work / On track) with counts; opens to Issues, Warnings, Suggestions and On-track tiles built from the plan-health checks, projection alerts, missing plan pieces and habits; each tile links to where you fix it and, where a decision usually helps, a "Try" button that opens the decision playground with it added (`/decisions?add=<decision>`); hide suggestions per browser | ✅ New in v2 |
| **Sidebar progress**: sections Your plan / See the results / Keep it current with done counts and a check per page (filled in or visited), collapsible; account & settings menu at the bottom (dark mode, guided setup, household & members, switch household, sign out) | ✅ New in v2 |
| **Back · Step n of N · Next** bar at the bottom of every plan and results page, in a guided order | ✅ New in v2 |
| **Improve** under each decision-playground number (retire, work optional, chance of success, lifetime taxes, money left): tests the usual helpful decisions on top of yours and ranks them by what they really change; one click adds one | ✅ New in v2 |
| Dashboard: key numbers first; plan completion in the greeting; check-ins and decisions side by side | ✅ |
| Goals & milestones (work optional, net worth, savings, emergency fund, college funded, house paid off, debt free) with progress and Monte Carlo chance; Dashboard card, Goals page, check-in results, reports | ✅ New in v2 |
| Safe spending (most flexible spending that keeps a target chance) with one-click apply | ✅ New in v2 |
| Every historical start year (rolling backtest 1924–2023), also a Scenario-matrix economy | ✅ New in v2 |
| Tax planning page: bracket chart, Roth conversions (fixed / fill a bracket) with strategy comparison, capital-gains tax with cost basis, Medicare IRMAA, ACA premium credits and cliff | ✅ New in v2 |
| Taxes by year | ✅ |
| Retirement tab: early/delayed comparison, replacement ratio, 80% target | ✅ |
| Stress tests: market crash, disabled child, unemployment, hyperinflation | ✅ All v0.8 defaults, "worst possible year" search, stoplight by percentile, verdict. Plus extra cost, early death, compound tests |
| Stress: worst-case child picked automatically | ✅ |
| Stress: compound test in a chosen year | ✅ |
| Actuals entry, plan vs actual | ✅ Planned categories come from the engine (cost of living, deaths, owned homes applied); healthcare split into premiums / Medicare / LTC / out of pocket; per-child categories; unplanned purchases |
| Excel tracking workbook | ✅ Per-child sections, monthly columns, variance formulas, import merges back |
| Excel "include charts" option | ⏳ Charts are in the PDF |
| Multi-file CSV export | ➖ One CSV or a multi-sheet Excel file instead |
| PDF report export | ✅ Choose sections; landscape; charts; every input table; year-by-year amounts by category; 10-year line-item blocks; check-ins; numbered data sources |
| Report formats | ✅ PDF, Excel (one sheet per section + Sources), CSV, JSON; today's or future dollars |

## Data sources
Every major dataset the app relies on is listed in `engine/finplan/data/sources.json` and cited in the app as a small [n] marker, with linked sources at the bottom of the page and at the end of reports.
