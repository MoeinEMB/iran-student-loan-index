<div align="center">

# Iran Student Loan Real Purchasing Power Index
### `LOAN_IR / CPI` &nbsp;•&nbsp; `LOAN_IR vs CPI` &nbsp;•&nbsp; `LOAN_IR / USD`

**An ultra-lightweight, open-source, academic-grade tracker & 182-month official dataset measuring the real inflation-adjusted (CBI CPI) and free-market USD (TGJU) purchasing power of Iran's Student Welfare Fund semester loans (Mehr 1390 – Aban 1405 SH / Sept 2011 – Oct 2026).**

[![CI — Validate Data, Tests & Build](https://github.com/MoeinEMB/iran-student-loan-index/actions/workflows/ci.yml/badge.svg)](https://github.com/MoeinEMB/iran-student-loan-index/actions/workflows/ci.yml)
[![Deploy GitHub Pages](https://github.com/MoeinEMB/iran-student-loan-index/actions/workflows/deploy.yml/badge.svg)](https://moeinemb.github.io/iran-student-loan-index/)
[![Code License: MIT](https://img.shields.io/badge/Code-MIT-2962ff.svg)](./LICENSE)
[![Data License: CC BY 4.0](https://img.shields.io/badge/Dataset-CC%20BY%204.0-26a69a.svg)](./LICENSE-DATA)
[![Dataset](https://img.shields.io/badge/Coverage-182%20Months%20(1390–1405)-8b5cf6.svg)](./data)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6.svg)](./tsconfig.json)

<br/>

**[Live Interactive Dashboard](https://moeinemb.github.io/iran-student-loan-index/)** &nbsp;|&nbsp;
**[نسخه فارسی (README.fa.md)](./README.fa.md)** &nbsp;|&nbsp;
**[Methodology](./METHODOLOGY.md)** &nbsp;|&nbsp;
**[Datasets (`data/`)](./data)** &nbsp;|&nbsp;
**[Cite (BibTeX)](#citation)**

</div>

---

## Why 15 Years Matters (1390 → 1405 SH)

Starting from 1398 SH hides half the story: by Mehr 1398, the Bachelor's semester loan had **already been frozen at 500,000 Toman for 4 years** and had fallen from **$196.23** (Mehr 1390) to **$44.52** (Mehr 1398).

Extending this dataset back to **Mehr 1390 SH (Sept 2011)** — covering **182 consecutive months** of official **Central Bank of Iran (CBI) Urban CPI** and **TGJU.org free-market USD/IRT archives** — reveals the full 15-year erosion across both sanctions waves and chronic inflation.

---

## Key Findings at a Glance

### 15-Year Horizon: Mehr 1390 → Aban 1405 SH (Default Base)
*Single students — CBI Urban CPI: `40.2 → 3,777.8` (**93.98×**), Free-market USD: `1,274 → 268,960 IRT` (**211.1×**), 1405 executive schedule:*

| Degree Level | 1390 Loan | 1405 Loan | Nominal Growth | Real Value (1390 Tomans) | Inflation-Indexed Loan Needed | Real Gap vs 1390 | USD Value (90 → 05) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Bachelor (کارشناسی)** | 250K IRT | 7.0M IRT | **28.0×** | **74,488 IRT** | **23.49M IRT** | **-70.2%** | $196.23 → **$26.03** |
| **Master / Prof. Doc (ارشد)** | 250K IRT | 10.0M IRT | **40.0×** | **106,411 IRT** | **23.49M IRT** | **-57.4%** | $196.23 → **$37.18** |
| **PhD (دکتری تخصصی)** | 250K IRT | 15.0M IRT | **60.0×** | **159,617 IRT** | **23.49M IRT** | **-36.2%** | $196.23 → **$55.77** |

### 7-Year Horizon: Mehr 1398 → Aban 1405 SH (Toggleable in UI)
*Single students — CBI Urban CPI: `201.4 → 3,777.8` (**18.76×**), Free-market USD: `11,232 → 268,960 IRT` (**23.95×**):*

| Degree Level | 1398 Loan | 1405 Loan | Nominal Growth | Real Value (1398 Tomans) | Inflation-Indexed Loan Needed | Real Gap vs 1398 | USD Value (98 → 05) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Bachelor (کارشناسی)** | 500K IRT | 7.0M IRT | **14.0×** | **373,180 IRT** | **9.38M IRT** | **-25.4%** | $44.52 → **$26.03** |
| **Master / Prof. Doc (ارشد)** | 550K IRT | 10.0M IRT | **18.2×** | **533,115 IRT** | **10.32M IRT** | **-3.1%** | $48.97 → **$37.18** |
| **PhD (دکتری تخصصی)** | 625K IRT | 15.0M IRT | **24.0×** | **799,672 IRT** | **11.72M IRT** | **+27.9%** | $55.64 → **$55.77** |

> *Married students (`married` exact amounts for 1390–1400, `2.0×` from 1400–1401 onward) and the 1405 upper-cap schedule (`10M / 15M / 20M`) are supported interactively in the live dashboard.*

---

## Core Features

| Feature | Description |
| :--- | :--- |
| **3 Analytical Chart Views** | Switch instantly between **Real Purchasing Power (`LOAN_IR / CPI`)**, **Nominal vs. Inflation-Indexed Loan (`LOAN_IR vs CPI`)**, and **Free-Market USD Candlesticks (`LOAN_IR / USD`)**. |
| **Base-Period Switcher** | Toggle live between **1390 Base (182 months / 15 years)** and **1398 Base (86 months / 7 years)** with continuous YoY inflation lookup. |
| **Auditable Official Data** | Zero estimated CPI rows — all 182 months come directly from **Central Bank of Iran (CBI)** (`cpi1395` preserved verbatim) & **TGJU.org**, cross-checked against **Official Gazette No. 20714**. |
| **Future Scenario Simulator** | Stress-test custom monthly inflation rates, USD exchange rates (pre-filled with Azar 1405 close `290,090 IRT`), and hypothetical loan amounts directly on the live chart. |
| **Researcher Export Toolkit** | One-click **CSV** & **JSON** export (with both rebased & raw `cpi1395`), **PNG chart export** with watermark, **shareable URL query state**, and **BibTeX** citation modal. |
| **TradingView Pine Script v6** | Complete 16-year (`2011–2026`) indicator with exact married schedules and automatic **Toman (1×) / Rial (10×)** unit scaling. |

---

## Economic Methodology (Summary)

Full mathematical definitions, data provenance, v1.1.0 audit corrections, and limitations are documented in **[METHODOLOGY.md](./METHODOLOGY.md)**.

$$V_{\text{real}}(t) = \text{Loan}(t) \times \frac{\text{CPI}(t_0)}{\text{CPI}(t)}, \qquad \text{Loan}_{\text{required}}(t) = \text{Loan}(t_0) \times \frac{\text{CPI}(t)}{\text{CPI}(t_0)}$$

$$\text{Gap\%}(t) = \left( \frac{\text{Loan}(t) - \text{Loan}_{\text{required}}(t)}{\text{Loan}_{\text{required}}(t)} \right) \times 100$$

---

## Local Development & Verification

```bash
git clone https://github.com/MoeinEMB/iran-student-loan-index.git
cd iran-student-loan-index
npm install
npm run dev      # Local dev server
npm test         # Economic unit tests & 182-month data integrity checks
npm run build    # Strict TypeScript check + production build
```

---

## Contributing & Citation

- Add new monthly CPI / USD values or SWF circulars via Pull Request — see **[CONTRIBUTING.md](./CONTRIBUTING.md)**.
- Cite this dataset using GitHub's **"Cite this repository"** button or **[CITATION.cff](./CITATION.cff)**.

```bibtex
@misc{moeinemb2026iranstudentloan,
  author       = {MoeinEMB},
  title        = {Iran Student Loan Real Purchasing Power Index (CPI \& USD): 1390--1405 SH},
  year         = {2026},
  publisher    = {GitHub},
  howpublished = {\url{https://github.com/MoeinEMB/iran-student-loan-index}},
  note         = {Open-source dataset (CC BY 4.0) and interactive web tool (MIT)}
}
```

## Dual License

- **Source Code:** [MIT License](./LICENSE)
- **Datasets (`data/`):** [CC BY 4.0](./LICENSE-DATA)
