<div align="center">

# Iran Student Loan Real Purchasing Power Index
### `LOAN_IR / CPI` &nbsp;•&nbsp; `LOAN_IR vs CPI` &nbsp;•&nbsp; `LOAN_IR / USD`

**An ultra-lightweight, open-source, academic-grade tracker & 278-month (24-academic-year) official dataset measuring the real inflation-adjusted (CBI CPI) and free-market USD (TGJU) purchasing power of Iran's Student Welfare Fund semester loans (Mehr 1382 – Aban 1405 SH / Sept 2003 – Oct 2026).**

[![CI — Validate Data, Tests & Build](https://github.com/MoeinEMB/iran-student-loan-index/actions/workflows/ci.yml/badge.svg)](https://github.com/MoeinEMB/iran-student-loan-index/actions/workflows/ci.yml)
[![Deploy GitHub Pages](https://github.com/MoeinEMB/iran-student-loan-index/actions/workflows/deploy.yml/badge.svg)](https://moeinemb.github.io/iran-student-loan-index/)
[![Code License: MIT](https://img.shields.io/badge/Code-MIT-2962ff.svg)](./LICENSE)
[![Data License: CC BY 4.0](https://img.shields.io/badge/Dataset-CC%20BY%204.0-26a69a.svg)](./LICENSE-DATA)
[![Dataset](https://img.shields.io/badge/Coverage-278%20Months%20(1382–1405)-8b5cf6.svg)](./data)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6.svg)](./tsconfig.json)

<br/>

**[Live Interactive Dashboard](https://moeinemb.github.io/iran-student-loan-index/)** &nbsp;|&nbsp;
**[نسخه فارسی (README.fa.md)](./README.fa.md)** &nbsp;|&nbsp;
**[Methodology](./METHODOLOGY.md)** &nbsp;|&nbsp;
**[Datasets (`data/`)](./data)** &nbsp;|&nbsp;
**[Cite (BibTeX)](#citation)**

</div>

---

## Three Economic Eras Revealed Across 23 Years (1382 → 1405 SH)

Extending this open dataset all the way back to **Mehr 1382 SH (Sept 2003)** — **278 consecutive months** of official **Central Bank of Iran (CBI) Urban CPI** and **TGJU.org free-market USD/IRT archives** — reveals three distinct structural eras in Iranian higher-education financing:

1. **1382 → 1390 SH (Expansion Era):** Under stable FX (`840 → 1,274 IRT`), Bachelor's semester loans rose from **$59.52** (`50K IRT`) to an all-time peak of **$196.23** (`250K IRT`).
2. **1390 → 1398 SH (Sanctions & Freeze Era):** Nominal loans froze at `500K IRT` for four years while inflation and FX surged, collapsing purchasing power down to **$44.52**.
3. **1398 → 1405 SH (Chronic Inflation Era):** Despite nominal jumps to `7M–15M IRT`, **18.76×** CPI inflation and **23.95×** USD depreciation pushed Bachelor's loans down to **$26.03**.

---

## Key Findings at a Glance (Executive 1405 Schedule, Single Students)

### 23-Year Horizon: Mehr 1382 → Aban 1405 SH (Default Base)
*CBI Urban CPI: `12.468 → 3,777.8` (**303.00×**), Free-market USD: `840 → 268,960 IRT` (**320.2×**):*

| Degree Level | 1382 Loan | 1405 Loan | Nominal Growth | Real Value (1382 Tomans) | Inflation-Indexed Loan Needed | Real Gap vs 1382 | USD Value (82 → 05) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Bachelor (کارشناسی)** | 50K IRT | 7.0M IRT | **140×** | **23,102 IRT** | **15.15M IRT** | **-53.8%** | $59.52 → **$26.03** |
| **Master / Prof. Doc (ارشد)** | 50K IRT | 10.0M IRT | **200×** | **33,003 IRT** | **15.15M IRT** | **-34.0%** | $59.52 → **$37.18** |
| **PhD (دکتری تخصصی)** | 50K IRT | 15.0M IRT | **300×** | **49,505 IRT** | **15.15M IRT** | **-1.0%** | $59.52 → **$55.77** |

### 15-Year Horizon: Mehr 1390 → Aban 1405 SH (Peak Base, Toggleable in UI)
*CBI Urban CPI: `40.2 → 3,777.8` (**93.98×**), Free-market USD: `1,274 → 268,960 IRT` (**211.1×**):*

| Degree Level | 1390 Loan | 1405 Loan | Nominal Growth | Real Value (1390 Tomans) | Inflation-Indexed Loan Needed | Real Gap vs 1390 | USD Value (90 → 05) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Bachelor (کارشناسی)** | 250K IRT | 7.0M IRT | **28.0×** | **74,488 IRT** | **23.49M IRT** | **-70.2%** | $196.23 → **$26.03** |
| **Master / Prof. Doc (ارشد)** | 250K IRT | 10.0M IRT | **40.0×** | **106,411 IRT** | **23.49M IRT** | **-57.4%** | $196.23 → **$37.18** |
| **PhD (دکتری تخصصی)** | 250K IRT | 15.0M IRT | **60.0×** | **159,617 IRT** | **23.49M IRT** | **-36.2%** | $196.23 → **$55.77** |

### 7-Year Horizon: Mehr 1398 → Aban 1405 SH (Toggleable in UI)
*CBI Urban CPI: `201.4 → 3,777.8` (**18.76×**), Free-market USD: `11,232 → 268,960 IRT` (**23.95×**):*

| Degree Level | 1398 Loan | 1405 Loan | Nominal Growth | Real Value (1398 Tomans) | Inflation-Indexed Loan Needed | Real Gap vs 1398 | USD Value (98 → 05) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Bachelor (کارشناسی)** | 500K IRT | 7.0M IRT | **14.0×** | **373,180 IRT** | **9.38M IRT** | **-25.4%** | $44.52 → **$26.03** |
| **Master / Prof. Doc (ارشد)** | 550K IRT | 10.0M IRT | **18.2×** | **533,115 IRT** | **10.32M IRT** | **-3.1%** | $48.97 → **$37.18** |
| **PhD (دکتری تخصصی)** | 625K IRT | 15.0M IRT | **24.0×** | **799,672 IRT** | **11.72M IRT** | **+27.9%** | $55.64 → **$55.77** |

---

## Core Features

- **3 Analytical Chart Views:** Real Purchasing Power (`LOAN_IR / CPI`), Nominal vs. Inflation-Indexed Loan (`LOAN_IR vs CPI`), and Free-Market USD Candlesticks (`LOAN_IR / USD`).
- **3-Era Base-Period Switcher:** Toggle live between **1382 (278 months / 23 years)**, **1390 (182 months / 15 years)**, and **1398 (86 months / 7 years)**.
- **Auditable Official Data:** All 278 monthly CPI values match **Central Bank of Iran (`cpi1395`)** & **Official Gazette No. 20714**; all 278 USD rows come from **TGJU.org** daily archives; all 24 academic years carry exact `sourceId` references in [`data/sources.json`](./data/sources.json).
- **Researcher Export Toolkit:** One-click **CSV / JSON** export, watermarked **PNG chart export**, shareable URL query state, future scenario simulator, and **TradingView Pine Script v6** (`2003–2026`).

---

## Local Development & Verification

```bash
git clone https://github.com/MoeinEMB/iran-student-loan-index.git
cd iran-student-loan-index
npm install
npm run dev      # Local dev server
npm test         # Economic unit tests & 278-month data integrity checks
npm run build    # Strict TypeScript check + production build
```

---

## Citation & Dual License

Cite using GitHub's **"Cite this repository"** button or [`CITATION.cff`](./CITATION.cff).

```bibtex
@misc{moeinemb2026iranstudentloan,
  author       = {MoeinEMB},
  title        = {Iran Student Loan Real Purchasing Power Index (CPI \& USD): 1382--1405 SH},
  year         = {2026},
  publisher    = {GitHub},
  howpublished = {\url{https://github.com/MoeinEMB/iran-student-loan-index}},
  note         = {Open-source dataset (CC BY 4.0) and interactive web tool (MIT)}
}
```

- **Source Code:** [MIT License](./LICENSE)
- **Datasets (`data/`):** [CC BY 4.0](./LICENSE-DATA)
