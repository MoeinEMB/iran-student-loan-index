<div align="center">

# Iran Student Loan Real Purchasing Power Index
### `LOAN_IR / CPI` &nbsp;·&nbsp; `LOAN_IR vs CPI` &nbsp;·&nbsp; `LOAN_IR / USD`

**An ultra-lightweight, open-source, archival-editorial web app & 278-month (24-academic-year) official dataset measuring the real inflation-adjusted (CBI CPI) and free-market USD (TGJU) purchasing power of Iran's Student Welfare Fund semester loans (Mehr 1382 – Aban 1405 SH / Sept 2003 – Oct 2026).**

[![CI — Validate Data, Tests & Build](https://github.com/MoeinEMB/iran-student-loan-index/actions/workflows/ci.yml/badge.svg)](https://github.com/MoeinEMB/iran-student-loan-index/actions/workflows/ci.yml)
[![Deploy GitHub Pages](https://github.com/MoeinEMB/iran-student-loan-index/actions/workflows/deploy.yml/badge.svg)](https://moeinemb.github.io/iran-student-loan-index/)
[![Code License: MIT](https://img.shields.io/badge/Code-MIT-0F5C5C.svg)](./LICENSE)
[![Data License: CC BY 4.0](https://img.shields.io/badge/Dataset-CC%20BY%204.0-5A564E.svg)](./LICENSE-DATA)
[![Dataset](https://img.shields.io/badge/Coverage-278%20Months%20(1382–1405)-1A1917.svg)](./data)

<br/>

**[Live Interactive Dashboard](https://moeinemb.github.io/iran-student-loan-index/)** &nbsp;|&nbsp;
**[نسخه فارسی (README.fa.md)](./README.fa.md)** &nbsp;|&nbsp;
**[1405–1406 Official Circular](./docs/sources/swf-1405-1406-sem1.jpg)** &nbsp;|&nbsp;
**[Methodology](./METHODOLOGY.md)** &nbsp;|&nbsp;
**[Cite (BibTeX)](#citation)**

</div>

---

## What Changed in v2.0.0

- **Official 1405–1406 Semester 1 SWF Schedule:** Archived the official circular image at [`docs/sources/swf-1405-1406-sem1.jpg`](./docs/sources/swf-1405-1406-sem1.jpg) and unified the schedule on the single authoritative rate: **10M / 15M / 20M Toman** (single; **2×** for married; filing window `1405/08/13`–`1405/09/16`, approval deadline `1405/09/30`). Removed the prior `exec`/`cap` toggle (`7M/10M/15M` draft report).
- **Archival Editorial Redesign:** Replaced the dark trading-terminal layout with a warm light-mode publication design (Financial Times / Our World in Data / FRED aesthetic): paper background (`#F6F4EF`), hairline rules (`#DED9CE`), restrained teal-slate (`#0F5C5C`) and crimson (`#B83227`) data accents, dynamic headline thesis, and print-grade chart sheet with inline hover readout bar.

---

## Three Economic Eras Across 23 Years (1382 → 1405 SH)

1. **1382 → 1390 SH (Expansion Era):** Under stable FX (`840 → 1,274 IRT`), Bachelor's semester loans rose from **$59.52** (`50K IRT`) to an all-time closing peak of **$196.23** (`250K IRT`, intraday `$207.47`).
2. **1390 → 1398 SH (Sanctions & Freeze Era):** Nominal loans froze at `500K / 550K / 625K IRT` for four academic years while inflation and FX surged, pushing Bachelor's purchasing power down to **$44.52**.
3. **1398 → 1405 SH (Chronic Inflation & 1405 Reset):** Cumulative inflation reached **18.76×** and USD rose **23.9×**. Under the official `1405–1406` Semester 1 schedule (`10M / 15M / 20M`), Bachelor's loans beat the `1398` trough (**+6.6%** real) yet remain **-57.4%** below the `1390` peak and **-34.0%** below `1382`.

---

## Key Findings (Official 1405–1406 Circular, Single Students)

### 23-Year Horizon: Mehr 1382 → Aban 1405 SH (Default Base)
*CBI Urban CPI: `12.468 → 3,777.8` (**303.00×**), Free-market USD: `840 → 268,960 IRT` (**320.2×**):*

| Degree Level | 1382 Loan | 1405 Loan | Nominal Growth | Real Value (1382 Tomans) | Inflation-Indexed Loan Needed | Real Gap vs 1382 | USD Value (82 → 05) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Bachelor (کارشناسی)** | 50K IRT | 10.0M IRT | **200.0×** | **33,003 IRT** | **15.15M IRT** | **-34.0%** | $59.52 → **$37.18** |
| **Master / Prof. Doc (ارشد)** | 50K IRT | 15.0M IRT | **300.0×** | **49,505 IRT** | **15.15M IRT** | **-1.0%** | $59.52 → **$55.77** |
| **PhD (دکتری تخصصی)** | 50K IRT | 20.0M IRT | **400.0×** | **66,007 IRT** | **15.15M IRT** | **+32.0%** | $59.52 → **$74.36** |

### 15-Year Horizon: Mehr 1390 → Aban 1405 SH (Peak Base)
*CBI Urban CPI: `40.2 → 3,777.8` (**93.98×**), Free-market USD: `1,274 → 268,960 IRT` (**211.1×**):*

| Degree Level | 1390 Loan | 1405 Loan | Nominal Growth | Real Value (1390 Tomans) | Inflation-Indexed Loan Needed | Real Gap vs 1390 | USD Value (90 → 05) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Bachelor (کارشناسی)** | 250K IRT | 10.0M IRT | **40.0×** | **106,411 IRT** | **23.49M IRT** | **-57.4%** | $196.23 → **$37.18** |
| **Master / Prof. Doc (ارشد)** | 250K IRT | 15.0M IRT | **60.0×** | **159,617 IRT** | **23.49M IRT** | **-36.2%** | $196.23 → **$55.77** |
| **PhD (دکتری تخصصی)** | 250K IRT | 20.0M IRT | **80.0×** | **212,822 IRT** | **23.49M IRT** | **-14.9%** | $196.23 → **$74.36** |

### 7-Year Horizon: Mehr 1398 → Aban 1405 SH
*CBI Urban CPI: `201.4 → 3,777.8` (**18.76×**), Free-market USD: `11,232 → 268,960 IRT` (**23.9×**):*

| Degree Level | 1398 Loan | 1405 Loan | Nominal Growth | Real Value (1398 Tomans) | Inflation-Indexed Loan Needed | Real Gap vs 1398 | USD Value (98 → 05) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Bachelor (کارشناسی)** | 500K IRT | 10.0M IRT | **20.0×** | **533,115 IRT** | **9.38M IRT** | **+6.6%** | $44.52 → **$37.18** |
| **Master / Prof. Doc (ارشد)** | 550K IRT | 15.0M IRT | **27.3×** | **799,672 IRT** | **10.32M IRT** | **+45.4%** | $48.97 → **$55.77** |
| **PhD (دکتری تخصصی)** | 625K IRT | 20.0M IRT | **32.0×** | **1,066,229 IRT** | **11.72M IRT** | **+70.6%** | $55.64 → **$74.36** |

*(Married students receive `2×` these amounts from `1400–1401` onward; exact pre-`1400` married schedules are preserved in [`data/loans.json`](./data/loans.json).)*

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
  version      = {2.0.0},
  publisher    = {GitHub},
  howpublished = {\url{https://github.com/MoeinEMB/iran-student-loan-index}},
  note         = {Open-source dataset (CC BY 4.0) and interactive web tool (MIT)}
}
```

- **Source Code:** [MIT License](./LICENSE)
- **Datasets (`data/`):** [CC BY 4.0](./LICENSE-DATA)
