import type {
  AmazonOrder,
  CityTier,
  CustomerSegment,
  FulfillmentType,
  OrderStatus,
  PaymentMethod,
  RegionName,
} from '../types/dashboard';

interface ProductTemplate {
  productId: string;
  productName: string;
  category: string;
  subCategory: string;
  brand: string;
  unitPrice: number;
  cogsRatio: number; // fraction of netSales
  weightFactor: number; // demand weight
  returnRisk: number; // base return probability
}

interface GeoTemplate {
  state: string;
  city: string;
  cityTier: CityTier;
  region: RegionName;
  demandWeight: number;
  codBias: number; // higher in Tier 2/3
  primeBias: number;
}

const PRODUCTS: ProductTemplate[] = [
  // Electronics
  { productId: 'SKU-EL-101', productName: 'OnePlus Nord CE 4 5G (8GB/128GB)', category: 'Electronics', subCategory: 'Smartphones', brand: 'OnePlus', unitPrice: 24999, cogsRatio: 0.79, weightFactor: 4.5, returnRisk: 0.04 },
  { productId: 'SKU-EL-102', productName: 'boAt Airdopes 141 ANC TWS Earbuds', category: 'Electronics', subCategory: 'Audio', brand: 'boAt', unitPrice: 1499, cogsRatio: 0.62, weightFactor: 9.0, returnRisk: 0.06 },
  { productId: 'SKU-EL-103', productName: 'Samsung Galaxy M35 5G (6GB/128GB)', category: 'Electronics', subCategory: 'Smartphones', brand: 'Samsung', unitPrice: 19999, cogsRatio: 0.78, weightFactor: 4.8, returnRisk: 0.04 },
  { productId: 'SKU-EL-104', productName: 'HP Pavilion 15 Ryzen 5 Laptop', category: 'Electronics', subCategory: 'Laptops', brand: 'HP', unitPrice: 54990, cogsRatio: 0.82, weightFactor: 1.9, returnRisk: 0.03 },
  { productId: 'SKU-EL-105', productName: 'Fire-Boltt Ninja Call Pro Plus Smartwatch', category: 'Electronics', subCategory: 'Wearables', brand: 'Fire-Boltt', unitPrice: 1799, cogsRatio: 0.60, weightFactor: 7.5, returnRisk: 0.07 },
  { productId: 'SKU-EL-106', productName: 'Sony WH-CH720N Noise Cancelling Headphones', category: 'Electronics', subCategory: 'Audio', brand: 'Sony', unitPrice: 9990, cogsRatio: 0.72, weightFactor: 2.8, returnRisk: 0.04 },
  { productId: 'SKU-EL-107', productName: 'Mi 20000mAh Power Bank 3i', category: 'Electronics', subCategory: 'Accessories', brand: 'Xiaomi', unitPrice: 2199, cogsRatio: 0.66, weightFactor: 6.2, returnRisk: 0.05 },

  // Appliances
  { productId: 'SKU-AP-201', productName: 'LG 1.5 Ton 5 Star AI Dual Inverter AC', category: 'Appliances', subCategory: 'Cooling', brand: 'LG', unitPrice: 44490, cogsRatio: 0.80, weightFactor: 1.8, returnRisk: 0.03 },
  { productId: 'SKU-AP-202', productName: 'Samsung 253L Frost-Free Refrigerator', category: 'Appliances', subCategory: 'Refrigerators', brand: 'Samsung', unitPrice: 26490, cogsRatio: 0.79, weightFactor: 2.0, returnRisk: 0.03 },
  { productId: 'SKU-AP-203', productName: 'Philips Air Fryer HD9200/90 (4.1L)', category: 'Appliances', subCategory: 'Kitchen Appliances', brand: 'Philips', unitPrice: 6999, cogsRatio: 0.69, weightFactor: 3.8, returnRisk: 0.05 },
  { productId: 'SKU-AP-204', productName: 'IFB 7 Kg 5 Star Front Load Washing Machine', category: 'Appliances', subCategory: 'Washing Machines', brand: 'IFB', unitPrice: 28990, cogsRatio: 0.78, weightFactor: 1.7, returnRisk: 0.03 },

  // Home & Kitchen
  { productId: 'SKU-HK-301', productName: 'Prestige Iris Plus 750W Mixer Grinder', category: 'Home & Kitchen', subCategory: 'Cookware & Prep', brand: 'Prestige', unitPrice: 3299, cogsRatio: 0.63, weightFactor: 5.5, returnRisk: 0.05 },
  { productId: 'SKU-HK-302', productName: 'Milton Thermosteel Flip Lid Flask 1000ml', category: 'Home & Kitchen', subCategory: 'Dining & Storage', brand: 'Milton', unitPrice: 999, cogsRatio: 0.56, weightFactor: 7.2, returnRisk: 0.04 },
  { productId: 'SKU-HK-303', productName: 'Wakefit Orthopedic Memory Foam Mattress (Queen)', category: 'Home & Kitchen', subCategory: 'Bedding', brand: 'Wakefit', unitPrice: 11499, cogsRatio: 0.68, weightFactor: 2.5, returnRisk: 0.06 },
  { productId: 'SKU-HK-304', productName: 'Eureka Forbes Quick Clean DX Vacuum Cleaner', category: 'Home & Kitchen', subCategory: 'Home Care', brand: 'Eureka Forbes', unitPrice: 3699, cogsRatio: 0.65, weightFactor: 3.4, returnRisk: 0.06 },
  { productId: 'SKU-HK-305', productName: 'Solimo 100% Cotton Bedsheet Set (King)', category: 'Home & Kitchen', subCategory: 'Bedding', brand: 'Amazon Brand - Solimo', unitPrice: 1199, cogsRatio: 0.54, weightFactor: 6.4, returnRisk: 0.07 },

  // Fashion & Apparel
  { productId: 'SKU-FA-401', productName: 'Allen Solly Men Regular Fit Cotton Polo', category: 'Fashion & Apparel', subCategory: 'Men Wear', brand: 'Allen Solly', unitPrice: 949, cogsRatio: 0.52, weightFactor: 6.8, returnRisk: 0.12 },
  { productId: 'SKU-FA-402', productName: 'Biba Women Anarkali Kurta Palazzo Set', category: 'Fashion & Apparel', subCategory: 'Ethnic Wear', brand: 'Biba', unitPrice: 2499, cogsRatio: 0.54, weightFactor: 5.2, returnRisk: 0.14 },
  { productId: 'SKU-FA-403', productName: 'Puma Men Velocity Running Shoes', category: 'Fashion & Apparel', subCategory: 'Footwear', brand: 'Puma', unitPrice: 3499, cogsRatio: 0.58, weightFactor: 4.9, returnRisk: 0.13 },
  { productId: 'SKU-FA-404', productName: 'Levi’s 511 Slim Fit Stretch Jeans', category: 'Fashion & Apparel', subCategory: 'Men Wear', brand: 'Levis', unitPrice: 2199, cogsRatio: 0.53, weightFactor: 5.0, returnRisk: 0.11 },
  { productId: 'SKU-FA-405', productName: 'Fastrack Analog Casual Watch for Women', category: 'Fashion & Apparel', subCategory: 'Watches', brand: 'Fastrack', unitPrice: 1895, cogsRatio: 0.55, weightFactor: 4.1, returnRisk: 0.06 },

  // Beauty & Personal Care
  { productId: 'SKU-BP-501', productName: 'Minimalist 10% Niacinamide Face Serum 30ml', category: 'Beauty & Personal Care', subCategory: 'Skincare', brand: 'Minimalist', unitPrice: 599, cogsRatio: 0.45, weightFactor: 7.4, returnRisk: 0.03 },
  { productId: 'SKU-BP-502', productName: 'Philips Beard Trimmer Series 3000', category: 'Beauty & Personal Care', subCategory: 'Grooming', brand: 'Philips', unitPrice: 1649, cogsRatio: 0.58, weightFactor: 5.1, returnRisk: 0.05 },
  { productId: 'SKU-BP-503', productName: 'Mamaearth Onion Hair Fall Control Kit', category: 'Beauty & Personal Care', subCategory: 'Haircare', brand: 'Mamaearth', unitPrice: 899, cogsRatio: 0.46, weightFactor: 6.0, returnRisk: 0.04 },
  { productId: 'SKU-BP-504', productName: 'Lakme 9 to 5 Matte Foundation & Compact Combo', category: 'Beauty & Personal Care', subCategory: 'Makeup', brand: 'Lakme', unitPrice: 749, cogsRatio: 0.47, weightFactor: 5.3, returnRisk: 0.05 },

  // Books & Stationery
  { productId: 'SKU-BK-601', productName: 'Atomic Habits by James Clear (Paperback)', category: 'Books & Stationery', subCategory: 'Self-Help', brand: 'Random House', unitPrice: 499, cogsRatio: 0.48, weightFactor: 6.5, returnRisk: 0.02 },
  { productId: 'SKU-BK-602', productName: 'The Psychology of Money (Indian Edition)', category: 'Books & Stationery', subCategory: 'Finance', brand: 'Jaico', unitPrice: 349, cogsRatio: 0.46, weightFactor: 7.0, returnRisk: 0.02 },
  { productId: 'SKU-BK-603', productName: 'Casio FX-991CW ClassWiz Scientific Calculator', category: 'Books & Stationery', subCategory: 'Office & Study', brand: 'Casio', unitPrice: 1495, cogsRatio: 0.62, weightFactor: 3.1, returnRisk: 0.03 },

  // Grocery & Gourmet
  { productId: 'SKU-GR-701', productName: 'Tata Sampann Unpolished Toor Dal 2kg', category: 'Grocery & Gourmet', subCategory: 'Staples', brand: 'Tata Sampann', unitPrice: 410, cogsRatio: 0.72, weightFactor: 6.8, returnRisk: 0.02 },
  { productId: 'SKU-GR-702', productName: 'Happilo Premium California Almonds 1kg', category: 'Grocery & Gourmet', subCategory: 'Dry Fruits', brand: 'Happilo', unitPrice: 899, cogsRatio: 0.64, weightFactor: 5.5, returnRisk: 0.03 },
  { productId: 'SKU-GR-703', productName: 'Nescafe Gold Rich & Smooth Coffee 200g', category: 'Grocery & Gourmet', subCategory: 'Beverages', brand: 'Nescafe', unitPrice: 925, cogsRatio: 0.63, weightFactor: 4.8, returnRisk: 0.02 },

  // Sports & Fitness
  { productId: 'SKU-SF-801', productName: 'Boldfit EVA Yoga Mat 6mm with Cover', category: 'Sports & Fitness', subCategory: 'Fitness Gear', brand: 'Boldfit', unitPrice: 699, cogsRatio: 0.52, weightFactor: 5.0, returnRisk: 0.05 },
  { productId: 'SKU-SF-802', productName: 'Cosco Cricket Kit & Willow Bat Combo', category: 'Sports & Fitness', subCategory: 'Outdoor Sports', brand: 'Cosco', unitPrice: 2599, cogsRatio: 0.60, weightFactor: 3.0, returnRisk: 0.06 },
  { productId: 'SKU-SF-803', productName: 'Optimum Nutrition Gold Standard Whey 2 lbs', category: 'Sports & Fitness', subCategory: 'Nutrition', brand: 'Optimum Nutrition', unitPrice: 3199, cogsRatio: 0.68, weightFactor: 4.0, returnRisk: 0.04 },
];

