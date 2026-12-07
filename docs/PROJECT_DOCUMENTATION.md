# Project Report: Amazon India Business Intelligence Dashboard

> **Independent Educational Case Study:** This project is an academic Business Intelligence (BI) application built for student data analysis and management decision-making. It is **not affiliated with Amazon**, and all preloaded figures are **synthetically generated demo data**.

---

## 1. Project Abstract

E-commerce platforms operating across India manage complex trade-offs across rapid digital payments (UPI), high-risk Cash-on-Delivery (COD) orders, tiered logistics networks (FBA/Prime vs. Seller Self-Ship), heavy festive discounting, and diverse state-level demand across Tier 1, Tier 2, and Tier 3 cities. The **Amazon India Business Intelligence Dashboard** transforms transaction-level order data into interactive Key Performance Indicators (KPIs), visual charts, a 36-state/UT India choropleth map, dynamic management insights, and a **What-If Profit Simulator & Student Decision Lab**. Students can explore a deterministic 3,000-order FY 2025 synthetic dataset or import their own `.csv` datasets to diagnose revenue drivers, profit leakage, SLA bottlenecks, and actionable business strategies.

---

## 2. Problem Statement

Traditional business reporting in spreadsheets fails to provide real-time, interconnected operational visibility:
- **Revenue vs. Profitability Blind Spots:** High-revenue categories (e.g., Electronics & Appliances) often operate on thinner net margins than lower-ticket categories (e.g., Beauty & Personal Care, Books), which static sales totals obscure.
- **Hidden Logistics & Payment Leakage:** COD orders in Tier 2/3 towns and merchant Self-Ship fulfillment frequently incur elevated cancellation, return, and reverse-logistics costs.
- **Lack of Interactive Exploration & Scenario Modeling:** Students and managers need a unified tool where clicking a state, category, payment method, or fulfillment mode filters every chart instantly, and where proposed operational changes can be simulated quantitatively.

---

## 3. Objectives

1. **Standardize Core E-Commerce KPIs:** Compute Gross Sales, Net Sales, Net Profit, Profit Margin %, Average Order Value (AOV), Average Discount %, Delivery Success %, SLA Compliance %, Return Rate %, Cancellation Rate %, Prime Share %, and Customer Rating using authentic Indian currency formatting (`₹ Cr`, `₹ L`, `en-IN`).
2. **Multi-Dimensional Cross-Filtering:** Allow slicing by Quarter, Date Range, Region, State, Category, Order Status, Payment Method, Fulfillment Channel, City Tier, Customer Segment, and SKU search.
3. **Geographic Intelligence:** Render an interactive India State Choropleth Map paired with regional, Tier 1/2/3 city, and top-city comparisons.
4. **Decision Support & Student Learning:** Automatically surface management insights, provide an interactive What-If Profit Simulator with transparent assumptions, include self-check analytical questions, and generate exportable executive briefs.
5. **Custom Dataset Interoperability:** Validate and ingest user-uploaded `.csv` files and export filtered order slices.

---

## 4. Existing System

- **Manual Spreadsheet Workflows:** Students export raw CSVs into spreadsheets and manually construct separate pivot tables for sales, returns, and states.
- **Limitations:**
  - Time-consuming and error-prone formula maintenance.
  - Poor cross-filtering across multiple dimensions simultaneously.
  - No built-in Indian state choropleth visualization.
  - No interactive profit-bridge simulator to test management interventions.

---

## 5. Proposed System

The proposed web-based BI application solves these limitations through:
- **Zero-Backend Client Execution:** Runs completely in the browser with instant sub-10ms filtering across 3,000+ rows.
- **Six Cohesive Analytical Tabs:**
  1. *Executive Overview*
  2. *Products & Categories*
  3. *Orders, Payments & Fulfillment*
  4. *Geographic Performance*
  5. *What-If Simulator & Lab*
  6. *Order Data Explorer*
- **Strict Data Accuracy & Disclosures:** Clear synthetic demo banners, exact formula verification, and explicit disclosure of What-If elasticity/conversion assumptions.

