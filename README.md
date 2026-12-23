# Iran Student Loan Real Purchasing Power Index (`LOAN_IR / CPI & USD`)

[![CI](https://github.com/MoeinEMB/iran-student-loan-index/actions/workflows/ci.yml/badge.svg)](https://github.com/MoeinEMB/iran-student-loan-index/actions/workflows/ci.yml)
[![Deploy GitHub Pages](https://github.com/MoeinEMB/iran-student-loan-index/actions/workflows/deploy.yml/badge.svg)](https://moeinemb.github.io/iran-student-loan-index/)
[![Code License: MIT](https://img.shields.io/badge/Code-MIT-blue.svg)](./LICENSE)
[![Data License: CC BY 4.0](https://img.shields.io/badge/Data-CC%20BY%204.0-lightgrey.svg)](./LICENSE-DATA)

> **[نسخه فارسی (README.fa.md)](./README.fa.md)** | **[Live Interactive Dashboard](https://moeinemb.github.io/iran-student-loan-index/)** | **[Methodology](./METHODOLOGY.md)**

An ultra-lightweight, open-source, academic-grade dataset and interactive web tracker measuring the **real inflation-adjusted purchasing power (CPI)** and **free-market USD equivalent** of Iran's Student Welfare Fund (صندوق رفاه دانشجویان) semester education loans from **Mehr 1398 SH (Sept 2019)** to **Aban 1405 SH (Oct 2026)**.

---

## Key Features

- **Inflation-First Analysis (CPI):**
  - **Real Purchasing Power View (`LOAN_IR / CPI`):** Deflates nominal loans into constant Mehr 1398 Tomans ($V_{\text{real}}(t) = \text{Loan}(t) \times \frac{\text{CPI}_0}{\text{CPI}(t)}$) with a 12-month moving average.
  - **Nominal vs. Inflation-Indexed View (`LOAN_IR vs CPI`):** Directly overlays actual disbursed loans against the hypothetical loan required to maintain 1398 purchasing power, visualizing the widening **Purchasing Power Gap**.
- **Free-Market USD Candlestick View (`LOAN_IR / USD`):** TradingView-style inverse OHLC candlesticks with automatic policy-change markers.
- **Academic Rigor & Open Data:**
  - Decoupled, JSON-Schema-validated datasets under `data/` (`loans.json`, `cpi-monthly.json`, `usd-monthly.json`, `sources.json`).
  - Explicit `status` flags (`official` / `provisional` / `estimated`) on every observation.
  - One-click **CSV / JSON export**, **high-resolution PNG chart export**, **shareable URL filters**, and **BibTeX citation** (`CITATION.cff`).
- **Future Scenario Simulator:** Test custom monthly inflation rates, USD exchange rates, and hypothetical loan amounts directly on the live chart.
- **Zero-Framework Ultra-Lightweight Stack:** Built with **Vite + Vanilla TypeScript + Tailwind CSS v4 + Lightweight Charts** for instant loading on GitHub Pages.

---

## Quick Start (Local Development)

```bash
git clone https://github.com/MoeinEMB/iran-student-loan-index.git
cd iran-student-loan-index
npm install
npm run dev
```

### Run Automated Tests & Data Integrity Validation

```bash
npm test
npm run typecheck
npm run build
```

---

## Repository Structure

```text
├── data/                    # Auditable JSON datasets + JSON Schemas (CC BY 4.0)
│   ├── loans.json           # SWF semester loan schedules (1398–1405 SH)
│   ├── cpi-monthly.json     # Monthly Urban CPI (re-indexed to Mehr 1398 = 100)
│   ├── usd-monthly.json     # Monthly Tehran free-market USD/IRT OHLC
│   ├── sources.json         # Source registry referenced by sourceId
│   └── schemas/             # JSON Schema Draft 2020-12 definitions
├── src/
│   ├── engine/              # Pure TypeScript economic formulas, Jalali utils, URL state
│   ├── chart/               # Lightweight Charts manager (Jalali axis + PNG export)
│   └── ui/                  # Dynamic KPI cards, academic table, simulator, Pine Script
├── tests/                   # Vitest unit tests (economics + dataset integrity)
├── METHODOLOGY.md           # Full mathematical methodology & limitations
└── CITATION.cff             # GitHub-native academic citation metadata
```

---

## Citation

If you reference this dataset or tool in academic papers, policy briefs, or data journalism, please use GitHub's **"Cite this repository"** button or the BibTeX entry below:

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

## Contributing

Contributions — especially new monthly CPI bulletins, USD market archives, or Student Welfare Fund circulars — are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a Pull Request.

## License

- **Source Code:** [MIT License](./LICENSE)
- **Datasets (`data/`):** [CC BY 4.0](./LICENSE-DATA)
