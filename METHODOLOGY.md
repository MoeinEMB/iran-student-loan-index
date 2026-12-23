# Methodology & Data Transparency / روش‌شناسی علمی و شفافیت داده‌ها

This document specifies the mathematical definitions, calendar alignment, data provenance, historical corrections, and known limitations of the **Iran Student Loan Real Purchasing Power Index** (`iran-student-loan-index`, v2.0.0).

---

## 1. Core Economic Formulas

Let $t$ denote a monthly observation aligned to the Solar Hijri (Jalali) calendar, and let $t_0$ be the selected base period (default: **Mehr 1382 SH / 2003-09-23**, optional: **Mehr 1390 SH / 2011-09-23** or **Mehr 1398 SH / 2019-09-23**), where $\text{CPI}(t_0) = 100.0$.

### 1.1 Real Purchasing Power (Constant Base-Period Tomans)
To eliminate nominal illusion caused by persistent inflation, the nominal semester loan $\text{Loan}(t)$ is deflated using the Central Bank of Iran (CBI) Urban Consumer Price Index:

$$V_{\text{real}}(t) = \text{Loan}(t) \times \frac{\text{CPI}(t_0)}{\text{CPI}(t)}$$

### 1.2 Inflation-Indexed Required Loan
To answer *"What should the nominal loan amount be at month $t$ to preserve the exact purchasing power of the base period?"*:

$$\text{Loan}_{\text{required}}(t) = \text{Loan}(t_0) \times \frac{\text{CPI}(t)}{\text{CPI}(t_0)}$$

### 1.3 Real Purchasing Power Gap (%)
$$\text{Gap\%}(t) = \left( \frac{\text{Loan}(t) - \text{Loan}_{\text{required}}(t)}{\text{Loan}_{\text{required}}(t)} \right) \times 100$$

### 1.4 Year-over-Year (YoY) Point-to-Point Inflation
Using the full 182-month official series lookup (so YoY remains defined even at the start of the `1398-07` base view):

$$\pi_{\text{YoY}}(t) = \left( \frac{\text{CPI}(t) - \text{CPI}(t-12)}{\text{CPI}(t-12)} \right) \times 100$$

### 1.5 Free-Market USD Equivalent (Inverse OHLC)
Because USD/IRT sits in the denominator, a monthly **high** in USD corresponds to a **low** in the loan's USD value:

$$\text{Open} = \frac{\text{Loan}(t)}{\text{USD}_{\text{open}}}, \quad \text{Close} = \frac{\text{Loan}(t)}{\text{USD}_{\text{close}}}, \quad \text{High} = \frac{\text{Loan}(t)}{\text{USD}_{\text{low}}}, \quad \text{Low} = \frac{\text{Loan}(t)}{\text{USD}_{\text{high}}}$$

---

## 2. Dataset Coverage & Provenance (278 Consecutive Months)

All series cover **Mehr 1382 SH (`2003-09-23`) through Aban 1405 SH (`2026-10-23`)** — 24 academic years (`1382-1383` to `1405-1406`).

1. **Consumer Price Index (`data/cpi-monthly.json`):**
   - Verbatim official **Central Bank of Iran (CBI) Urban CPI (`1395=100`)** preserved in field `cpi1395` and dynamically re-indexed to the selected base period (`cpi`).
   - `1382–1394` values were cross-verified against **Official Gazette No. 20714** (`1395/01/30`, signed by CBI Governor Valiollah Seif, `1390=100`).
   - `1405` values were cross-verified against CBI `1400=100` monthly press releases (exact constant conversion factor `4.315×`, e.g., Aban 1405: `3777.8 / 875.5 = 4.3150`).
   - All 23 full-year 12-month means (`1382` through `1404`) match the CBI printed annual averages.
