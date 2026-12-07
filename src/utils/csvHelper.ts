import Papa from 'papaparse';
import type {
  AmazonOrder,
  CityTier,
  CustomerSegment,
  FulfillmentType,
  OrderStatus,
  PaymentMethod,
  RegionName,
} from '../types/dashboard';

const STATE_REGION_MAP: Record<string, RegionName> = {
  maharashtra: 'West',
  gujarat: 'West',
  goa: 'West',
  karnataka: 'South',
  'tamil nadu': 'South',
  telangana: 'South',
  kerala: 'South',
  'andhra pradesh': 'South',
  puducherry: 'South',
  delhi: 'North',
  'new delhi': 'North',
  haryana: 'North',
  'uttar pradesh': 'North',
  rajasthan: 'North',
  punjab: 'North',
  chandigarh: 'North',
  uttarakhand: 'North',
  'himachal pradesh': 'North',
  'jammu and kashmir': 'North',
  'west bengal': 'East',
  bihar: 'East',
  odisha: 'East',
  jharkhand: 'East',
  'madhya pradesh': 'Central',
  chhattisgarh: 'Central',
  assam: 'North-East',
  meghalaya: 'North-East',
  tripura: 'North-East',
  sikkim: 'North-East',
  manipur: 'North-East',
  nagaland: 'North-East',
  mizoram: 'North-East',
  'arunachal pradesh': 'North-East',
};

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const RECOGNIZED_COLUMNS = new Set([
  'orderid',
  'order_id',
  'id',
  'orderdate',
  'date',
  'createdat',
  'productname',
  'product',
  'title',
  'style',
  'sku',
  'asin',
  'category',
  'productcategory',
  'netsales',
  'netsalesinr',
  'sales',
  'amount',
  'revenue',
  'total',
  'unitprice',
  'unitpriceinr',
  'price',
  'profit',
  'profitinr',
  'netprofit',
  'orderstatus',
  'status',
  'courierstatus',
  'paymentmethod',
  'payment',
  'paymode',
  'fulfillment',
  'fulfilment',
  'fulfilledby',
  'state',
  'shipstate',
  'city',
  'shipcity',
]);

