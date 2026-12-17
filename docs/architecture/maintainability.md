# Maintainability architecture

Debt Free treats maintainability as a release requirement because changes can alter financial records and balances.

## Dependency direction

New code should follow this direction:

```text
React UI
  ↓
application commands / orchestration
  ↓
financial domain modules
  ↓
workspace data model
  ↓
persistence, cloud sync, backup
```

Avoid sideways dependencies. UI code should not contain balance math. Persistence code should not decide financial meaning. Domain modules should not depend on React.

## Financial-domain ownership

Each financial concept should have one authoritative home. Transfer direction, counterparty validation and balance direction live in `src/lib/transfers.js`. Future domains should follow the same pattern instead of adding more conditionals to `App.jsx` or `finance.js`.

Money-changing behavior must be covered by invariant tests. At minimum, pending records remain balance-neutral until cleared, clearing applies a balance effect once, historical records do not reapply balances, transfers do not create income or spending, and undo/removal reverses only the app-recorded effect.

## UI boundaries

Large forms and pages should be components rather than inline branches inside `App.jsx`. Shared form controls live outside `App.jsx`. New financial calculations belong in domain helpers, not JSX.

New or substantially edited modules should use normal multi-line formatting. Dense legacy files may be decomposed incrementally; do not add new giant inline blocks to them.

## Size budgets

`pnpm run check` runs `scripts/check-maintainability.js`. The budgets are ceilings, not targets. When a hotspot gets smaller, lower its budget in the same PR so it cannot silently grow back.

The initial guarded hotspots are `App.jsx`, `finance.js`, `backup.js`, `BillsPage.jsx`, and `ReliabilityCenter.jsx`.

## Release discipline

1. Preserve a recovery branch for the last known-good release before structural work.
2. Make refactors on a separate branch.
3. Keep behavior-preserving refactors separate from feature changes whenever practical.
4. Run the full test/version/maintainability/build check on the PR.
5. Troubleshoot failures on the branch.
6. Merge only after the branch is green.
7. Re-run verification and deployment from `main`.

A refactor is not considered successful merely because it builds. Existing financial invariants and workflow tests must continue to pass.