---

## 6. System Architecture

```mermaid
flowchart LR
    subgraph Input["1. Data Ingestion Layer"]
        G["Deterministic Generator<br/>generateDataset.ts (3,000 rows)"]
        U["CSV Upload & Validator<br/>csvHelper.ts (PapaParse)"]
    end

    subgraph State["2. Reactive Filter State"]
        F["App.tsx + FilterBar.tsx<br/>(12 Global Slicers + Cross-Filters)"]
    end

    subgraph Engine["3. Analytics & Simulation Engine"]
        A["analytics.ts<br/>KPIs, Trends, Geo, Insights"]
        S["simulation.ts<br/>What-If Profit Bridge"]
    end

    subgraph UI["4. Interactive Presentation Layer"]
        V1["Overview & Insights"]
        V2["Products & Quadrant"]
        V3["Orders, Payments & SLA"]
        V4["India Choropleth Map"]
        V5["Decision Lab & Memo"]
        V6["Order Data Explorer"]
    end

    G --> F
    U --> F
    F --> A
    F --> S
    A --> V1 & V2 & V3 & V4 & V6
    S --> V5
```

---

## 7. Module Description

1. **Synthetic Data Generator (`src/data/generateDataset.ts`)**: Uses a seeded PRNG (Mulberry32) to generate 3,000 reproducible orders across 12 months (2025), incorporating Republic Day, Prime Day (July), and Great Indian Festival/Diwali (Oct–Nov) demand surges.
2. **Analytics Engine (`src/utils/analytics.ts`)**: Computes filtered subsets, KPI totals, monthly time-series, category scorecards, SKU leaderboards, payment leakage, fulfillment SLAs, state/city/region breakdowns, and dynamic management insights.
3. **Simulation Engine (`src/utils/simulation.ts`)**: Calculates baseline vs. projected profit across four management levers and outputs a 6-step profit bridge.
4. **CSV Helper (`src/utils/csvHelper.ts`)**: Validates uploaded `.csv` files (non-empty, >=2 columns, recognizable e-commerce schema), normalizes column aliases, and exports filtered records.
5. **Interactive Visualization Components (`src/components/`)**:
   - `KPICards.tsx` & `FilterBar.tsx`
   - `OverviewTab.tsx` & `InsightsPanel.tsx`
   - `ProductsTab.tsx`
   - `OrdersFulfillmentTab.tsx`
   - `GeographyTab.tsx` & `IndiaChoroplethMap.tsx`
   - `DecisionLabTab.tsx`
   - `DataExplorerTab.tsx`

---

## 8. Technologies Used

| Category | Technology | Purpose |
| :--- | :--- | :--- |
| UI Library | React 19 | Component-based reactive interface |
| Language | TypeScript | Strict compile-time type safety across data models |
| Build Tool | Vite 8 | Fast bundling and HMR development server |
| Styling | Tailwind CSS v4 | Responsive utility-first design (mobile, tablet, desktop) |
| Charts | Recharts 3 | Composed, bar, donut, and scatter charts with tooltips |
| Geo Map | `@svg-maps/india` | 36-state/UT Indian SVG choropleth map |
| CSV Processing | PapaParse | Client-side CSV parsing and export generation |
| Icons | Lucide React | Crisp executive iconography |
| Testing & Lint | Vitest, Testing Library, oxlint | Automated unit, integration, and static quality checks |

---

## 9. Database / Data Model Description

Each order transaction (`AmazonOrder`) contains 26 structured attributes grouped into 5 domains:
- **Order & Temporal:** `orderId`, `orderDate`, `month`, `monthLabel`, `quarter`
- **Product Catalog:** `productId`, `productName`, `category`, `subCategory`, `brand`
- **Financials (INR):** `quantity`, `unitPrice`, `discountPct`, `grossAmount`, `discountAmount`, `netSales`, `cogs`, `shippingCost`, `profit`, `profitMarginPct`
- **Operations & Payments:** `orderStatus`, `paymentMethod`, `fulfillment`, `isPrime`, `customerSegment`, `deliveryDays`, `slaMet`, `customerRating`
- **Geography:** `state`, `city`, `cityTier`, `region`

