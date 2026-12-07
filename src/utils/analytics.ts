import type {
  AmazonOrder,
  CategoryMetric,
  CityMetric,
  CityTier,
  DashboardFilters,
  FulfillmentMetric,
  FulfillmentType,
  KPISummary,
  ManagementInsight,
  MonthlyTrendPoint,
  OrderStatus,
  PaymentMethod,
  PaymentMetric,
  ProductMetric,
  RegionMetric,
  RegionName,
  StateMetric,
  StatusMetric,
} from '../types/dashboard';
import { formatINRCompact, formatPct } from './formatters';

export const DEFAULT_FILTERS: DashboardFilters = {
  dateFrom: '',
  dateTo: '',
  quarter: 'ALL',
  region: 'ALL',
  state: 'ALL',
  category: 'ALL',
  orderStatus: 'ALL',
  paymentMethod: 'ALL',
  fulfillment: 'ALL',
  customerSegment: 'ALL',
  cityTier: 'ALL',
  searchQuery: '',
};

export function filterOrders(
  orders: AmazonOrder[],
  filters: DashboardFilters
): AmazonOrder[] {
  const q = filters.searchQuery.trim().toLowerCase();
  return orders.filter((o) => {
    if (filters.dateFrom && o.orderDate < filters.dateFrom) return false;
    if (filters.dateTo && o.orderDate > filters.dateTo) return false;
    if (filters.quarter !== 'ALL' && o.quarter !== filters.quarter) return false;
    if (filters.region !== 'ALL' && o.region !== filters.region) return false;
    if (filters.state !== 'ALL' && o.state !== filters.state) return false;
    if (filters.category !== 'ALL' && o.category !== filters.category) return false;
    if (filters.orderStatus !== 'ALL' && o.orderStatus !== filters.orderStatus) return false;
    if (filters.paymentMethod !== 'ALL' && o.paymentMethod !== filters.paymentMethod) return false;
    if (filters.fulfillment !== 'ALL' && o.fulfillment !== filters.fulfillment) return false;
    if (filters.customerSegment !== 'ALL' && o.customerSegment !== filters.customerSegment) return false;
    if (filters.cityTier !== 'ALL' && o.cityTier !== filters.cityTier) return false;
    if (q) {
      const hay = `${o.orderId} ${o.productName} ${o.brand} ${o.category} ${o.city} ${o.state}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function computeKPIs(orders: AmazonOrder[]): KPISummary {
  const totalOrders = orders.length;
  if (totalOrders === 0) {
    return {
      totalOrders: 0,
      totalUnits: 0,
      grossSales: 0,
      netSales: 0,
      totalProfit: 0,
      profitMarginPct: 0,
      avgOrderValue: 0,
      avgDiscountPct: 0,
      deliveredOrders: 0,
      deliverySuccessRate: 0,
      cancellationRate: 0,
      returnRate: 0,
      primeSharePct: 0,
      avgDeliveryDays: 0,
      slaCompliancePct: 0,
      avgRating: 0,
    };
  }

  let totalUnits = 0;
  let grossSales = 0;
  let netSales = 0;
  let totalProfit = 0;
  let discountSum = 0;
  let deliveredOrders = 0;
  let cancelledOrders = 0;
  let returnedOrders = 0;
  let primeOrders = 0;
  let deliveryDaysSum = 0;
  let slaMetCount = 0;
  let ratingSum = 0;

  for (const o of orders) {
    totalUnits += o.quantity;
    grossSales += o.grossAmount;
    netSales += o.netSales;
    totalProfit += o.profit;
    discountSum += o.discountPct;
    if (o.orderStatus === 'Delivered') deliveredOrders++;
    if (o.orderStatus === 'Cancelled') cancelledOrders++;
    if (o.orderStatus === 'Returned') returnedOrders++;
    if (o.isPrime) primeOrders++;
    deliveryDaysSum += o.deliveryDays;
    if (o.slaMet) slaMetCount++;
    ratingSum += o.customerRating;
  }

  const nonCancelled = totalOrders - cancelledOrders;

  return {
    totalOrders,
    totalUnits,
    grossSales,
    netSales,
    totalProfit,
    profitMarginPct: netSales > 0 ? (totalProfit / netSales) * 100 : 0,
    avgOrderValue: nonCancelled > 0 ? netSales / nonCancelled : 0,
    avgDiscountPct: discountSum / totalOrders,
    deliveredOrders,
    deliverySuccessRate: (deliveredOrders / totalOrders) * 100,
    cancellationRate: (cancelledOrders / totalOrders) * 100,
    returnRate: (returnedOrders / totalOrders) * 100,
    primeSharePct: (primeOrders / totalOrders) * 100,
    avgDeliveryDays: deliveryDaysSum / totalOrders,
    slaCompliancePct: (slaMetCount / totalOrders) * 100,
    avgRating: ratingSum / totalOrders,
  };
}

export function computeMonthlyTrend(orders: AmazonOrder[]): MonthlyTrendPoint[] {
  const map = new Map<
    string,
    {
      month: string;
      monthLabel: string;
      netSales: number;
      profit: number;
      orders: number;
      delivered: number;
      cancelledOrReturned: number;
      nonCancelled: number;
    }
  >();

  for (const o of orders) {
    let entry = map.get(o.month);
    if (!entry) {
      entry = {
        month: o.month,
        monthLabel: o.monthLabel,
        netSales: 0,
        profit: 0,
        orders: 0,
        delivered: 0,
        cancelledOrReturned: 0,
        nonCancelled: 0,
      };
      map.set(o.month, entry);
    }
    entry.netSales += o.netSales;
    entry.profit += o.profit;
    entry.orders += 1;
    if (o.orderStatus === 'Delivered') entry.delivered += 1;
    if (o.orderStatus === 'Cancelled' || o.orderStatus === 'Returned') {
      entry.cancelledOrReturned += 1;
    }
    if (o.orderStatus !== 'Cancelled') entry.nonCancelled += 1;
  }

  return Array.from(map.values())
    .sort((a, b) => a.month.localeCompare(b.month))
    .map((m) => ({
      month: m.month,
      monthLabel: m.monthLabel,
      netSales: Math.round(m.netSales),
      profit: Math.round(m.profit),
      orders: m.orders,
      delivered: m.delivered,
      cancelledOrReturned: m.cancelledOrReturned,
      profitMarginPct: m.netSales > 0 ? Number(((m.profit / m.netSales) * 100).toFixed(1)) : 0,
      aov: m.nonCancelled > 0 ? Math.round(m.netSales / m.nonCancelled) : 0,
    }));
}

export function computeCategoryMetrics(orders: AmazonOrder[]): CategoryMetric[] {
  const map = new Map<
    string,
    {
      orders: number;
      units: number;
      netSales: number;
      profit: number;
      discountSum: number;
      returned: number;
      nonCancelled: number;
    }
  >();

  let grandSales = 0;
  for (const o of orders) {
    grandSales += o.netSales;
    let e = map.get(o.category);
    if (!e) {
      e = {
        orders: 0,
        units: 0,
        netSales: 0,
        profit: 0,
        discountSum: 0,
        returned: 0,
        nonCancelled: 0,
      };
      map.set(o.category, e);
    }
    e.orders += 1;
    e.units += o.quantity;
    e.netSales += o.netSales;
    e.profit += o.profit;
    e.discountSum += o.discountPct;
    if (o.orderStatus === 'Returned') e.returned += 1;
    if (o.orderStatus !== 'Cancelled') e.nonCancelled += 1;
  }

  return Array.from(map.entries())
    .map(([category, e]) => ({
      category,
      orders: e.orders,
      units: e.units,
      netSales: Math.round(e.netSales),
      profit: Math.round(e.profit),
      profitMarginPct: e.netSales > 0 ? Number(((e.profit / e.netSales) * 100).toFixed(1)) : 0,
      avgDiscountPct: e.orders > 0 ? Number((e.discountSum / e.orders).toFixed(1)) : 0,
      returnRatePct: e.orders > 0 ? Number(((e.returned / e.orders) * 100).toFixed(1)) : 0,
      aov: e.nonCancelled > 0 ? Math.round(e.netSales / e.nonCancelled) : 0,
      sharePct: grandSales > 0 ? Number(((e.netSales / grandSales) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.netSales - a.netSales);
}

export function computeProductMetrics(orders: AmazonOrder[]): ProductMetric[] {
  const map = new Map<
    string,
    {
      productId: string;
      productName: string;
      category: string;
      subCategory: string;
      brand: string;
      orders: number;
      units: number;
      netSales: number;
      profit: number;
      returned: number;
      ratingSum: number;
    }
  >();

  for (const o of orders) {
    let e = map.get(o.productId);
    if (!e) {
      e = {
        productId: o.productId,
        productName: o.productName,
        category: o.category,
        subCategory: o.subCategory,
        brand: o.brand,
        orders: 0,
        units: 0,
        netSales: 0,
        profit: 0,
        returned: 0,
        ratingSum: 0,
      };
      map.set(o.productId, e);
    }
    e.orders += 1;
    e.units += o.quantity;
    e.netSales += o.netSales;
    e.profit += o.profit;
    if (o.orderStatus === 'Returned') e.returned += 1;
    e.ratingSum += o.customerRating;
  }

  return Array.from(map.values())
    .map((e) => ({
      productId: e.productId,
      productName: e.productName,
      category: e.category,
      subCategory: e.subCategory,
      brand: e.brand,
      orders: e.orders,
      units: e.units,
      netSales: Math.round(e.netSales),
      profit: Math.round(e.profit),
      profitMarginPct: e.netSales > 0 ? Number(((e.profit / e.netSales) * 100).toFixed(1)) : 0,
      returnRatePct: e.orders > 0 ? Number(((e.returned / e.orders) * 100).toFixed(1)) : 0,
      avgRating: e.orders > 0 ? Number((e.ratingSum / e.orders).toFixed(2)) : 0,
    }))
    .sort((a, b) => b.netSales - a.netSales);
}

export function computeStatusMetrics(orders: AmazonOrder[]): StatusMetric[] {
  const statuses: OrderStatus[] = ['Delivered', 'Shipped', 'Pending', 'Returned', 'Cancelled'];
  const total = orders.length;
  return statuses
    .map((status) => {
      const group = orders.filter((o) => o.orderStatus === status);
      const netSales = group.reduce((s, o) => s + o.netSales, 0);
      const avgDeliveryDays =
        group.length > 0
          ? group.reduce((s, o) => s + o.deliveryDays, 0) / group.length
          : 0;
      return {
        status,
        orders: group.length,
        netSales: Math.round(netSales),
        sharePct: total > 0 ? Number(((group.length / total) * 100).toFixed(1)) : 0,
        avgDeliveryDays: Number(avgDeliveryDays.toFixed(1)),
      };
    })
    .filter((s) => s.orders > 0);
}

export function computePaymentMetrics(orders: AmazonOrder[]): PaymentMetric[] {
  const map = new Map<
    PaymentMethod,
    {
      orders: number;
      netSales: number;
      profit: number;
      cancelReturn: number;
      nonCancelled: number;
    }
  >();

  let totalOrders = orders.length;
  let totalSales = 0;

  for (const o of orders) {
    totalSales += o.netSales;
    let e = map.get(o.paymentMethod);
    if (!e) {
      e = { orders: 0, netSales: 0, profit: 0, cancelReturn: 0, nonCancelled: 0 };
      map.set(o.paymentMethod, e);
    }
    e.orders += 1;
    e.netSales += o.netSales;
    e.profit += o.profit;
    if (o.orderStatus === 'Cancelled' || o.orderStatus === 'Returned') e.cancelReturn += 1;
    if (o.orderStatus !== 'Cancelled') e.nonCancelled += 1;
  }

  return Array.from(map.entries())
    .map(([method, e]) => ({
      method,
      orders: e.orders,
      netSales: Math.round(e.netSales),
      profit: Math.round(e.profit),
      sharePct: totalOrders > 0 ? Number(((e.orders / totalOrders) * 100).toFixed(1)) : 0,
      salesSharePct: totalSales > 0 ? Number(((e.netSales / totalSales) * 100).toFixed(1)) : 0,
      aov: e.nonCancelled > 0 ? Math.round(e.netSales / e.nonCancelled) : 0,
      cancelReturnRatePct: e.orders > 0 ? Number(((e.cancelReturn / e.orders) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.orders - a.orders);
}

export function computeFulfillmentMetrics(orders: AmazonOrder[]): FulfillmentMetric[] {
  const map = new Map<
    FulfillmentType,
    {
      orders: number;
      netSales: number;
      profit: number;
      daysSum: number;
      slaMet: number;
      returned: number;
      ratingSum: number;
      shipCostSum: number;
    }
  >();

  const totalOrders = orders.length;
  for (const o of orders) {
    let e = map.get(o.fulfillment);
    if (!e) {
      e = {
        orders: 0,
        netSales: 0,
        profit: 0,
        daysSum: 0,
        slaMet: 0,
        returned: 0,
        ratingSum: 0,
        shipCostSum: 0,
      };
      map.set(o.fulfillment, e);
    }
    e.orders += 1;
    e.netSales += o.netSales;
    e.profit += o.profit;
    e.daysSum += o.deliveryDays;
    if (o.slaMet) e.slaMet += 1;
    if (o.orderStatus === 'Returned') e.returned += 1;
    e.ratingSum += o.customerRating;
    e.shipCostSum += o.shippingCost;
  }

  return Array.from(map.entries())
    .map(([fulfillment, e]) => ({
      fulfillment,
      orders: e.orders,
      netSales: Math.round(e.netSales),
      profit: Math.round(e.profit),
      profitMarginPct: e.netSales > 0 ? Number(((e.profit / e.netSales) * 100).toFixed(1)) : 0,
      sharePct: totalOrders > 0 ? Number(((e.orders / totalOrders) * 100).toFixed(1)) : 0,
      avgDeliveryDays: e.orders > 0 ? Number((e.daysSum / e.orders).toFixed(1)) : 0,
      slaCompliancePct: e.orders > 0 ? Number(((e.slaMet / e.orders) * 100).toFixed(1)) : 0,
      returnRatePct: e.orders > 0 ? Number(((e.returned / e.orders) * 100).toFixed(1)) : 0,
      avgRating: e.orders > 0 ? Number((e.ratingSum / e.orders).toFixed(2)) : 0,
      avgShippingCost: e.orders > 0 ? Math.round(e.shipCostSum / e.orders) : 0,
    }))
    .sort((a, b) => b.netSales - a.netSales);
}

export function computeStateMetrics(orders: AmazonOrder[]): StateMetric[] {
  const map = new Map<
    string,
    {
      region: RegionName;
      orders: number;
      netSales: number;
      profit: number;
      codOrders: number;
      returned: number;
      primeOrders: number;
      nonCancelled: number;
      catSales: Map<string, number>;
    }
  >();

  for (const o of orders) {
    let e = map.get(o.state);
    if (!e) {
      e = {
        region: o.region,
        orders: 0,
        netSales: 0,
        profit: 0,
        codOrders: 0,
        returned: 0,
        primeOrders: 0,
        nonCancelled: 0,
        catSales: new Map(),
      };
      map.set(o.state, e);
    }
    e.orders += 1;
    e.netSales += o.netSales;
    e.profit += o.profit;
    if (o.paymentMethod === 'Cash on Delivery') e.codOrders += 1;
    if (o.orderStatus === 'Returned') e.returned += 1;
    if (o.isPrime) e.primeOrders += 1;
    if (o.orderStatus !== 'Cancelled') e.nonCancelled += 1;
    e.catSales.set(o.category, (e.catSales.get(o.category) ?? 0) + o.netSales);
  }

  return Array.from(map.entries())
    .map(([state, e]) => {
      let topCategory = 'N/A';
      let topVal = -1;
      for (const [cat, val] of e.catSales.entries()) {
        if (val > topVal) {
          topVal = val;
          topCategory = cat;
        }
      }
      return {
        state,
        region: e.region,
        orders: e.orders,
        netSales: Math.round(e.netSales),
        profit: Math.round(e.profit),
        profitMarginPct: e.netSales > 0 ? Number(((e.profit / e.netSales) * 100).toFixed(1)) : 0,
        aov: e.nonCancelled > 0 ? Math.round(e.netSales / e.nonCancelled) : 0,
        codSharePct: e.orders > 0 ? Number(((e.codOrders / e.orders) * 100).toFixed(1)) : 0,
        returnRatePct: e.orders > 0 ? Number(((e.returned / e.orders) * 100).toFixed(1)) : 0,
        topCategory,
        primeSharePct: e.orders > 0 ? Number(((e.primeOrders / e.orders) * 100).toFixed(1)) : 0,
      };
    })
    .sort((a, b) => b.netSales - a.netSales);
}

export function computeCityMetrics(orders: AmazonOrder[]): CityMetric[] {
  const map = new Map<
    string,
    {
      city: string;
      state: string;
      cityTier: CityTier;
      region: RegionName;
      orders: number;
      netSales: number;
      profit: number;
      nonCancelled: number;
    }
  >();

  for (const o of orders) {
    const key = `${o.city}|${o.state}`;
    let e = map.get(key);
    if (!e) {
      e = {
        city: o.city,
        state: o.state,
        cityTier: o.cityTier,
        region: o.region,
        orders: 0,
        netSales: 0,
        profit: 0,
        nonCancelled: 0,
      };
      map.set(key, e);
    }
    e.orders += 1;
    e.netSales += o.netSales;
    e.profit += o.profit;
    if (o.orderStatus !== 'Cancelled') e.nonCancelled += 1;
  }

  return Array.from(map.values())
    .map((e) => ({
      city: e.city,
      state: e.state,
      cityTier: e.cityTier,
      region: e.region,
      orders: e.orders,
      netSales: Math.round(e.netSales),
      profit: Math.round(e.profit),
      aov: e.nonCancelled > 0 ? Math.round(e.netSales / e.nonCancelled) : 0,
    }))
    .sort((a, b) => b.netSales - a.netSales);
}

export function computeRegionMetrics(orders: AmazonOrder[]): RegionMetric[] {
  const map = new Map<
    RegionName,
    { orders: number; netSales: number; profit: number; codOrders: number }
  >();
  let totalSales = 0;

  for (const o of orders) {
    totalSales += o.netSales;
    let e = map.get(o.region);
    if (!e) {
      e = { orders: 0, netSales: 0, profit: 0, codOrders: 0 };
      map.set(o.region, e);
    }
    e.orders += 1;
    e.netSales += o.netSales;
    e.profit += o.profit;
    if (o.paymentMethod === 'Cash on Delivery') e.codOrders += 1;
  }

  return Array.from(map.entries())
    .map(([region, e]) => ({
      region,
      orders: e.orders,
      netSales: Math.round(e.netSales),
      profit: Math.round(e.profit),
      profitMarginPct: e.netSales > 0 ? Number(((e.profit / e.netSales) * 100).toFixed(1)) : 0,
      sharePct: totalSales > 0 ? Number(((e.netSales / totalSales) * 100).toFixed(1)) : 0,
      codSharePct: e.orders > 0 ? Number(((e.codOrders / e.orders) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.netSales - a.netSales);
}

export function computeCityTierMetrics(orders: AmazonOrder[]) {
  const tiers: CityTier[] = ['Tier 1 (Metro)', 'Tier 2', 'Tier 3'];
  return tiers
    .map((tier) => {
      const g = orders.filter((o) => o.cityTier === tier);
      const netSales = g.reduce((s, o) => s + o.netSales, 0);
      const profit = g.reduce((s, o) => s + o.profit, 0);
      const cod = g.filter((o) => o.paymentMethod === 'Cash on Delivery').length;
      return {
        tier,
        orders: g.length,
        netSales: Math.round(netSales),
        profit: Math.round(profit),
        sharePct: orders.length > 0 ? Number(((g.length / orders.length) * 100).toFixed(1)) : 0,
        codSharePct: g.length > 0 ? Number(((cod / g.length) * 100).toFixed(1)) : 0,
      };
    })
    .filter((t) => t.orders > 0);
}

export function generateManagementInsights(orders: AmazonOrder[]): ManagementInsight[] {
  if (orders.length === 0) return [];

  const insights: ManagementInsight[] = [];
  const categories = computeCategoryMetrics(orders);
  const payments = computePaymentMetrics(orders);
  const fulfillments = computeFulfillmentMetrics(orders);
  const states = computeStateMetrics(orders);
  const months = computeMonthlyTrend(orders);

  // 1. Top revenue vs highest margin category
  if (categories.length > 1) {
    const topRev = categories[0];
    const highestMargin = [...categories].sort((a, b) => b.profitMarginPct - a.profitMarginPct)[0];
    insights.push({
      id: 'cat-margin-gap',
      type: 'opportunity',
      title: `${highestMargin.category} leads profitability`,
      metric: `${formatPct(highestMargin.profitMarginPct)} Margin`,
      description: `While ${topRev.category} drives ${formatPct(topRev.sharePct)} of revenue (${formatINRCompact(topRev.netSales)}), ${highestMargin.category} achieves ${formatPct(highestMargin.profitMarginPct)} net margin.`,
      recommendation: `Bundle high-margin ${highestMargin.category} accessories at checkout with ${topRev.category} orders to lift blended net margin.`,
    });
  }

  // 2. COD vs Digital Payment cancellation/return risk
  const cod = payments.find((p) => p.method === 'Cash on Delivery');
  const upi = payments.find((p) => p.method === 'UPI');
  if (cod && upi) {
    insights.push({
      id: 'cod-risk',
      type: 'warning',
      title: 'COD drives higher return & cancel leakage',
      metric: `${formatPct(cod.cancelReturnRatePct)} vs ${formatPct(upi.cancelReturnRatePct)} (UPI)`,
      description: `Cash on Delivery accounts for ${formatPct(cod.sharePct)} of orders but suffers a ${formatPct(cod.cancelReturnRatePct)} cancel/return rate compared to ${formatPct(upi.cancelReturnRatePct)} on UPI.`,
      recommendation: `Offer instant ₹50–₹100 Amazon Pay / UPI cashback incentives at checkout in high-COD Tier 2/3 pincodes to reduce RTO losses.`,
    });
  }

  // 3. Fulfillment SLA & Return Comparison
  const fba = fulfillments.find((f) => f.fulfillment === 'FBA (Prime)');
  const selfShip = fulfillments.find((f) => f.fulfillment === 'Self-Ship');
  if (fba && selfShip) {
    insights.push({
      id: 'fulfillment-shift',
      type: 'action',
      title: 'Migrate Self-Ship SKUs to FBA / Easy Ship',
      metric: `${fba.avgDeliveryDays}d vs ${selfShip.avgDeliveryDays}d`,
      description: `FBA (Prime) delivers in ${fba.avgDeliveryDays} days with ${formatPct(fba.slaCompliancePct)} SLA compliance and ${fba.avgRating}★ rating, whereas Self-Ship averages ${selfShip.avgDeliveryDays} days (${formatPct(selfShip.slaCompliancePct)} SLA).`,
      recommendation: `Onboard top-selling Self-Ship sellers in high-demand clusters onto FBA to cut transit delays and boost customer repeat rate.`,
    });
  }

  // 4. Peak Seasonal Month & Regional Powerhouse
  if (months.length > 1 && states.length > 0) {
    const peakMonth = [...months].sort((a, b) => b.netSales - a.netSales)[0];
    const topState = states[0];
    insights.push({
      id: 'geo-seasonal-peak',
      type: 'strength',
      title: `${topState.state} & ${peakMonth.monthLabel} anchor growth`,
      metric: `${formatINRCompact(topState.netSales)}`,
      description: `${topState.state} leads all states with ${topState.orders.toLocaleString('en-IN')} orders (${formatPct(topState.profitMarginPct)} margin), while ${peakMonth.monthLabel} peaked at ${formatINRCompact(peakMonth.netSales)}.`,
      recommendation: `Pre-position fast-moving ${topState.topCategory} inventory in regional FBA fulfillment centers 3 weeks ahead of festive peaks.`,
    });
  }

  return insights;
}