function toTitleCase(str: string): string {
  return str
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function normalizeStatus(raw: string): OrderStatus {
  const s = raw.toLowerCase();
  if (s.includes('cancel')) return 'Cancelled';
  if (s.includes('return') || s.includes('refund')) return 'Returned';
  if (s.includes('deliver')) return 'Delivered';
  if (s.includes('ship') || s.includes('transit')) return 'Shipped';
  return 'Pending';
}

function normalizePayment(raw: string): PaymentMethod {
  const s = raw.toLowerCase();
  if (s.includes('upi')) return 'UPI';
  if (s.includes('cod') || s.includes('cash')) return 'Cash on Delivery';
  if (s.includes('credit')) return 'Credit Card';
  if (s.includes('debit')) return 'Debit Card';
  if (s.includes('wallet') || s.includes('amazon pay')) return 'Amazon Pay Wallet';
  if (s.includes('emi')) return 'EMI';
  if (s.includes('net')) return 'Net Banking';
  return 'UPI';
}

function normalizeFulfillment(raw: string): FulfillmentType {
  const s = raw.toLowerCase();
  if (s.includes('fba') || s.includes('amazon') || s.includes('prime')) return 'FBA (Prime)';
  if (s.includes('easy')) return 'Easy Ship';
  if (s.includes('flex')) return 'Seller Flex';
  if (s.includes('self') || s.includes('merchant')) return 'Self-Ship';
  return 'Easy Ship';
}

function normalizeDate(raw: string): string {
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed.slice(0, 10);
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    const d = String(parsed.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return '2025-06-15';
}

function getField(row: Record<string, string>, keys: string[], fallback = ''): string {
  const normalizedKeys = Object.keys(row).reduce<Record<string, string>>((acc, k) => {
    acc[k.trim().toLowerCase().replace(/[\s_-]+/g, '')] = row[k];
    return acc;
  }, {});
  for (const k of keys) {
    const norm = k.toLowerCase().replace(/[\s_-]+/g, '');
    if (normalizedKeys[norm] !== undefined && String(normalizedKeys[norm]).trim() !== '') {
      return String(normalizedKeys[norm]).trim();
    }
  }
  return fallback;
}

export function exportOrdersToCSV(orders: AmazonOrder[], filename = 'amazon_india_orders.csv') {
  const rows = orders.map((o) => ({
    'Order ID': o.orderId,
    'Order Date': o.orderDate,
    Quarter: o.quarter,
    'Product ID': o.productId,
    'Product Name': o.productName,
    Category: o.category,
    'Sub-Category': o.subCategory,
    Brand: o.brand,
    Quantity: o.quantity,
    'Unit Price (INR)': o.unitPrice,
    'Discount (%)': o.discountPct,
    'Net Sales (INR)': o.netSales,
    'Profit (INR)': o.profit,
    'Profit Margin (%)': o.profitMarginPct,
    'Order Status': o.orderStatus,
    'Payment Method': o.paymentMethod,
    Fulfillment: o.fulfillment,
    'Customer Segment': o.customerSegment,
    State: o.state,
    City: o.city,
    'City Tier': o.cityTier,
    Region: o.region,
    'Delivery Days': o.deliveryDays,
    'SLA Met': o.slaMet ? 'Yes' : 'No',
    'Customer Rating': o.customerRating,
  }));

  const csv = Papa.unparse(rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseCSVResults(results: Papa.ParseResult<Record<string, string>>): {
  orders: AmazonOrder[];
  warnings: string[];
} {
  const warnings: string[] = [];
  const fields = (results.meta?.fields ?? []).map((f) =>
    f.trim().toLowerCase().replace(/[\s_-]+/g, '')
  );

  if (fields.length < 2) {
    throw new Error('Invalid CSV format: expected at least 2 header columns.');
  }

  const recognizedCount = fields.filter((f) => RECOGNIZED_COLUMNS.has(f)).length;
  if (recognizedCount === 0) {
    throw new Error(
      'Unrecognized CSV columns. Please include standard order fields such as Order ID, Order Date, Product Name, Category, Net Sales/Amount, Status, Payment Method, or State.'
    );
  }

  if (!results.data || results.data.length === 0) {
    throw new Error('The uploaded CSV file contains headers but no data rows.');
  }

  const validRows = results.data.filter((row) =>
    Object.values(row).some((v) => v !== undefined && String(v).trim() !== '')
  );

  if (validRows.length === 0) {
    throw new Error('The uploaded CSV file contains no non-empty data rows.');
  }

  const orders: AmazonOrder[] = validRows.map((row, idx) => {
    const orderId = getField(row, ['orderid', 'order_id', 'id'], `CSV-IN-${idx + 1}`);
    const orderDate = normalizeDate(getField(row, ['orderdate', 'date', 'createdat'], '2025-06-15'));
    const [yStr, mStr] = orderDate.split('-');
    const mIdx = Math.max(0, Math.min(11, parseInt(mStr || '1', 10) - 1));
    const month = `${yStr}-${mStr}`;
    const monthLabel = `${MONTH_NAMES[mIdx]} ${yStr.slice(-2)}`;
    const quarter = `Q${Math.floor(mIdx / 3) + 1}`;

    const productName = getField(row, ['productname', 'product', 'sku', 'title', 'style'], `Catalog Item ${idx + 1}`);
    const productId = getField(row, ['productid', 'sku', 'asin'], `SKU-${idx + 1}`);
    const category = toTitleCase(getField(row, ['category', 'productcategory'], 'General Merchandise'));
    const subCategory = toTitleCase(getField(row, ['subcategory', 'sub_category'], category));
    const brand = toTitleCase(getField(row, ['brand', 'seller'], 'Marketplace Partner'));

    const quantity = Math.max(1, parseInt(getField(row, ['quantity', 'qty', 'units'], '1'), 10) || 1);
    const netSalesStr = getField(row, ['netsales', 'netsalesinr', 'sales', 'amount', 'revenue', 'total'], '0').replace(/[₹,]/g, '');
    const netSalesRaw = parseFloat(netSalesStr);
    const netSales = Number.isFinite(netSalesRaw) ? Math.max(0, Math.round(netSalesRaw)) : 0;

    const unitPriceStr = getField(row, ['unitprice', 'unitpriceinr', 'price'], '').replace(/[₹,]/g, '');
    const unitPriceRaw = parseFloat(unitPriceStr);
    const unitPrice = Number.isFinite(unitPriceRaw) && unitPriceRaw > 0
      ? Math.round(unitPriceRaw)
      : Math.round(netSales / quantity);

    const discountPct = Math.max(
      0,
      Math.min(80, parseFloat(getField(row, ['discountpct', 'discount', 'discount%'], '0')) || 0)
    );
    const grossAmount = Math.round(unitPrice * quantity);
    const discountAmount = Math.max(0, grossAmount - netSales);

    const profitStr = getField(row, ['profit', 'profitinr', 'netprofit'], '').replace(/[₹,]/g, '');
    const profitRaw = parseFloat(profitStr);
    const profit = Number.isFinite(profitRaw) ? Math.round(profitRaw) : Math.round(netSales * 0.22);
    const shippingCost = Math.round(parseFloat(getField(row, ['shippingcost', 'shipping'], '80')) || 80);
    const cogs = Math.max(0, netSales - profit - shippingCost);
    const profitMarginPct = netSales > 0 ? Number(((profit / netSales) * 100).toFixed(1)) : 0;

    const orderStatus = normalizeStatus(getField(row, ['orderstatus', 'status', 'courierstatus'], 'Delivered'));
    const paymentMethod = normalizePayment(getField(row, ['paymentmethod', 'payment', 'paymode'], 'UPI'));
    const fulfillment = normalizeFulfillment(getField(row, ['fulfillment', 'fulfilment', 'fulfilledby'], 'FBA (Prime)'));

    const rawState = toTitleCase(getField(row, ['state', 'shipstate', 'regionstate'], 'Maharashtra'));
    const state = rawState === 'New Delhi' ? 'Delhi' : rawState;
    const city = toTitleCase(getField(row, ['city', 'shipcity'], 'Mumbai'));
    const region: RegionName =
      (getField(row, ['region', 'zone'], '') as RegionName) ||
      STATE_REGION_MAP[state.toLowerCase()] ||
      'West';
    const cityTier = (getField(row, ['citytier', 'tier'], '') as CityTier) || 'Tier 1 (Metro)';
    const isPrime =
      fulfillment === 'FBA (Prime)' ||
      getField(row, ['prime', 'isprime'], '').toLowerCase() === 'true';
    const b2b = getField(row, ['b2b', 'customersegment'], '').toLowerCase();
    const customerSegment: CustomerSegment =
      b2b.includes('true') || b2b.includes('b2b')
        ? 'Business (B2B)'
        : isPrime
        ? 'Prime Member'
        : 'Regular';

    const deliveryDays = Math.max(
      1,
      parseInt(getField(row, ['deliverydays', 'days'], fulfillment === 'FBA (Prime)' ? '2' : '4'), 10) || 3
    );
    const slaMet = deliveryDays <= 4;
    const customerRating = Math.min(
      5,
      Math.max(1, parseFloat(getField(row, ['customerrating', 'rating'], '4.2')) || 4.2)
    );

    return {
      orderId,
      orderDate,
      month,
      monthLabel,
      quarter,
      productId,
      productName,
      category,
      subCategory,
      brand,
      quantity,
      unitPrice,
      discountPct,
      grossAmount,
      discountAmount,
      netSales,
      cogs,
      shippingCost,
      profit,
      profitMarginPct,
      orderStatus,
      paymentMethod,
      fulfillment,
      isPrime,
      customerSegment,
      state,
      city,
      cityTier,
      region,
      deliveryDays,
      slaMet,
      customerRating,
    };
  });

  if (results.errors && results.errors.length > 0) {
    warnings.push(`Skipped or adjusted ${results.errors.length} malformed CSV lines.`);
  }

  return { orders, warnings };
}

export function parseCSVText(csvText: string): { orders: AmazonOrder[]; warnings: string[] } {
  if (!csvText.trim()) {
    throw new Error('The CSV content is empty.');
  }
  const results = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true,
  });
  return parseCSVResults(results);
}

export function parseUploadedCSV(file: File): Promise<{ orders: AmazonOrder[]; warnings: string[] }> {
  return new Promise((resolve, reject) => {
    if (file.size === 0) {
      reject(new Error('The selected file is empty (0 bytes).'));
      return;
    }
    if (!file.name.toLowerCase().endsWith('.csv') && file.type && !file.type.includes('csv') && !file.type.includes('text')) {
      reject(new Error('Unsupported file type. Please upload a valid .csv file.'));
      return;
    }

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        try {
          resolve(parseCSVResults(results));
        } catch (err) {
          reject(err instanceof Error ? err : new Error('Failed to parse CSV content.'));
        }
      },
      error: (err) => reject(err),
    });
  });
}