**Financial Formulas Verified:**
- `grossAmount = unitPrice × quantity` (₹0 if `Cancelled`)
- `netSales = grossAmount - discountAmount` (`15%` partial recovery modeled on `Returned`, ₹0 on `Cancelled`)
- `profit = netSales - cogs - shippingCost` (for active orders; reverse-logistics loss modeled for `Returned`/`Cancelled`)
- `profitMarginPct = (profit / netSales) × 100`
- `avgOrderValue = netSales / nonCancelledOrders`

---

## 10. Testing Documentation

### Test Environment
- **Runner:** Vitest (`jsdom` environment) + `@testing-library/react`
- **Static Checks:** `tsc -b`, `vite build`, `oxlint`

### Test Cases Executed

| Test ID | Area | Test Description | Expected Outcome | Result |
| :--- | :--- | :--- | :--- | :--- |
| TC-01 | Data & KPIs | Generate 3,000 orders and verify financial formulas (`netSales`, `profit`, `margin`, `AOV`, `SLA`, `rating`). | 3,000 valid records; KPIs match exact mathematical ratios. | Pass |
| TC-02 | Empty Dataset | Call `computeKPIs([])` and `runWhatIfSimulation([], params)`. | Returns zeroed metrics without `NaN` or runtime errors. | Pass |
| TC-03 | Global Filters | Filter by Quarter, Region, Payment, Date Range (`dateFrom`–`dateTo`), Search, and impossible query. | Exact subset returned; impossible query returns `[]`. | Pass |
| TC-04 | Geo Map Alignment | Compare all generated state names against `@svg-maps/india` 36 locations. | 0 unmapped states across all 29 active states/UTs. | Pass |
| TC-05 | Indian Formatters | Format ₹ values in `Cr`, `L`, `K`, `en-IN` commas, and `%`. | `₹1.25 Cr`, `₹4.50 L`, `₹1,24,500`, `24.8%`. | Pass |
| TC-06 | What-If Simulation | Verify default bridge summation and 0%-lever baseline invariance. | `totalProfitDelta` equals sum of 4 drivers; 0% levers yield 0 delta. | Pass |
| TC-07 | CSV Validation | Parse valid CSV, empty CSV, header-only CSV, and invalid schema CSV. | Valid CSV normalized; invalid/empty CSVs throw descriptive errors. | Pass |
| TC-08 | UI Tab Navigation | Render `App` and navigate across all 6 tabs + check synthetic disclosures. | All 6 tabs render headings, tables, charts, and disclaimers. | Pass |
| TC-09 | India Map Cross-Filter | Click Maharashtra `<path>` on SVG map and click `Reset All`. | Order count filters dynamically, chip appears, reset restores 3,000. | Pass |
| TC-10 | Simulator & Lab UI | Apply preset, move slider, answer student quiz question, copy & export `.md` brief. | Slider updates live brief, quiz score increments (`1 / 4`), export triggers download. | Pass |
| TC-11 | CSV UI Flow | Download sample CSV, test empty search state, upload invalid & valid CSV, restore sample. | Error banner shown on invalid CSV; valid CSV loads and restores cleanly. | Pass |

---

## 11. Future Enhancements

1. **Predictive Demand & Inventory Forecasting** using historical monthly seasonality.
2. **Cohort Retention & Customer Lifetime Value (CLV)** analysis.
3. **Database / API Persistence** (PostgreSQL or DuckDB-WASM for 100k+ row datasets).
4. **Automated PDF Report Generation** with embedded chart snapshots.

---

## 12. Conclusion

The **Amazon India Business Intelligence Dashboard** fulfills all project objectives by delivering an interactive, responsive, well-tested, and educationally transparent analytics platform. Students can analyze sales, profit, products, order statuses, payment risks, fulfillment SLAs, and Indian geographic performance—and translate those insights into quantified strategic recommendations.
