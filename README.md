# Debt Free

The current version is shown in the app’s Settings and in downloaded backup filenames. `package.json` is the single source for that version.

Debt Free is a privacy-first debt payoff planner and progress tracker built to make the path out of debt visible, measurable, and motivating.

## What Debt Free can do

- Track multiple debts with balance, APR, and minimum payment.
- Compare debt avalanche and debt snowball strategies.
- Project payoff timing and estimated interest.
- Roll freed minimum payments into the next payoff target.
- Adjust extra monthly payments and instantly recalculate the plan.
- Record payments and update balances.
- See payments above confirmed statement minimums by card and billing cycle, calculated from the payment history already recorded.
- Undo recent payment entries and restore balances.
- Edit and remove debt accounts.
- Visualize the projected balance decline over time.
- Track recorded payoff progress and milestones.
- Export a versioned JSON backup.
- Export a diagnostic review file with account, merchant, bill, and income-source names anonymized.
- Restore from a Debt Free backup file.
- Sign in with Google and keep one private cloud record per account through Firebase.
- Copy existing browser-only records into the private cloud through an explicit one-time migration.
- Start a blank private cloud workspace when there are no browser records to bring over, then restore a backup later if needed.
- Keep Settings reachable after cloud sign-in, including both recovery-backup and anonymized-review downloads.
- Export an anonymized review file from a live cloud workspace even when strict backup validation finds a legacy data detail to review.
- Keep a downloadable backup as an independent recovery copy.
- Run automated payoff-engine tests and a production build on GitHub Actions.
- Open native calendar pickers from every transaction, payment, and credit-card date field.
- Record card interest as an expense that increases the selected card balance.
- Track credit-score history by source, bureau, scoring model, and date.
- Edit credit-score history, warn about same-series/date duplicates, and avoid assuming Aura's bureau.
- Review possible duplicates, schedule mismatches, statement gaps, stale reconciliations, unusual score changes, and historical coverage in Data Health.
- Confirm intentional duplicate or unusual records, retain that decision in backups, and reopen reviewed findings later.
- Track recurring-bill payments, partial payments, and remaining obligations.
- Record a bill payment or charge with its bill month shown clearly. Edit its date, amount, account, balance inclusion, and month, or undo it, beside the bill or directly in Activity.
- Link an existing expense or transfer to a bill instead of entering a second charge. Correct a mistaken recorded bill and the original Activity entry together, with a balance preview before saving.
- Review nearby matching expenses, transfers, and bill payments before adding another charge, and update an invoice total when it differs from the estimate.
- Keep a paid monthly bill visible through the end of its due month, then roll the Bills-page summary to the next month without changing history.
- Correct a payment assigned to the wrong month even when the missing prior occurrence needs to be created.
- List checking and other cash accounts first, then arrange credit-card tiles from the smallest open balance to the largest, with paid-off cards last.
- Show month-over-month and six-month spending trends.
- Organize spending by main category and subcategory, including groceries, restaurants, fast food, snacks, fuel, subscriptions, and other practical distinctions.
- Learn each frequently used merchant's usual category while keeping the suggestion editable for mixed-purpose stores.
- Transfer money between tracked cash accounts with both balances updated, record an outside savings/investment contribution without counting it as spending, or move money in from an untracked source such as savings without tracking that source balance.
- Report saved and invested transfers separately from net spending.
- Guide initial setup and chart comparable credit-score trends.
- Track recurring subscriptions paid from cash or charged to credit cards.
- Forecast payday timing without adding expected income to current account balances.
- Compare obligations due before the next deposit with current cash and project a limited 30-day cash position.
- Show checking, unpaid minimums, and checking-funded bills separately; keep savings out of the extra-payment estimate.
- Require a current-month essentials estimate and protected buffer before showing possible room for an extra payment.
- Match a real income entry to its expected deposit so the forecast never counts both.
- Flag a scheduled paycheck as ready to confirm and allow its actual amount and date to be corrected before posting.
- Keep selected subscription subcategories intact, including Cloud Storage and News & Digital Media.
- Support monthly and annual schedules, expected versus actual amounts, autopay status, and archiving.
- Assign payments to explicit card statements without automatically advancing due dates.
- Preserve overdue bill occurrences and confirm each invoice's actual amount and due date.
- Record refunds separately from income, and reconcile balances with an adjustment history.
- Detect conflicting tabs and visibly flag failed cloud saves with a retry and downloadable backup path.
- Protect pending saves on the current device, scoped to the signed-in Google account; reopen a protected draft and explicitly resolve conflicting cloud/device copies.
- Preview balance effects before posting activity, and compare recent account activity before recording a reconciliation adjustment.
- Upgrade cloud storage explicitly after publishing owner-only split-record rules. See `docs/cloud-storage-upgrade.md`; the website does not silently migrate existing records.

