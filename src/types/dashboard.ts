export type OrderStatus =
  | 'Delivered'
  | 'Shipped'
  | 'Pending'
  | 'Cancelled'
  | 'Returned';

export type PaymentMethod =
  | 'UPI'
  | 'Credit Card'
  | 'Debit Card'
  | 'Cash on Delivery'
  | 'Amazon Pay Wallet'
  | 'Net Banking'
  | 'EMI';

export type FulfillmentType =
  | 'FBA (Prime)'
  | 'Easy Ship'
  | 'Seller Flex'
  | 'Self-Ship';

export type RegionName =
  | 'North'
  | 'South'
  | 'West'
  | 'East'
  | 'Central'
  | 'North-East';

export type CityTier = 'Tier 1 (Metro)' | 'Tier 2' | 'Tier 3';

export type CustomerSegment = 'Prime Member' | 'Regular' | 'Business (B2B)';

export interface AmazonOrder {
  orderId: string;
  orderDate: string; // YYYY-MM-DD
  month: string; // YYYY-MM
  monthLabel: string; // Jan 25
  quarter: string; // Q1..Q4
  productId: string;
  productName: string;
  category: string;
  subCategory: string;
  brand: string;
  quantity: number;
  unitPrice: number;
  discountPct: number;
  grossAmount: number;
  discountAmount: number;
  netSales: number;
  cogs: number;
  shippingCost: number;
  profit: number;
  profitMarginPct: number;
  orderStatus: OrderStatus;
  paymentMethod: PaymentMethod;
  fulfillment: FulfillmentType;
  isPrime: boolean;
  customerSegment: CustomerSegment;
  state: string;
  city: string;
  cityTier: CityTier;
  region: RegionName;
  deliveryDays: number;
  slaMet: boolean;
  customerRating: number;
}

export interface DashboardFilters {
  dateFrom: string;
  dateTo: string;
  quarter: string; // 'ALL' | 'Q1' | 'Q2' | 'Q3' | 'Q4'
  region: string; // 'ALL' | RegionName
  state: string; // 'ALL' | state name
  category: string; // 'ALL' | category
  orderStatus: string; // 'ALL' | OrderStatus
  paymentMethod: string; // 'ALL' | PaymentMethod
  fulfillment: string; // 'ALL' | FulfillmentType
  customerSegment: string; // 'ALL' | CustomerSegment
  cityTier: string; // 'ALL' | CityTier
  searchQuery: string;
}

export interface KPISummary {
  totalOrders: number;
  totalUnits: number;
  grossSales: number;
  netSales: number;
  totalProfit: number;
  profitMarginPct: number;
  avgOrderValue: number;
  avgDiscountPct: number;
  deliveredOrders: number;
  deliverySuccessRate: number;
  cancellationRate: number;
  returnRate: number;
  primeSharePct: number;
  avgDeliveryDays: number;
  slaCompliancePct: number;
  avgRating: number;
}

export interface MonthlyTrendPoint {
  month: string;
  monthLabel: string;
  netSales: number;
  profit: number;
  orders: number;
  delivered: number;
  cancelledOrReturned: number;
  profitMarginPct: number;
  aov: number;
}

export interface CategoryMetric {
  category: string;
  orders: number;
  units: number;
  netSales: number;
  profit: number;
  profitMarginPct: number;
  avgDiscountPct: number;
  returnRatePct: number;
  aov: number;
  sharePct: number;
}

export interface ProductMetric {
  productId: string;
  productName: string;
  category: string;
  subCategory: string;
  brand: string;
  orders: number;
  units: number;
  netSales: number;
  profit: number;
  profitMarginPct: number;
  returnRatePct: number;
  avgRating: number;
}

export interface StatusMetric {
  status: OrderStatus;
  orders: number;
  netSales: number;
  sharePct: number;
  avgDeliveryDays: number;
}

export interface PaymentMetric {
  method: PaymentMethod;
  orders: number;
  netSales: number;
  profit: number;
  sharePct: number;
  salesSharePct: number;
  aov: number;
  cancelReturnRatePct: number;
}

export interface FulfillmentMetric {
  fulfillment: FulfillmentType;
  orders: number;
  netSales: number;
  profit: number;
  profitMarginPct: number;
  sharePct: number;
  avgDeliveryDays: number;
  slaCompliancePct: number;
  returnRatePct: number;
  avgRating: number;
  avgShippingCost: number;
}

export interface StateMetric {
  state: string;
  region: RegionName;
  orders: number;
  netSales: number;
  profit: number;
  profitMarginPct: number;
  aov: number;
  codSharePct: number;
  returnRatePct: number;
  topCategory: string;
  primeSharePct: number;
}

export interface CityMetric {
  city: string;
  state: string;
  cityTier: CityTier;
  region: RegionName;
  orders: number;
  netSales: number;
  profit: number;
  aov: number;
}

export interface RegionMetric {
  region: RegionName;
  orders: number;
  netSales: number;
  profit: number;
  profitMarginPct: number;
  sharePct: number;
  codSharePct: number;
}

export interface ManagementInsight {
  id: string;
  type: 'opportunity' | 'warning' | 'strength' | 'action';
  title: string;
  metric: string;
  description: string;
  recommendation: string;
}

export type DashboardTab =
  | 'overview'
  | 'products'
  | 'orders_fulfillment'
  | 'geography'
  | 'decision_lab'
  | 'explorer';
