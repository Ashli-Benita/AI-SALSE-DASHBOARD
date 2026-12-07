import type { AmazonOrder } from '../types/dashboard';
import { computeFulfillmentMetrics, computeKPIs, computePaymentMetrics } from './analytics';

export interface SimulationParams {
  codToUpiPct: number; // 0..80 (% of COD orders converted to UPI)
  upiCashbackInr: number; // 0..100 (₹ incentive per converted order)
  selfShipToFbaPct: number; // 0..100 (% of Self-Ship orders migrated to FBA)
  returnReductionPct: number; // 0..50 (% reduction in Returned orders)
  discountDeltaPct: number; // -5..5 (percentage point change in discount)
  priceElasticity: number; // 0.4..2.0 (demand sensitivity to price change)
}

export const DEFAULT_SIM_PARAMS: SimulationParams = {
  codToUpiPct: 35,
  upiCashbackInr: 40,
  selfShipToFbaPct: 60,
  returnReductionPct: 20,
  discountDeltaPct: -1.5,
  priceElasticity: 0.8,
};

export interface SimulationResult {
  baselineSales: number;
  baselineProfit: number;
  baselineMarginPct: number;
  baselineSlaPct: number;
  baselineLeakagePct: number;
  projectedSales: number;
  projectedProfit: number;
  projectedMarginPct: number;
  projectedSlaPct: number;
  projectedLeakagePct: number;
  codUplift: number;
  fbaUplift: number;
  returnUplift: number;
  discountProfitImpact: number;
  discountSalesImpact: number;
  totalProfitDelta: number;
  profitLiftPct: number;
  convertedCodOrders: number;
  migratedSelfShipOrders: number;
  preventedReturns: number;
  waterfallData: {
    step: string;
    value: number;
    fill: string;
  }[];
}

