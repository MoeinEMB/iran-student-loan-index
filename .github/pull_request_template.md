## Summary
<!-- Briefly describe the data update, bug fix, or feature in this PR. -->

## Type of Change
- [ ] Monthly data update (`data/cpi-monthly.json` / `data/usd-monthly.json`)
- [ ] New Student Welfare Fund circular (`data/loans.json`)
- [ ] Bug fix or UI/chart improvement
- [ ] Documentation / Methodology update

## Data Sources (Required for Data PRs)
<!-- Link official SCI bulletin, SWF circular, or market archive. -->
- Source URL / Circular Number:

## Checklist
- [ ] `npm test` passes (including `data-integrity.test.ts`)
- [ ] `npm run typecheck` passes
- [ ] `npm run build` succeeds
- [ ] All new data rows include valid `status` and `sourceId`
