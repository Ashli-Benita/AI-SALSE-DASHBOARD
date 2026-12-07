# Amazon India Business Intelligence Dashboard

**Live Demo:** https://amazon-india-dashboard-ten.vercel.app

An interactive, educational Business Intelligence (BI) web application designed to help students and analysts transform e-commerce transaction data into executive KPIs, multi-dimensional charts, geographic insights, and scenario-based management recommendations.

> **Educational & Data Disclaimer:** This is an independent educational project inspired by e-commerce analytics workflows and is **not affiliated with or endorsed by Amazon**. The preloaded 3,000-order FY 2025 dataset is **synthetically generated** using a deterministic algorithm (`src/data/generateDataset.ts`) and does not represent actual Amazon India financial or operational performance.

---

## Table of Contents

1. [Project Abstract](#1-project-abstract)
2. [Problem Statement](#2-problem-statement)
3. [Objectives](#3-objectives)
4. [Existing System](#4-existing-system)
5. [Proposed System](#5-proposed-system)
6. [System Architecture](#6-system-architecture)
7. [Module Description](#7-module-description)
8. [Technologies Used](#8-technologies-used)
9. [Database / Data Model Description](#9-database--data-model-description)
10. [What-If Simulation Assumptions](#10-what-if-simulation-assumptions)
11. [Testing Documentation](#11-testing-documentation)
12. [Future Enhancements](#12-future-enhancements)
13. [Conclusion](#13-conclusion)
14. [Running the Project](#14-running-the-project)

---

## 1. Project Abstract

Modern e-commerce operations generate large volumes of transactional data spanning orders, pricing, discounts, customer payment instruments, logistics fulfillment channels, and regional demand. Raw spreadsheets rarely give management immediate visibility into where profit is earned or lost—such as high Cash-on-Delivery (COD) return leakage in Tier 2/3 cities or SLA bottlenecks on merchant-fulfilled shipments.

The **Amazon India Business Intelligence Dashboard** is a client-side React + TypeScript analytics application that converts order-level data into 6 executive KPI cards, interactive time-series and category charts, an interactive 36-state/UT India choropleth map, a transaction explorer, CSV import/export tools, and a **What-If Profit Simulator & Student Decision Lab**.

---

## 2. Problem Statement

Business students and operations managers analyzing e-commerce datasets often struggle with:
1. **Fragmented spreadsheets** that separate sales revenue from net profit, shipping costs, and return/cancellation losses.
2. **Lack of cross-filtering**, making it difficult to isolate how payment methods (e.g., COD vs. UPI) or fulfillment modes (e.g., FBA vs. Self-Ship) affect specific Indian states or city tiers.
3. **Static reporting**, which shows historical totals but does not let decision-makers simulate operational changes (e.g., incentivizing digital payments or migrating sellers to FBA) or draft structured management briefs.

---

## 3. Objectives

- Transform order-level e-commerce data into clear **Indian Rupee (INR / ₹ Cr / ₹ L)** KPIs covering Gross/Net Sales, Net Profit, Profit Margin %, AOV, Delivery SLA Compliance %, Return Rate %, Cancellation Rate %, and Prime Share %.
- Enable **interactive multi-dimensional slicing** across Quarter, Date Range, Region, State, Category, Order Status, Payment Method, Fulfillment Channel, City Tier, Customer Segment, and SKU search.
- Provide **geographic intelligence** via an interactive India SVG Choropleth Map across Indian states and Tier 1/2/3 cities.
- Support **student experimentation** via custom CSV import, sample CSV download, filtered CSV export, an interactive What-If Profit Simulator, self-check analytical challenges, and an Executive Management Brief composer.

---

## 4. Existing System

In typical classroom or manual reporting setups:
- Analysts rely on static Excel/CSV pivot tables or disconnected screenshots.
- Regional and state-level comparisons require manual VLOOKUP/pivot aggregation without an interactive geographic map.
- Cancellation and reverse-logistics losses are often omitted from top-line revenue summaries, giving an overly optimistic view of COD and discount-heavy categories.
- Evaluating "what-if" improvements requires manual spreadsheet recalculation.

---

## 5. Proposed System

The proposed dashboard provides a unified, browser-based analytical workspace featuring:
- **6 Dedicated Views**: Executive Overview, Products & Categories, Orders/Payments/Fulfillment, Geographic Performance, What-If Simulator & Lab, and Order Data Explorer.
- **Real-Time Cross-Filtering**: Clicking chart bars, donut slices, fulfillment cards, regional summaries, or Indian states on the SVG map filters every KPI and chart simultaneously.
- **Dynamic Management Insights**: Automatically synthesizes data-backed observations and action items for the currently selected slice.
- **CSV Interoperability**: Strict CSV validation (`csvHelper.ts`) supporting custom student CSVs alongside one-click export of the built-in synthetic dataset or filtered subset.
- **Decision Simulation & Brief Generation**: Interactive sliders quantify profit uplift and auto-draft a management recommendation brief.
- **Presentation Mode & Printable Executive PDF Report**: Full-screen slide-style navigation across all 6 dashboard views and an A4 print-ready Executive Report modal (`Print / Save as PDF`).

---

## 6. System Architecture

The application follows a **layered, purely client-side reactive architecture** (no external backend required, ensuring zero setup friction and data privacy):

```mermaid
flowchart TD
    A["Data Source Layer<br/>(generateDataset.ts / csvHelper.ts)"] --> B["State & Slicer Engine<br/>(App.tsx + DashboardFilters)"]
    B --> C["Analytics & Aggregation Engine<br/>(analytics.ts + simulation.ts)"]
    C --> D["Presentation & Visualization Layer"]
    D --> D1["KPICards & FilterBar"]
    D --> D2["OverviewTab & InsightsPanel"]
    D --> D3["ProductsTab"]
    D --> D4["OrdersFulfillmentTab"]
    D --> D5["GeographyTab & IndiaChoroplethMap"]
    D --> D6["DecisionLabTab & DataExplorerTab"]
```

---

## 7. Module Description

| Module | File Path | Responsibility |
| :--- | :--- | :--- |
| **Data Generator** | `src/data/generateDataset.ts` | Deterministic Mulberry32 PRNG generating 3,000 synthetic FY 2025 Amazon India orders with seasonal peaks and realistic operational patterns. |
| **Domain Types** | `src/types/dashboard.ts` | TypeScript interfaces for `AmazonOrder`, `DashboardFilters`, `KPISummary`, metrics, insights, and tab routes. |
| **Analytics Engine** | `src/utils/analytics.ts` | Pure aggregation functions for KPIs, monthly trends, categories, products, order status, payments, fulfillment, states, cities, regions, and insights. |
| **What-If Simulator** | `src/utils/simulation.ts` | Models COD-to-UPI conversion, FBA migration, return reduction, and price-elastic discount adjustments. |
| **CSV I/O & Validator** | `src/utils/csvHelper.ts` | Validates headers/rows, maps common e-commerce CSV columns into `AmazonOrder`, and exports filtered CSVs via PapaParse. |
| **Indian Formatters** | `src/utils/formatters.ts` | Formats INR in Crores (`Cr`), Lakhs (`L`), `en-IN` commas, percentages, and chart axis ticks. |
| **UI Views** | `src/components/*.tsx` | Modular React views: `KPICards`, `FilterBar`, `OverviewTab`, `ProductsTab`, `OrdersFulfillmentTab`, `GeographyTab`, `IndiaChoroplethMap`, `DecisionLabTab`, `DataExplorerTab`, `InsightsPanel`. |

---

## 8. Technologies Used

- **Frontend Framework**: React 19 + TypeScript (`~7.0.2`)
- **Build Tool & Dev Server**: Vite (`^8.4.0`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Data Visualization**: Recharts (`^3.11.3`) + `@svg-maps/india` (`^2.0.0`)
- **Icons**: Lucide React (`^1.88.0`)
- **CSV Parsing / Unparsing**: PapaParse (`^5.7.1`)
- **Testing & Quality**: Vitest (`^5.1.x`), jsdom, `@testing-library/react`, `oxlint`

---

## 9. Database / Data Model Description

All records conform to the in-memory `AmazonOrder` relational schema (exportable/importable via CSV):

| Field | Type | Description |
| :--- | :--- | :--- |
| `orderId` | `string` | Unique order identifier (e.g., `AMZ-IN-20250001`) |
| `orderDate`, `month`, `quarter` | `string` | Transaction date (`YYYY-MM-DD`), month (`YYYY-MM`), quarter (`Q1`–`Q4`) |
| `productId`, `productName`, `brand` | `string` | SKU code, product title, and brand |
| `category`, `subCategory` | `string` | Product taxonomy (8 categories, 34 SKUs) |
| `quantity`, `unitPrice`, `discountPct` | `number` | Units ordered, MRP/unit price (₹), discount % |
| `grossAmount`, `discountAmount`, `netSales` | `number` | Gross value, discount value, and realized Net Sales (₹) |
| `cogs`, `shippingCost`, `profit`, `profitMarginPct` | `number` | Product cost, logistics cost, Net Profit (₹), and Margin % |
| `orderStatus` | `OrderStatus` | `Delivered`, `Shipped`, `Pending`, `Returned`, `Cancelled` |
| `paymentMethod` | `PaymentMethod` | `UPI`, `Credit Card`, `Debit Card`, `Cash on Delivery`, `Amazon Pay Wallet`, `Net Banking`, `EMI` |
| `fulfillment`, `isPrime`, `customerSegment` | `string / boolean` | `FBA (Prime)`, `Easy Ship`, `Seller Flex`, `Self-Ship`; `Prime Member`, `Regular`, `Business (B2B)` |
| `state`, `city`, `cityTier`, `region` | `string` | Indian state/UT (mapped to `@svg-maps/india`), city, `Tier 1/2/3`, and region |
| `deliveryDays`, `slaMet`, `customerRating` | `number / boolean` | Delivery duration (days), SLA target flag, rating (`1.0–5.0`) |

---

## 10. What-If Simulation Assumptions

The **What-If Simulator** provides transparent, educational sensitivity estimates on the active filtered slice:
1. **COD → UPI Conversion**: Assumes converted COD orders adopt the observed UPI cancellation/return rate in the active dataset slice, recovering fulfillment profit and avoiding reverse-logistics fees, minus the selected ₹ cashback incentive per converted order.
2. **Self-Ship → FBA Migration**: Uses the observed shipping-cost and return-rate differences between `Self-Ship` and `FBA (Prime)` orders in the active slice.
3. **Return Reduction**: Assumes operational/sizing fixes prevent `X%` of `Returned` orders, converting reverse-logistics losses into realized delivered profit.
4. **Discount & Price Elasticity**: Uses a simplified constant-elasticity formula (`Order Volume Δ ≈ Price Change % × Elasticity`) to demonstrate top-line vs. margin trade-offs; it is not a causal demand model.

---

## 11. Testing Documentation

Automated verification covers unit logic, edge cases, CSV validation, and interactive UI flows (`npm test`, `npm run build`, `npm run lint`). See [docs/PROJECT_DOCUMENTATION.md](docs/PROJECT_DOCUMENTATION.md) for the complete testing matrix.

| Suite | Scope Verified | Status |
| :--- | :--- | :--- |
| `src/test/analyticsAndData.test.ts` (10 tests) | 3,000-order financial integrity, KPI formulas, empty-dataset safety, all filter combinations, 100% `@svg-maps/india` state alignment, Indian formatters, What-If simulator bridge & zero-lever check, valid/invalid CSV parsing. | Passed |
| `src/test/dashboardUI.test.tsx` (3 integration tests) | Rendering all 6 tabs, synthetic data disclosures, India SVG map state click & reset, What-If presets & slider updates, Student Decision Lab quiz verification, Management Brief copy & `.md` export, empty search state, CSV download, invalid CSV rejection, valid CSV import & restore. | Passed |
| `npm run build` (`tsc -b && vite build`) | Strict TypeScript type-checking and Vite production bundle build. | Passed |
| `npm run lint` (`oxlint`) | Static analysis across 19 source & test files (0 warnings, 0 errors). | Passed |

---

## 12. Future Enhancements

- **Backend API & Cloud Database Integration**: Connect to PostgreSQL / Snowflake / REST APIs for multi-million-row real-time querying.
- **Time-Series Forecasting**: Add ARIMA / exponential smoothing projections for Q1–Q4 festive inventory planning.
- **Cohort & RFM Customer Analytics**: Track repeat purchase frequency, customer lifetime value (CLV), and Prime renewal behavior.
- **Pincode-Level Logistics Heatmaps**: Drill down from State/City into pincode delivery SLA bottlenecks.
- **Role-Based Access & Scheduled Email Digests**: Automated weekly PDF/CSV management snapshots.

---

## 13. Conclusion

The **Amazon India Business Intelligence Dashboard** demonstrates how raw e-commerce transaction records can be transformed into an intuitive, decision-ready analytics platform. By combining multi-dimensional cross-filtering, Indian Rupee KPIs, state-level choropleth mapping, strict CSV validation, and an interactive What-If Profit Simulator with a Student Decision Lab, the application bridges descriptive reporting and prescriptive business decision-making.

---

## 14. Running the Project

### Prerequisites
- Node.js `>= 20` and `npm`

### Commands

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Run automated unit & UI integration tests
npm test

# 4. Run static linter
npm run lint

# 5. Build for production
npm run build
```

Open the URL printed by `npm run dev` (typically `http://localhost:5173`) in your browser.
