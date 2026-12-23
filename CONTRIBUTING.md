# Contributing to `iran-student-loan-index`

Thank you for contributing to this open-source academic project! Both **data contributions** (no coding required) and **code contributions** are welcome.

---

## 1. Updating Monthly Data (CPI / USD / Loan Circulars)

All datasets live in the `data/` directory:
- `data/cpi-monthly.json` — Monthly Urban CPI (re-indexed to Mehr 1398 = 100.0)
- `data/usd-monthly.json` — Monthly Tehran free-market USD/IRT OHLC (in Toman)
- `data/loans.json` — Official Student Welfare Fund (SWF) semester loan schedules
- `data/sources.json` — Source registry referenced by `sourceId`

### Rules for Data PRs
1. **Keep `cpi-monthly.json` and `usd-monthly.json` synchronized:** Every new month must have the exact same `time` (Gregorian start of the Jalali month), `jalali` (`YYYY-MM`), `jLabel`, and `acad` fields in both files.
2. **Cite every source:** Add or reuse a valid `sourceId` from `data/sources.json`.
3. **Set accurate `status`:** Use `official` only for published SCI bulletins / SWF circulars; use `provisional` or `estimated` otherwise.
4. **Verify OHLC bounds:** For USD entries, ensure `l <= o <= h` and `l <= c <= h`.
5. **Run automated checks locally before pushing:**
   ```bash
   npm test
   npm run typecheck
   npm run build
   ```

---

## 2. Code Contributions
- Keep the bundle ultra-lightweight — avoid adding heavy UI frameworks or runtime dependencies without discussion in an Issue first.
- Write unit tests under `tests/` for any new economic formula or data transformation.
- Follow strict TypeScript (`npm run typecheck` must pass with zero warnings/errors).
