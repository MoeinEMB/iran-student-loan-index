<div align="center">

# Iran Student Loan Real Purchasing Power Index
### `LOAN_IR / CPI` &nbsp;•&nbsp; `LOAN_IR vs CPI` &nbsp;•&nbsp; `LOAN_IR / USD`

**An ultra-lightweight, open-source, academic-grade tracker & auditable dataset measuring the real inflation-adjusted (CPI) and free-market USD purchasing power of Iran's Student Welfare Fund semester loans (1398–1405 SH / 2019–2026).**

[![CI — Validate Data, Tests & Build](https://github.com/MoeinEMB/iran-student-loan-index/actions/workflows/ci.yml/badge.svg)](https://github.com/MoeinEMB/iran-student-loan-index/actions/workflows/ci.yml)
[![Deploy GitHub Pages](https://github.com/MoeinEMB/iran-student-loan-index/actions/workflows/deploy.yml/badge.svg)](https://moeinemb.github.io/iran-student-loan-index/)
[![Code License: MIT](https://img.shields.io/badge/Code-MIT-2962ff.svg)](./LICENSE)
[![Data License: CC BY 4.0](https://img.shields.io/badge/Dataset-CC%20BY%204.0-26a69a.svg)](./LICENSE-DATA)
[![Bundle Size](https://img.shields.io/badge/Bundle%20Size-~75%20KB%20gzip-f59e0b.svg)](https://moeinemb.github.io/iran-student-loan-index/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6.svg)](./tsconfig.json)

<br/>

**[Live Interactive Dashboard](https://moeinemb.github.io/iran-student-loan-index/)** &nbsp;|&nbsp;
**[نسخه فارسی (README.fa.md)](./README.fa.md)** &nbsp;|&nbsp;
**[Methodology](./METHODOLOGY.md)** &nbsp;|&nbsp;
**[Datasets (`data/`)](./data)** &nbsp;|&nbsp;
**[Cite (BibTeX)](#citation)**

</div>

---

## Why This Project Exists

Every academic year, nominal student loan figures announced by Iran's Student Welfare Fund (صندوق رفاه دانشجویان) increase in Toman terms—often framed as major nominal boosts (e.g., **7×** for Bachelor's students between 1398 and 1405 SH). Yet under persistent double-digit inflation, nominal figures obscure what actually matters to students: **real purchasing power**.

**`iran-student-loan-index`** provides a transparent, reproducible, and publicly auditable benchmark that answers two core economic questions:
1. **Inflation-Adjusted Reality (Primary Focus):** What is today's student loan actually worth in constant **Mehr 1398 Tomans**, and how large would the loan need to be today just to preserve 1398 purchasing power under official **SCI CPI**?
2. **Hard-Currency Equivalent (Secondary View):** How has the loan performed as a TradingView-style pair (`LOAN_IR / USD`) against the Tehran free-market dollar?

---

## Key Findings at a Glance (1398 → Aban 1405 SH)

*Single students, comparing Mehr 1398 SH (`CPI = 100.0`, `USD ≈ 11,400 IRT`) vs. Aban 1405 SH (`CPI ≈ 1,249.8` [est.], `USD ≈ 268,900 IRT`, executive schedule):*

| Degree Level | 1398 Nominal Loan | 1405 Nominal Loan | Nominal Growth | Cumulative CPI | Real Value (1398 Tomans) | Inflation-Indexed Loan Needed | Real Purchasing Power Gap | USD Equivalent (98 → 05) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Bachelor (کارشناسی)** | 1.00M IRT | 7.00M IRT | **7.0×** | **12.5×** | **560K IRT** | **12.50M IRT** | **-44.0%** | $87.72 → **$26.03** |
| **Master / Prof. Doc (ارشد)** | 1.25M IRT | 10.00M IRT | **8.0×** | **12.5×** | **800K IRT** | **15.62M IRT** | **-36.0%** | $109.65 → **$37.19** |
| **PhD (دکتری تخصصی)** | 1.50M IRT | 15.00M IRT | **10.0×** | **12.5×** | **1.20M IRT** | **18.75M IRT** | **-20.0%** | $131.58 → **$55.78** |

> *Note: Switching to the 1405 circular upper-cap schedule (`10M / 15M / 20M`) or married status (`1.5×` until 1400, `2.0×` from 1401 onward) is supported interactively in the live dashboard.*

---

## Core Features

| Feature | Description |
| :--- | :--- |
| **3 Analytical Chart Views** | Switch instantly between **Real Purchasing Power (`LOAN_IR / CPI`)**, **Nominal vs. Inflation-Indexed Loan (`LOAN_IR vs CPI`)**, and **Free-Market USD Candlesticks (`LOAN_IR / USD`)**. |
| **Jalali-Aligned Timeline** | Every monthly point is anchored to the exact Gregorian start date of its Solar Hijri month (`1398-07` → `1405-08`), with native Jalali tick labels on the time axis. |
| **Future Scenario Simulator** | Stress-test custom monthly inflation rates, USD exchange rates, and hypothetical loan amounts directly on the live chart and KPI cards. |
| **Researcher Export Toolkit** | One-click **CSV** & **JSON** dataset export (with metadata & CC BY 4.0 attribution), **high-res PNG chart export** with watermark, **shareable URL query state**, and **BibTeX** citation modal. |
| **TradingView Pine Script v6** | Ready-to-paste indicator with automatic **Toman (1×) / Rial (10×)** unit scaling and 12-month moving average. |
| **Ultra-Lightweight Zero-Framework Stack** | Built with **Vite + Vanilla TypeScript + Tailwind CSS v4 + Lightweight Charts** (~75 KB total gzipped, zero backend, instant GitHub Pages load). |

---

## Architecture & Data Pipeline

```mermaid
flowchart LR
    subgraph Data["Auditable Data Layer (data/ — CC BY 4.0)"]
        L["loans.json\nSWF Circulars"]
        C["cpi-monthly.json\nSCI Urban CPI"]
        U["usd-monthly.json\nTehran USD OHLC"]
        S["sources.json\nProvenance Registry"]
    end

    subgraph Engine["Economic Engine (src/engine/)"]
        INF["inflation.ts\nReal Value, Indexed Loan, Gap%"]
        FX["usd.ts\nInverse OHLC & MA(12)"]
    end

    subgraph UI["Zero-Framework UI (src/chart/ & src/ui/)"]
        CH["Lightweight Charts\n3 Views + Jalali Axis + PNG Export"]
        KPI["Dynamic KPIs & Academic Table\nCSV / JSON / URL Share"]
    end

    Data --> Engine --> UI
```

---

## Economic Methodology (Summary)

Full mathematical definitions, calendar alignment rules, and known limitations are documented in **[METHODOLOGY.md](./METHODOLOGY.md)**.

- **Real Value (Constant Mehr 1398 Tomans):**
  $$V_{\text{real}}(t) = \text{Loan}(t) \times \frac{\text{CPI}_{\text{base}}}{\text{CPI}(t)}$$
- **Inflation-Indexed Required Loan:**
  $$\text{Loan}_{\text{required}}(t) = \text{Loan}_{\text{base}} \times \frac{\text{CPI}(t)}{\text{CPI}_{\text{base}}}$$
- **Real Purchasing Power Gap (%):**
  $$\text{Gap\%}(t) = \left( \frac{\text{Loan}(t) - \text{Loan}_{\text{required}}(t)}{\text{Loan}_{\text{required}}(t)} \right) \times 100$$
- **Inverse USD OHLC (`LOAN_IR / USD`):**
  $$\text{High} = \frac{\text{Loan}(t)}{\text{USD}_{\text{low}}}, \qquad \text{Low} = \frac{\text{Loan}(t)}{\text{USD}_{\text{high}}}$$

### Data Transparency & Status Badges
Every monthly observation in `data/` carries a mandatory `sourceId` (verified against `data/sources.json`) and a `status` flag:
- `official` — Published Statistical Center of Iran (SCI) CPI bulletin, SWF circular, or archived market rate.
- `provisional` — Preliminary published figure subject to minor revision.
- `estimated` — Transparent projection awaiting final official bulletin publication.

---

## Local Development & Verification

```bash
# 1. Clone and install
git clone https://github.com/MoeinEMB/iran-student-loan-index.git
cd iran-student-loan-index
npm install

# 2. Start local dev server
npm run dev

# 3. Run economic unit tests & dataset integrity checks
npm test

# 4. Strict TypeScript check & production build
npm run typecheck
npm run build
```

---

## Contributing

Data updates require **no programming knowledge**. Students, economists, and researchers can submit new monthly CPI bulletins, USD market rates, or SWF loan circulars via Pull Request or the [Data Update Issue Template](https://github.com/MoeinEMB/iran-student-loan-index/issues/new?template=data-update.yml).

Every PR is automatically validated by GitHub Actions (`.github/workflows/ci.yml`) for chronological ordering, OHLC bounds, valid `sourceId` references, and TypeScript compilation. See **[CONTRIBUTING.md](./CONTRIBUTING.md)** for full guidelines.

---

## Citation

This repository includes a standard **[CITATION.cff](./CITATION.cff)** file (supported natively by GitHub's **"Cite this repository"** sidebar button).

```bibtex
@misc{moeinemb2026iranstudentloan,
  author       = {MoeinEMB},
  title        = {Iran Student Loan Real Purchasing Power Index (CPI \& USD): 1398--1405 SH},
  year         = {2026},
  publisher    = {GitHub},
  howpublished = {\url{https://github.com/MoeinEMB/iran-student-loan-index}},
  note         = {Open-source dataset (CC BY 4.0) and interactive web tool (MIT)}
}
```

---

## Dual License

- **Source Code (`src/`, `tests/`, config):** Licensed under the **[MIT License](./LICENSE)**.
- **Datasets (`data/`):** Licensed under **[Creative Commons Attribution 4.0 International (CC BY 4.0)](./LICENSE-DATA)** — free to use in academic papers, reports, and journalism with attribution.
