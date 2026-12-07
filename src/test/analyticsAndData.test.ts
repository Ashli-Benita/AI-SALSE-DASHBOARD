import { describe, expect, it } from 'vitest';
import rawIndiaMap from '@svg-maps/india';
import { generateAmazonIndiaDataset } from '../data/generateDataset';
import {
  computeCategoryMetrics,
  computeCityMetrics,
  computeCityTierMetrics,
  computeFulfillmentMetrics,
  computeKPIs,
  computeMonthlyTrend,
  computePaymentMetrics,
  computeProductMetrics,
  computeRegionMetrics,
  computeStateMetrics,
  computeStatusMetrics,
  DEFAULT_FILTERS,
  filterOrders,
  generateManagementInsights,
} from '../utils/analytics';
import { formatAxisINR, formatINRCompact, formatINRExact, formatPct } from '../utils/formatters';
import { DEFAULT_SIM_PARAMS, runWhatIfSimulation } from '../utils/simulation';
import { parseCSVText } from '../utils/csvHelper';

describe('Dataset, KPI Calculations, Filters & Analytics Engine', () => {
  const orders = generateAmazonIndiaDataset(3000);

  it('generates 3,000 deterministic orders with valid financial integrity', () => {
    expect(orders).toHaveLength(3000);
    for (const o of orders) {
      expect(o.orderId).toMatch(/^AMZ-IN-/);
      expect(o.quantity).toBeGreaterThanOrEqual(1);
      expect(o.unitPrice).toBeGreaterThan(0);
      if (o.orderStatus === 'Delivered' || o.orderStatus === 'Shipped' || o.orderStatus === 'Pending') {
        expect(o.profit).toBe(o.netSales - o.cogs - o.shippingCost);
      }
      if (o.orderStatus === 'Cancelled') {
        expect(o.netSales).toBe(0);
        expect(o.profit).toBeLessThanOrEqual(0);
      }
    }
  });

  it('computes accurate KPI summary metrics and handles empty arrays safely', () => {
    const kpis = computeKPIs(orders);
    expect(kpis.totalOrders).toBe(3000);
    expect(kpis.netSales).toBeGreaterThan(0);
    expect(kpis.totalProfit).toBeGreaterThan(0);
    expect(kpis.profitMarginPct).toBeCloseTo((kpis.totalProfit / kpis.netSales) * 100, 5);
    expect(kpis.deliverySuccessRate + kpis.returnRate + kpis.cancellationRate).toBeLessThanOrEqual(100);
    expect(kpis.avgRating).toBeGreaterThan(3.5);
    expect(kpis.avgRating).toBeLessThanOrEqual(5);

    const emptyKpis = computeKPIs([]);
    expect(emptyKpis.totalOrders).toBe(0);
    expect(emptyKpis.netSales).toBe(0);
    expect(emptyKpis.profitMarginPct).toBe(0);
    expect(emptyKpis.avgOrderValue).toBe(0);
  });

  it('applies all global filters accurately including date ranges and search queries', () => {
    const q4South = filterOrders(orders, {
      ...DEFAULT_FILTERS,
      quarter: 'Q4',
      region: 'South',
      paymentMethod: 'UPI',
    });
    expect(q4South.length).toBeGreaterThan(0);
    expect(q4South.every((o) => o.quarter === 'Q4' && o.region === 'South' && o.paymentMethod === 'UPI')).toBe(true);

    const dateFiltered = filterOrders(orders, {
      ...DEFAULT_FILTERS,
      dateFrom: '2025-10-01',
      dateTo: '2025-10-31',
    });
    expect(dateFiltered.length).toBeGreaterThan(0);
    expect(dateFiltered.every((o) => o.orderDate >= '2025-10-01' && o.orderDate <= '2025-10-31')).toBe(true);

    const searchFiltered = filterOrders(orders, {
      ...DEFAULT_FILTERS,
      searchQuery: 'OnePlus',
    });
    expect(searchFiltered.length).toBeGreaterThan(0);
    expect(searchFiltered.every((o) => o.productName.toLowerCase().includes('oneplus'))).toBe(true);

    const impossible = filterOrders(orders, {
      ...DEFAULT_FILTERS,
      searchQuery: 'NON_EXISTENT_SKU_XYZ_999',
    });
    expect(impossible).toHaveLength(0);
  });

  it('aligns 100% of dataset states with @svg-maps/india state names', () => {
    const indiaMap = rawIndiaMap as unknown as { locations: { name: string }[] };
    const mapNames = new Set(indiaMap.locations.map((l) => l.name.toLowerCase()));
    const states = computeStateMetrics(orders);
    expect(states.length).toBeGreaterThanOrEqual(25);
    const unmapped = states.filter((s) => !mapNames.has(s.state.toLowerCase()));
    expect(unmapped).toEqual([]);
  });

  it('produces consistent aggregations across trends, categories, products, payments, fulfillments, cities, regions, and insights', () => {
    const monthly = computeMonthlyTrend(orders);
    expect(monthly).toHaveLength(12);
    const categories = computeCategoryMetrics(orders);
    expect(categories).toHaveLength(8);
    const products = computeProductMetrics(orders);
    expect(products).toHaveLength(34);
    const statuses = computeStatusMetrics(orders);
    expect(statuses.reduce((s, x) => s + x.orders, 0)).toBe(3000);
    const payments = computePaymentMetrics(orders);
    expect(payments).toHaveLength(7);
    const fulfillments = computeFulfillmentMetrics(orders);
    expect(fulfillments).toHaveLength(4);
    const cities = computeCityMetrics(orders);
    expect(cities.length).toBeGreaterThan(20);
    const regions = computeRegionMetrics(orders);
    expect(regions).toHaveLength(6);
    const tiers = computeCityTierMetrics(orders);
    expect(tiers).toHaveLength(3);
    const insights = generateManagementInsights(orders);
    expect(insights.length).toBe(4);
  });
});

