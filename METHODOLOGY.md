# Methodology & Data Transparency / روش‌شناسی علمی و شفافیت داده‌ها

This document specifies the mathematical definitions, calendar alignment, data provenance, and known limitations of the **Iran Student Loan Real Purchasing Power Index** (`iran-student-loan-index`).

---

## 1. Core Economic Formulas

Let $t$ denote a monthly observation aligned to the Solar Hijri (Jalali) calendar, and let $t_0$ be the base period (**Mehr 1398 SH / 2019-09-23**), where $\text{CPI}(t_0) = 100.0$.

### 1.1 Real Purchasing Power (Constant Mehr 1398 Tomans)
To eliminate nominal illusion caused by persistent inflation, the nominal semester loan $\text{Loan}(t)$ is deflated using the Urban Consumer Price Index (CPI):

$$V_{\text{real}}(t) = \text{Loan}(t) \times \frac{\text{CPI}(t_0)}{\text{CPI}(t)}$$

**Interpretation:** $V_{\text{real}}(t)$ expresses how much the nominal loan at month $t$ can purchase in terms of Mehr 1398 Tomans.

### 1.2 Inflation-Indexed Required Loan
To answer *"What should the nominal loan amount be at month $t$ to preserve the exact purchasing power of Mehr 1398?"*:

$$\text{Loan}_{\text{required}}(t) = \text{Loan}(t_0) \times \frac{\text{CPI}(t)}{\text{CPI}(t_0)}$$

### 1.3 Real Purchasing Power Gap (%)
The percentage surplus or deficit relative to full inflation indexation:

$$\text{Gap\%}(t) = \left( \frac{\text{Loan}(t) - \text{Loan}_{\text{required}}(t)}{\text{Loan}_{\text{required}}(t)} \right) \times 100$$

Negative values indicate erosion of real purchasing power relative to the 1398–1399 baseline.

### 1.4 Year-over-Year (YoY) Point-to-Point Inflation
For $t \ge 12$:

$$\pi_{\text{YoY}}(t) = \left( \frac{\text{CPI}(t) - \text{CPI}(t-12)}{\text{CPI}(t-12)} \right) \times 100$$

### 1.5 Free-Market USD Equivalent (Inverse OHLC)
For the secondary trading-pair view (`LOAN_IR / USD`), because USD/IRT sits in the denominator, an intraday or monthly **high** in USD corresponds to a **low** in loan USD value:

$$\text{Open} = \frac{\text{Loan}(t)}{\text{USD}_{\text{open}}}, \quad \text{Close} = \frac{\text{Loan}(t)}{\text{USD}_{\text{close}}}, \quad \text{High} = \frac{\text{Loan}(t)}{\text{USD}_{\text{low}}}, \quad \text{Low} = \frac{\text{Loan}(t)}{\text{USD}_{\text{high}}}$$

---

## 2. Calendar & Academic Year Alignment
- Iranian academic years run from **Mehr (Month 07)** to **Shahrivar (Month 06)** of the following Solar Hijri year.
- Each monthly data point is anchored to the Gregorian start date of the corresponding Jalali month (e.g., Mehr = `09-23`, Aban = `10-23`, Farvardin = `03-21`), preventing the ~1-month drift common in naive Gregorian month mappings.
- Married student multipliers follow official Student Welfare Fund (SWF) policy: **1.5×** for `1398-1399` through `1400-1401`, and **2.0×** from `1401-1402` onward.

---

## 3. Data Status Classification & Auditability
Every record in `data/cpi-monthly.json`, `data/usd-monthly.json`, and `data/loans.json` carries two mandatory provenance fields:
- `sourceId`: Foreign key referencing `data/sources.json`.
- `status`:
  - `official`: Verified against published Statistical Center of Iran (SCI) CPI bulletins, SWF circulars, or archived Tehran free-market rates.
  - `provisional`: Preliminary figures subject to minor revision upon final bulletin release.
  - `estimated`: Transparent projection for the most recent months awaiting official SCI publication.

All data integrity invariants (chronological ordering, positive values, OHLC bounds `low <= open,close <= high`, and valid `sourceId` references) are enforced automatically by CI (`tests/data-integrity.test.ts`).

---

## 4. Known Limitations
1. **CPI Basket vs. Student Basket:** The general urban CPI reflects average Iranian household expenditure. University students typically face higher exposure to housing/dormitory rents, food away from home, books, and imported electronics (laptops/phones), meaning true student-specific purchasing power erosion may be even steeper than headline CPI suggests.
2. **Executive vs. Upper-Cap Circulars (1405–1406):** For academic year 1405–1406, both the implemented executive schedule (`7M / 10M / 15M`) and the circular's upper credit cap (`10M / 15M / 20M`) are included as a user-selectable toggle for analytical fairness.
3. **Disbursement Timing:** Loans are disbursed per semester; monthly interpolation illustrates how purchasing power erodes continuously across the academic year while the nominal loan remains fixed.