2. **Free-Market USD/IRT (`data/usd-monthly.json`):**
   - `1390-09` through `1405-08` (180 months): Exact daily **OHLC** from **TGJU.org** via `kooroshkz/Dollar-Rial-Toman-Live-Price-Dataset`, aggregated to exact Solar Hijri months and divided by 10 (Rial → Toman).
   - `1382-07` through `1390-08` (98 months, plus `1390-09-01..04`): TGJU daily mid-rates via `alirezach/usd2Rials-tracker`.
3. **SWF Semester Education Loans (`data/loans.json`):**
   - Tracks **`وام تحصیلی`** (living/education stipend loan for state-university daily students under the Ministry of Science — explicitly excluding Ministry of Health separate schedules and tuition loans `وام شهریه`).
   - Pre-1390 monthly rates (`10K/15K` → `12K/20K` → `15K/25K` → `20K/35K`) are multiplied by the standard 5-month semester basis matching SWF's `1389/1390/1395–99` convention.
   - From `1382–1395`, SWF issued uniform base loans across degrees. Degree differentiation began in `1395–1396` (`500K / 550K / 625K` single; `625K / 750K / 875K` married).
   - Exact degree-specific married amounts are stored in `married` whenever the ratio varied by degree (`1382–1400`). Starting `1400–1401`, the uniform **2.0×** married rule applies.

---

## 3. Audit Corrections Applied in v1.1.0 (vs. v1.0 Prototype)
Cross-checking every academic year against primary news archives & university Refah notices fixed five inaccuracies from the initial prototype:
- `1398–1399`: Corrected from `1.0M / 1.25M / 1.5M` → **`500K / 550K / 625K`** (verified via ANA 469811).
- `1400–1401 PhD`: Corrected from `3.25M` → **`6.0M`** (SWF Head Masoud Ganji via Mehr/Ekhtebar).
- `1401–1402 PhD`: Corrected from `3.5M` → **`6.5M`** (SWF Head Masoud Ganji via Mehr/Ekhtebar).
- `1402–1403`: Corrected Master (`4M → 5M`) and PhD (`5M → 7M`).
- `1404–1405 Master`: Corrected from `7.0M` (tuition loan) → **`7.5M`** (living loan, Mehr News 2026-04-11).
- `1404–1405 CPI`: Replaced provisional/estimated projections with **100% official CBI Urban CPI** through Aban 1405 (`cpi1395 = 3777.8`).

---

## 4. Calendar Alignment & Known Limitations
- Academic years run **Mehr (07)** to **Shahrivar (06)**. Each month's `time` field is computed programmatically via the astronomical Persian calendar (`Intl.DateTimeFormat('en-US-u-ca-persian')`).
- **CPI Basket vs. Student Basket:** General urban CPI reflects average households; students face disproportionately higher exposure to rents, food away from home, books, and imported electronics.
- **Special PhD Supplemental Loans (`وام ویژه دکتری`):** Separate supplemental PhD stipends introduced in `1393–1394` are excluded from the general `وام تحصیلی` line to preserve apples-to-apples continuity.
- **Semester Length Conventions:** Historically SWF calculated monthly loans × 4.5 months (Sem 1) or × 5 months (Sem 2) before switching to flat semester figures in `1399–1400`. Notes per academic year are recorded in `data/loans.json`.
- **1405–1406 Official Circular (`v2.0.0`):** Replaced the earlier `exec`/`cap` dual toggle (`7M / 10M / 15M` vs. `10M / 15M / 20M`) with the single authoritative **Semester 1, 1405–1406 SH SWF circular** archived at [`docs/sources/swf-1405-1406-sem1.jpg`](./docs/sources/swf-1405-1406-sem1.jpg) (**10M / 15M / 20M Toman** single, 2× married; student filing window `1405/08/13`–`1405/09/16`, university approval deadline `1405/09/30`). For reference, the same circular lists married housing deposit loans (`150M / 225M / 300M`), emergency loans (`20M`), and tuition loans (`5M / 7M / 10M`).