const GEOS: GeoTemplate[] = [
  // West
  { state: 'Maharashtra', city: 'Mumbai', cityTier: 'Tier 1 (Metro)', region: 'West', demandWeight: 12.0, codBias: 0.14, primeBias: 0.64 },
  { state: 'Maharashtra', city: 'Pune', cityTier: 'Tier 1 (Metro)', region: 'West', demandWeight: 6.5, codBias: 0.16, primeBias: 0.60 },
  { state: 'Maharashtra', city: 'Nagpur', cityTier: 'Tier 2', region: 'West', demandWeight: 2.3, codBias: 0.28, primeBias: 0.44 },
  { state: 'Gujarat', city: 'Ahmedabad', cityTier: 'Tier 1 (Metro)', region: 'West', demandWeight: 5.2, codBias: 0.22, primeBias: 0.54 },
  { state: 'Gujarat', city: 'Surat', cityTier: 'Tier 2', region: 'West', demandWeight: 3.2, codBias: 0.27, primeBias: 0.46 },
  { state: 'Goa', city: 'Panaji', cityTier: 'Tier 2', region: 'West', demandWeight: 1.0, codBias: 0.19, primeBias: 0.52 },

  // South
  { state: 'Karnataka', city: 'Bengaluru', cityTier: 'Tier 1 (Metro)', region: 'South', demandWeight: 11.5, codBias: 0.12, primeBias: 0.68 },
  { state: 'Karnataka', city: 'Mysuru', cityTier: 'Tier 2', region: 'South', demandWeight: 2.1, codBias: 0.24, primeBias: 0.48 },
  { state: 'Tamil Nadu', city: 'Chennai', cityTier: 'Tier 1 (Metro)', region: 'South', demandWeight: 7.4, codBias: 0.16, primeBias: 0.60 },
  { state: 'Tamil Nadu', city: 'Coimbatore', cityTier: 'Tier 2', region: 'South', demandWeight: 2.8, codBias: 0.23, primeBias: 0.48 },
  { state: 'Telangana', city: 'Hyderabad', cityTier: 'Tier 1 (Metro)', region: 'South', demandWeight: 8.0, codBias: 0.15, primeBias: 0.62 },
  { state: 'Kerala', city: 'Kochi', cityTier: 'Tier 2', region: 'South', demandWeight: 3.4, codBias: 0.18, primeBias: 0.55 },
  { state: 'Andhra Pradesh', city: 'Visakhapatnam', cityTier: 'Tier 2', region: 'South', demandWeight: 2.8, codBias: 0.26, primeBias: 0.45 },
  { state: 'Puducherry', city: 'Puducherry', cityTier: 'Tier 3', region: 'South', demandWeight: 0.6, codBias: 0.25, primeBias: 0.42 },

  // North
  { state: 'Delhi', city: 'New Delhi', cityTier: 'Tier 1 (Metro)', region: 'North', demandWeight: 9.8, codBias: 0.17, primeBias: 0.63 },
  { state: 'Haryana', city: 'Gurugram', cityTier: 'Tier 1 (Metro)', region: 'North', demandWeight: 4.5, codBias: 0.15, primeBias: 0.64 },
  { state: 'Uttar Pradesh', city: 'Noida', cityTier: 'Tier 1 (Metro)', region: 'North', demandWeight: 4.2, codBias: 0.19, primeBias: 0.58 },
  { state: 'Uttar Pradesh', city: 'Lucknow', cityTier: 'Tier 2', region: 'North', demandWeight: 3.8, codBias: 0.34, primeBias: 0.41 },
  { state: 'Uttar Pradesh', city: 'Varanasi', cityTier: 'Tier 3', region: 'North', demandWeight: 1.9, codBias: 0.40, primeBias: 0.34 },
  { state: 'Rajasthan', city: 'Jaipur', cityTier: 'Tier 2', region: 'North', demandWeight: 3.9, codBias: 0.32, primeBias: 0.43 },
  { state: 'Punjab', city: 'Ludhiana', cityTier: 'Tier 2', region: 'North', demandWeight: 2.7, codBias: 0.28, primeBias: 0.47 },
  { state: 'Chandigarh', city: 'Chandigarh', cityTier: 'Tier 2', region: 'North', demandWeight: 1.8, codBias: 0.20, primeBias: 0.56 },
  { state: 'Uttarakhand', city: 'Dehradun', cityTier: 'Tier 3', region: 'North', demandWeight: 1.4, codBias: 0.31, primeBias: 0.40 },
  { state: 'Himachal Pradesh', city: 'Shimla', cityTier: 'Tier 3', region: 'North', demandWeight: 0.9, codBias: 0.33, primeBias: 0.38 },
  { state: 'Jammu and Kashmir', city: 'Srinagar', cityTier: 'Tier 3', region: 'North', demandWeight: 1.0, codBias: 0.38, primeBias: 0.35 },

  // East
  { state: 'West Bengal', city: 'Kolkata', cityTier: 'Tier 1 (Metro)', region: 'East', demandWeight: 6.2, codBias: 0.24, primeBias: 0.52 },
  { state: 'Bihar', city: 'Patna', cityTier: 'Tier 2', region: 'East', demandWeight: 2.7, codBias: 0.42, primeBias: 0.33 },
  { state: 'Odisha', city: 'Bhubaneswar', cityTier: 'Tier 2', region: 'East', demandWeight: 2.2, codBias: 0.34, primeBias: 0.40 },
  { state: 'Jharkhand', city: 'Ranchi', cityTier: 'Tier 3', region: 'East', demandWeight: 1.6, codBias: 0.39, primeBias: 0.36 },

  // Central
  { state: 'Madhya Pradesh', city: 'Indore', cityTier: 'Tier 2', region: 'Central', demandWeight: 3.1, codBias: 0.31, primeBias: 0.44 },
  { state: 'Madhya Pradesh', city: 'Bhopal', cityTier: 'Tier 2', region: 'Central', demandWeight: 1.9, codBias: 0.33, primeBias: 0.41 },
  { state: 'Chhattisgarh', city: 'Raipur', cityTier: 'Tier 3', region: 'Central', demandWeight: 1.5, codBias: 0.36, primeBias: 0.37 },

  // North-East
  { state: 'Assam', city: 'Guwahati', cityTier: 'Tier 2', region: 'North-East', demandWeight: 1.8, codBias: 0.37, primeBias: 0.38 },
  { state: 'Meghalaya', city: 'Shillong', cityTier: 'Tier 3', region: 'North-East', demandWeight: 0.5, codBias: 0.40, primeBias: 0.32 },
  { state: 'Tripura', city: 'Agartala', cityTier: 'Tier 3', region: 'North-East', demandWeight: 0.4, codBias: 0.41, primeBias: 0.31 },
  { state: 'Sikkim', city: 'Gangtok', cityTier: 'Tier 3', region: 'North-East', demandWeight: 0.35, codBias: 0.35, primeBias: 0.36 },
  { state: 'Manipur', city: 'Imphal', cityTier: 'Tier 3', region: 'North-East', demandWeight: 0.35, codBias: 0.42, primeBias: 0.30 },
];

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Seasonal volume multipliers across 2025 (Jan Republic Day, Jul Prime Day, Oct Great Indian Festival, Nov Diwali)
const MONTH_WEIGHTS = [1.08, 0.85, 0.92, 0.95, 1.0, 0.98, 1.32, 1.04, 1.12, 1.68, 1.48, 1.18];

function createSeededRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickWeighted<T>(items: T[], weights: number[], rng: () => number): T {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

export function generateAmazonIndiaDataset(count = 3000): AmazonOrder[] {
  const rng = createSeededRng(20250815);
  const productWeights = PRODUCTS.map((p) => p.weightFactor);
  const geoWeights = GEOS.map((g) => g.demandWeight);
  const months = Array.from({ length: 12 }, (_, i) => i);

  const orders: AmazonOrder[] = [];

  for (let i = 0; i < count; i++) {
    const monthIdx = pickWeighted(months, MONTH_WEIGHTS, rng);
    const daysInMonth = new Date(2025, monthIdx + 1, 0).getDate();
    const day = Math.floor(rng() * daysInMonth) + 1;
    const orderDate = `2025-${String(monthIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const month = `2025-${String(monthIdx + 1).padStart(2, '0')}`;
    const monthLabel = `${MONTH_NAMES[monthIdx]} 25`;
    const quarter = `Q${Math.floor(monthIdx / 3) + 1}`;

    const prod = pickWeighted(PRODUCTS, productWeights, rng);
    const geo = pickWeighted(GEOS, geoWeights, rng);

    // Quantity skewed toward 1, higher for Grocery / Books / Beauty
    const qtyRoll = rng();
    let quantity = 1;
    if (prod.category === 'Grocery & Gourmet' || prod.category === 'Books & Stationery') {
      quantity = qtyRoll < 0.55 ? 1 : qtyRoll < 0.85 ? 2 : 3;
    } else if (prod.unitPrice < 2000) {
      quantity = qtyRoll < 0.72 ? 1 : qtyRoll < 0.92 ? 2 : 3;
    } else {
      quantity = qtyRoll < 0.92 ? 1 : 2;
    }

    // Seasonal discount boost during Jul (Prime Day), Oct & Nov (Great Indian Festival)
    const isFestivalMonth = monthIdx === 6 || monthIdx === 9 || monthIdx === 10;
    const baseDiscount =
      prod.category === 'Fashion & Apparel'
        ? 18
        : prod.category === 'Electronics'
        ? 10
        : prod.category === 'Appliances'
        ? 12
        : 9;
    const discountPct = Math.min(
      45,
      Math.max(
        0,
        Math.round(baseDiscount + (isFestivalMonth ? 7 : 0) + (rng() * 12 - 5))
      )
    );

    const grossAmount = prod.unitPrice * quantity;
    const discountAmount = Math.round((grossAmount * discountPct) / 100);
    const netSales = grossAmount - discountAmount;

    // Customer segment & Prime
    const primeRoll = rng();
    const isPrime = primeRoll < geo.primeBias + (monthIdx === 6 ? 0.1 : 0);
    let customerSegment: CustomerSegment = isPrime ? 'Prime Member' : 'Regular';
    if (rng() < 0.075 && (prod.category === 'Electronics' || prod.category === 'Books & Stationery' || prod.category === 'Home & Kitchen')) {
      customerSegment = 'Business (B2B)';
    }

    // Fulfillment choice influenced by Prime & product category
    const fulfillRoll = rng();
    let fulfillment: FulfillmentType;
    if (isPrime && fulfillRoll < 0.78) {
      fulfillment = 'FBA (Prime)';
    } else if (fulfillRoll < 0.42) {
      fulfillment = 'FBA (Prime)';
    } else if (fulfillRoll < 0.74) {
      fulfillment = 'Easy Ship';
    } else if (fulfillRoll < 0.91) {
      fulfillment = 'Seller Flex';
    } else {
      fulfillment = 'Self-Ship';
    }

    // Payment method influenced by price, tier, and COD bias
    const payRoll = rng();
    let paymentMethod: PaymentMethod;
    if (prod.unitPrice >= 15000 && payRoll < 0.24) {
      paymentMethod = rng() < 0.55 ? 'EMI' : 'Credit Card';
    } else if (payRoll < geo.codBias) {
      paymentMethod = 'Cash on Delivery';
    } else if (payRoll < geo.codBias + 0.42) {
      paymentMethod = 'UPI';
    } else if (payRoll < geo.codBias + 0.58) {
      paymentMethod = 'Credit Card';
    } else if (payRoll < geo.codBias + 0.70) {
      paymentMethod = 'Debit Card';
    } else if (payRoll < geo.codBias + 0.80) {
      paymentMethod = 'Amazon Pay Wallet';
    } else {
      paymentMethod = 'Net Banking';
    }

    // Order Status influenced by COD, Self-Ship, and Category returnRisk
    const codPenalty = paymentMethod === 'Cash on Delivery' ? 0.10 : 0;
    const selfShipPenalty = fulfillment === 'Self-Ship' ? 0.07 : fulfillment === 'FBA (Prime)' ? -0.02 : 0.01;
    const cancelProb = Math.max(0.02, 0.04 + codPenalty * 0.7 + selfShipPenalty * 0.5);
    const returnProb = Math.max(0.02, prod.returnRisk + codPenalty * 0.45 + selfShipPenalty * 0.4);

    const statusRoll = rng();
    let orderStatus: OrderStatus;
    if (monthIdx === 11 && day > 24 && statusRoll < 0.35) {
      orderStatus = statusRoll < 0.20 ? 'Shipped' : 'Pending';
    } else if (statusRoll < cancelProb) {
      orderStatus = 'Cancelled';
    } else if (statusRoll < cancelProb + returnProb) {
      orderStatus = 'Returned';
    } else if (statusRoll < cancelProb + returnProb + 0.04) {
      orderStatus = 'Shipped';
    } else if (statusRoll < cancelProb + returnProb + 0.055) {
      orderStatus = 'Pending';
    } else {
      orderStatus = 'Delivered';
    }

    // Delivery days & SLA
    const tierDelay = geo.cityTier === 'Tier 1 (Metro)' ? 0 : geo.cityTier === 'Tier 2' ? 1 : 2;
    const baseDays =
      fulfillment === 'FBA (Prime)'
        ? 1.5
        : fulfillment === 'Seller Flex'
        ? 2.6
        : fulfillment === 'Easy Ship'
        ? 3.3
        : 4.8;
    const deliveryDays = Math.max(
      1,
      Math.round(baseDays + tierDelay * 0.7 + (rng() * 2.2 - 0.6))
    );
    const slaTarget = fulfillment === 'FBA (Prime)' ? 3 : fulfillment === 'Seller Flex' ? 4 : 5;
    const slaMet = deliveryDays <= slaTarget;

    // Costs & Profit (Cancelled orders realize 0 sales/profit or reverse logistics fee; let's model realistic net financial impact)
    const fulfillmentCostBase =
      fulfillment === 'FBA (Prime)'
        ? 78
        : fulfillment === 'Seller Flex'
        ? 68
        : fulfillment === 'Easy Ship'
        ? 85
        : 105;
    const shippingCost = Math.round(
      fulfillmentCostBase +
        (prod.unitPrice > 20000 ? 180 : prod.unitPrice > 5000 ? 60 : 0) +
        tierDelay * 18
    );

    let effectiveSales = netSales;
    let cogs = Math.round(netSales * prod.cogsRatio * (0.97 + rng() * 0.06));
    let profit: number;

    if (orderStatus === 'Cancelled') {
      effectiveSales = 0;
      cogs = 0;
      profit = -Math.round(shippingCost * 0.35); // minor cancellation handling cost
    } else if (orderStatus === 'Returned') {
      effectiveSales = Math.round(netSales * 0.15); // restocking / partial recovery
      cogs = Math.round(netSales * 0.12);
      profit = -Math.round(shippingCost * 1.65 + netSales * 0.04); // reverse logistics loss
    } else {
      profit = effectiveSales - cogs - shippingCost;
    }

    const profitMarginPct =
      effectiveSales > 0 ? Number(((profit / effectiveSales) * 100).toFixed(1)) : 0;

    // Customer Rating
    const ratingBase =
      orderStatus === 'Returned'
        ? 2.3
        : orderStatus === 'Cancelled'
        ? 2.8
        : fulfillment === 'FBA (Prime)'
        ? 4.45
        : fulfillment === 'Self-Ship'
        ? 3.75
        : 4.15;
    const customerRating = Number(
      Math.min(5, Math.max(1, ratingBase + (slaMet ? 0.15 : -0.35) + (rng() * 1.1 - 0.55))).toFixed(1)
    );

    orders.push({
      orderId: `AMZ-IN-${20250001 + i}`,
      orderDate,
      month,
      monthLabel,
      quarter,
      productId: prod.productId,
      productName: prod.productName,
      category: prod.category,
      subCategory: prod.subCategory,
      brand: prod.brand,
      quantity,
      unitPrice: prod.unitPrice,
      discountPct,
      grossAmount: orderStatus === 'Cancelled' ? 0 : grossAmount,
      discountAmount: orderStatus === 'Cancelled' ? 0 : discountAmount,
      netSales: effectiveSales,
      cogs,
      shippingCost,
      profit,
      profitMarginPct,
      orderStatus,
      paymentMethod,
      fulfillment,
      isPrime,
      customerSegment,
      state: geo.state,
      city: geo.city,
      cityTier: geo.cityTier,
      region: geo.region,
      deliveryDays,
      slaMet,
      customerRating,
    });
  }

  return orders.sort((a, b) => b.orderDate.localeCompare(a.orderDate));
}