describe('Indian Formatters', () => {
  it('formats INR amounts in Cr, L, K, and exact en-IN grouping', () => {
    expect(formatINRCompact(12500000)).toBe('₹1.25 Cr');
    expect(formatINRCompact(450000)).toBe('₹4.50 L');
    expect(formatINRCompact(15500)).toBe('₹15.5 K');
    expect(formatINRExact(124500)).toBe('₹1,24,500');
    expect(formatAxisINR(20000000)).toBe('₹2.0Cr');
    expect(formatPct(24.756, 1)).toBe('24.8%');
  });
});

describe('What-If Simulation Engine', () => {
  const orders = generateAmazonIndiaDataset(3000);

  it('computes positive profit bridge under default optimization levers', () => {
    const sim = runWhatIfSimulation(orders, DEFAULT_SIM_PARAMS);
    expect(sim.projectedProfit).toBeGreaterThan(sim.baselineProfit);
    expect(sim.totalProfitDelta).toBe(
      sim.codUplift + sim.fbaUplift + sim.returnUplift + sim.discountProfitImpact
    );
    expect(sim.waterfallData).toHaveLength(6);
    expect(sim.projectedSlaPct).toBeGreaterThanOrEqual(sim.baselineSlaPct);
    expect(sim.projectedLeakagePct).toBeLessThanOrEqual(sim.baselineLeakagePct);
  });

  it('returns zero delta when all levers are set to 0 and handles empty input safely', () => {
    const zeroSim = runWhatIfSimulation(orders, {
      codToUpiPct: 0,
      upiCashbackInr: 0,
      selfShipToFbaPct: 0,
      returnReductionPct: 0,
      discountDeltaPct: 0,
      priceElasticity: 1.0,
    });
    expect(zeroSim.totalProfitDelta).toBe(0);
    expect(zeroSim.projectedProfit).toBe(zeroSim.baselineProfit);

    const emptySim = runWhatIfSimulation([], DEFAULT_SIM_PARAMS);
    expect(emptySim.baselineProfit).toBe(0);
    expect(emptySim.waterfallData).toEqual([]);
  });
});

describe('CSV Validation & Parsing', () => {
  it('parses valid Amazon India CSV formats and normalizes fields', () => {
    const csv = [
      'Order ID,Order Date,Product Name,Category,Quantity,Net Sales (INR),Profit (INR),Order Status,Payment Method,Fulfillment,State,City',
      'ORD-1,2025-10-15,OnePlus Nord CE 4,Electronics,1,22000,4200,Delivered,UPI,FBA,Karnataka,Bengaluru',
      'ORD-2,2025-10-16,Allen Solly Polo,Fashion,2,1800,600,Cancelled,COD,Self-Ship,Maharashtra,Pune',
    ].join('\n');

    const { orders } = parseCSVText(csv);
    expect(orders).toHaveLength(2);
    expect(orders[0].state).toBe('Karnataka');
    expect(orders[0].region).toBe('South');
    expect(orders[0].quarter).toBe('Q4');
    expect(orders[1].paymentMethod).toBe('Cash on Delivery');
    expect(orders[1].orderStatus).toBe('Cancelled');
    expect(orders[1].fulfillment).toBe('Self-Ship');
  });

  it('rejects empty, header-only, or unrecognizable CSV inputs', () => {
    expect(() => parseCSVText('')).toThrow();
    expect(() => parseCSVText('Order ID,Order Date,Net Sales\n')).toThrow();
    expect(() => parseCSVText('foo,bar\n1,2')).toThrow(/Unrecognized CSV columns/i);
  });
});