## Important changes in v0.9.0

v0.9.1 simplifies Upcoming obligations to one row per credit card. Overdue minimums take priority; a completed statement stays visible through its due date. Other unpaid/imported statements are flagged with a link to Debts. This is display-only: no records or cash calculations are changed.

For a subscription price increase, edit the bill's Expected amount for future estimates. When recording the affected charge, open “Actual bill total differs from the estimate” and enter the full invoice total. You can also edit that month's invoice total under the bill's “Bill months & invoice amounts.” Older invoices and payments retain their previous amounts. Use the exact billed amount, including tax where applicable.

- Under **Debts → Statements**, confirm imported statement dates/minimums and review payment allocations. Older records did not preserve every statement fact; the app flags those assignments instead of silently guessing they are verified.
- Add a new statement when your issuer provides it. Extra payments stay on the selected statement. If a new minimum includes past-due minimums, explicitly carry those earlier obligations forward to avoid reserving them twice.
- Under **Bills**, record the posted charge once and choose its bill month. If the expense or transfer is already in Activity, use “Use entry already in Activity.” A mistaken existing bill charge can be corrected in the same save. Autopay does not automatically record a payment.
- **Checking after known dues** is not a spending allowance. It excludes savings, subtracts tracked checking-funded bills and card minimums, and does not know about unlogged groceries or other needs. The optional extra-payment estimate also subtracts the user's current-month essentials and protected buffer. Card-funded subscriptions become debt; they are not separately reserved as cash.
- New profiles start with **$0 extra** in the payoff plan. Existing choices are preserved. Projections assume no new borrowing or fees and use approximate monthly interest.
- Use **Accounts → Reconcile balance** for corrections and **Activity → Log refund** for money returned by a merchant. Refund corrections can be made by removing and re-entering the refund.
- The first successful save retains the prior stored data locally. Settings provides a previous-state recovery option and raw-data download. Keep an external backup: browser clearing removes local recovery copies too.

## Development

```bash
pnpm install --frozen-lockfile
pnpm run dev
```

Run verification locally with:

```bash
pnpm run check
```

Use Node 22 and pnpm 11.19.0. Verification runs unit/workflow and server-render tests, release-version checks, and a production Vite build. Dependencies and the package manager are pinned; CI installs the committed lockfile.

For browser regression checks, open `/debt-free/tests/ui/bill-corrections.html` on the local development server. It uses synthetic records and never reads or writes Firebase. Check recording, correction/merge, Undo, and Activity at desktop and phone widths; add `?theme=light` for the light theme. This test page is not part of the production build.

For recovery and product-flow checks, use `/debt-free/tests/ui/product-readiness.html`. It runs the real recovery controller against an isolated in-memory cloud adapter. Test conflict resolution, offline save/retry, preserved recovery copies, balance previews, reconciliation, and phone layouts. The toolbar changes only synthetic data. It does not replace Firebase Rules-engine or actual-device interruption tests.

## Product direction

Firebase sign-in and sync are active. An opt-in, verified split-record migration is available after the updated Firestore rules are published. Existing records stay on legacy storage until upgraded. See `docs/cloud-storage-upgrade.md` for deployment and failure behavior. The privacy functions for account deletion and unused-part retention are built but require separate deployment, Rules verification and an operator gate; see `docs/privacy-backend.md`. The website does not activate billing or perform production deletion. Device retention is manual and excludes pending changes. Actual-device mobile testing and a security audit remain necessary.

The v0.13 reserve plan withholds a displayed extra amount when recorded statement/funding/balance checks need review. It can reserve through the selected checking account's next payday or a custom date, without counting expected income as spendable cash. This is not bank-connected advice. Essentials and buffer require explicit review when the window changes. Activity includes a preview-first expense-only CSV import (historical by default), latest-change Undo, and forward-only change history; historical imports and restore paths never invent a tamper-proof audit.

The v0.14 update adds explicit bill-month entry, pending/cleared activity, split categories, imported-category review, account-scoped IndexedDB recovery and major-form drafts. See [Product verification](docs/product-verification.md) for tested behaviors, known limits and the independent usability/actual-device protocol.

See [CHANGELOG.md](CHANGELOG.md) for build history.