export function runWhatIfSimulation(
  orders: AmazonOrder[],
  params: SimulationParams
): SimulationResult {
  const kpis = computeKPIs(orders);
  const baselineSales = kpis.netSales;
  const baselineProfit = kpis.totalProfit;
  const baselineMarginPct = kpis.profitMarginPct;
  const baselineSlaPct = kpis.slaCompliancePct;
  const baselineLeakagePct = kpis.returnRate + kpis.cancellationRate;

  if (orders.length === 0) {
    return {
      baselineSales: 0,
      baselineProfit: 0,
      baselineMarginPct: 0,
      baselineSlaPct: 0,
      baselineLeakagePct: 0,
      projectedSales: 0,
      projectedProfit: 0,
      projectedMarginPct: 0,
      projectedSlaPct: 0,
      projectedLeakagePct: 0,
      codUplift: 0,
      fbaUplift: 0,
      returnUplift: 0,
      discountProfitImpact: 0,
      discountSalesImpact: 0,
      totalProfitDelta: 0,
      profitLiftPct: 0,
      convertedCodOrders: 0,
      migratedSelfShipOrders: 0,
      preventedReturns: 0,
      waterfallData: [],
    };
  }

  const payments = computePaymentMetrics(orders);
  const fulfillments = computeFulfillmentMetrics(orders);

  const codMetric = payments.find((p) => p.method === 'Cash on Delivery');
  const upiMetric = payments.find((p) => p.method === 'UPI');

  // 1. COD -> UPI Digital Conversion
  const codOrders = orders.filter((o) => o.paymentMethod === 'Cash on Delivery');
  const convertedCodOrders = Math.round((codOrders.length * params.codToUpiPct) / 100);
  const codRisk = codMetric?.cancelReturnRatePct ?? 18;
  const upiRisk = upiMetric?.cancelReturnRatePct ?? 7;
  const riskReductionRate = Math.max(0, (codRisk - upiRisk) / 100);
  const avgCodProfitOnDelivered =
    codOrders.filter((o) => o.orderStatus === 'Delivered').reduce((s, o) => s + o.profit, 0) /
    Math.max(1, codOrders.filter((o) => o.orderStatus === 'Delivered').length);
  const avgCodLossOnLeak =
    Math.abs(
      codOrders
        .filter((o) => o.orderStatus === 'Cancelled' || o.orderStatus === 'Returned')
        .reduce((s, o) => s + o.profit, 0) /
        Math.max(
          1,
          codOrders.filter((o) => o.orderStatus === 'Cancelled' || o.orderStatus === 'Returned')
            .length
        )
    ) || 120;

  const savedCodOrders = convertedCodOrders * riskReductionRate;
  const codGrossGain = savedCodOrders * (avgCodProfitOnDelivered + avgCodLossOnLeak);
  const cashbackCost = convertedCodOrders * params.upiCashbackInr;
  const codUplift = Math.round(codGrossGain - cashbackCost);
  const codSalesRecovered = Math.round(savedCodOrders * (codMetric?.aov ?? kpis.avgOrderValue));

  // 2. Self-Ship -> FBA Migration
  const selfShipOrders = orders.filter((o) => o.fulfillment === 'Self-Ship');
  const migratedSelfShipOrders = Math.round(
    (selfShipOrders.length * params.selfShipToFbaPct) / 100
  );
  const fbaMetric = fulfillments.find((f) => f.fulfillment === 'FBA (Prime)');
  const selfMetric = fulfillments.find((f) => f.fulfillment === 'Self-Ship');
  const shippingSavingPerOrder = Math.max(
    0,
    (selfMetric?.avgShippingCost ?? 105) - (fbaMetric?.avgShippingCost ?? 80)
  );
  const returnGapFba = Math.max(
    0,
    ((selfMetric?.returnRatePct ?? 10) - (fbaMetric?.returnRatePct ?? 4.5)) / 100
  );
  const fbaSavedReturns = migratedSelfShipOrders * returnGapFba;
  const fbaUplift = Math.round(
    migratedSelfShipOrders * shippingSavingPerOrder +
      fbaSavedReturns * (avgCodProfitOnDelivered * 0.8 + 140)
  );

  // SLA improvement from migrating Self-Ship -> FBA
  const slaGainOrders =
    migratedSelfShipOrders *
    Math.max(0, ((fbaMetric?.slaCompliancePct ?? 95) - (selfMetric?.slaCompliancePct ?? 72)) / 100);
  const projectedSlaPct = Math.min(
    99.5,
    baselineSlaPct + (slaGainOrders / orders.length) * 100
  );

  // 3. Quality / Sizing Return Reduction (on remaining non-COD-converted returned orders)
  const returnedOrders = orders.filter((o) => o.orderStatus === 'Returned');
  const preventedReturns = Math.round((returnedOrders.length * params.returnReductionPct) / 100);
  const avgDeliveredProfit =
    orders.filter((o) => o.orderStatus === 'Delivered').reduce((s, o) => s + o.profit, 0) /
    Math.max(1, orders.filter((o) => o.orderStatus === 'Delivered').length);
  const avgReturnLoss =
    Math.abs(returnedOrders.reduce((s, o) => s + o.profit, 0) / Math.max(1, returnedOrders.length)) ||
    160;
  const returnUplift = Math.round(preventedReturns * (avgDeliveredProfit * 0.65 + avgReturnLoss));
  const returnSalesRecovered = Math.round(preventedReturns * kpis.avgOrderValue * 0.75);

  // 4. Discount Optimization with Price Elasticity
  // Negative discountDeltaPct increases net realized price (+% margin) but reduces volume by elasticity * delta
  const activeOrders = orders.filter(
    (o) => o.orderStatus !== 'Cancelled' && o.orderStatus !== 'Returned'
  );
  const activeNetSales = activeOrders.reduce((s, o) => s + o.netSales, 0);
  const activeGross = activeOrders.reduce((s, o) => s + o.grossAmount, 0);

  // If discount decreases by 1.5pp, price rises by ~1.5pp => volume changes by -1.5% * elasticity
  const priceChangeFrac = -params.discountDeltaPct / 100;
  const volumeChangeFrac = -priceChangeFrac * params.priceElasticity;
  const newActiveNetSales =
    activeNetSales * (1 + volumeChangeFrac) + activeGross * priceChangeFrac * (1 + volumeChangeFrac);
  const discountSalesImpact = Math.round(newActiveNetSales - activeNetSales);

  const activeCogsAndShip = activeOrders.reduce((s, o) => s + o.cogs + o.shippingCost, 0);
  const newCogsAndShip = activeCogsAndShip * (1 + volumeChangeFrac);
  const baselineActiveProfit = activeNetSales - activeCogsAndShip;
  const newActiveProfit = newActiveNetSales - newCogsAndShip;
  const discountProfitImpact = Math.round(newActiveProfit - baselineActiveProfit);

  const totalProfitDelta = codUplift + fbaUplift + returnUplift + discountProfitImpact;
  const projectedProfit = Math.round(baselineProfit + totalProfitDelta);
  const projectedSales = Math.max(
    0,
    Math.round(baselineSales + codSalesRecovered + returnSalesRecovered + discountSalesImpact)
  );
  const projectedMarginPct =
    projectedSales > 0 ? (projectedProfit / projectedSales) * 100 : baselineMarginPct;

  const totalLeakReduction = savedCodOrders + fbaSavedReturns + preventedReturns;
  const projectedLeakagePct = Math.max(
    1.5,
    baselineLeakagePct - (totalLeakReduction / orders.length) * 100
  );

  const profitLiftPct =
    baselineProfit !== 0 ? (totalProfitDelta / Math.abs(baselineProfit)) * 100 : 0;

  return {
    baselineSales: Math.round(baselineSales),
    baselineProfit: Math.round(baselineProfit),
    baselineMarginPct,
    baselineSlaPct,
    baselineLeakagePct,
    projectedSales,
    projectedProfit,
    projectedMarginPct,
    projectedSlaPct,
    projectedLeakagePct,
    codUplift,
    fbaUplift,
    returnUplift,
    discountProfitImpact,
    discountSalesImpact,
    totalProfitDelta,
    profitLiftPct,
    convertedCodOrders,
    migratedSelfShipOrders,
    preventedReturns,
    waterfallData: [
      { step: 'Baseline Profit', value: Math.round(baselineProfit), fill: '#64748b' },
      {
        step: 'COD → UPI Shift',
        value: codUplift,
        fill: codUplift >= 0 ? '#10b981' : '#ef4444',
      },
      {
        step: 'FBA Migration',
        value: fbaUplift,
        fill: fbaUplift >= 0 ? '#0ea5e9' : '#ef4444',
      },
      {
        step: 'Return Reduction',
        value: returnUplift,
        fill: returnUplift >= 0 ? '#14b8a6' : '#ef4444',
      },
      {
        step: 'Discount Lever',
        value: discountProfitImpact,
        fill: discountProfitImpact >= 0 ? '#f59e0b' : '#ef4444',
      },
      { step: 'Projected Profit', value: projectedProfit, fill: '#059669' },
    ],
  };
}
