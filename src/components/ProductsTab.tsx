import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ScatterChart,
  Scatter,
  ZAxis,
} from 'recharts';
import { ArrowUpDown, Star } from 'lucide-react';
import type {
  CategoryMetric,
  DashboardFilters,
  ProductMetric,
} from '../types/dashboard';
import {
  formatAxisINR,
  formatINRCompact,
  formatINRExact,
  formatNumberIN,
  formatPct,
} from '../utils/formatters';

interface ProductsTabProps {
  filters: DashboardFilters;
  onUpdateFilter: (patch: Partial<DashboardFilters>) => void;
  categories: CategoryMetric[];
  products: ProductMetric[];
}

type SortKey = 'netSales' | 'profit' | 'profitMarginPct' | 'units' | 'returnRatePct' | 'avgRating';

export const ProductsTab: React.FC<ProductsTabProps> = ({
  filters,
  onUpdateFilter,
  categories,
  products,
}) => {
  const [sortKey, setSortKey] = useState<SortKey>('netSales');
  const [sortAsc, setSortAsc] = useState(false);

  const sortedProducts = useMemo(() => {
    return [...products].sort((a, b) => {
      const diff = a[sortKey] - b[sortKey];
      return sortAsc ? diff : -diff;
    });
  }, [products, sortKey, sortAsc]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Category Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-7">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Category Revenue vs Profit Margin (%)
            </h3>
            <p className="text-xs text-slate-500">
              Compare high-volume categories (Electronics/Appliances) against high-margin categories (Beauty/Books/Fashion)
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={categories} margin={{ top: 10, right: 16, left: 0, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="category"
                  tick={{ fontSize: 10, fill: '#475569' }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={48}
                />
                <YAxis
                  yAxisId="left"
                  tickFormatter={formatAxisINR}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fontSize: 11, fill: '#10b981' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  formatter={(value, name) => {
                    const num = Number(value ?? 0);
                    if (name === 'netSales') return [formatINRExact(num), 'Net Sales'];
                    if (name === 'profitMarginPct') return [`${num}%`, 'Profit Margin %'];
                    return [String(value), String(name)];
                  }}
                />
                <Bar
                  yAxisId="left"
                  dataKey="netSales"
                  name="netSales"
                  fill="#0ea5e9"
                  radius={[4, 4, 0, 0]}
                  barSize={26}
                  className="cursor-pointer"
                  onClick={(d) => {
                    const cat = (d?.payload as CategoryMetric | undefined)?.category;
                    if (cat) {
                      onUpdateFilter({
                        category: filters.category === cat ? 'ALL' : cat,
                      });
                    }
                  }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="profitMarginPct"
                  name="profitMarginPct"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#10b981' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Return Rate vs Margin Scatter */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-5">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Category Quadrant: Return Rate % vs Margin %
            </h3>
            <p className="text-xs text-slate-500">
              Bubble size reflects Net Sales volume; top-left is ideal (high margin, low returns)
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 16, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  type="number"
                  dataKey="returnRatePct"
                  name="Return Rate"
                  unit="%"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  label={{ value: 'Return Rate (%)', position: 'insideBottom', offset: -4, fontSize: 11, fill: '#64748b' }}
                />
                <YAxis
                  type="number"
                  dataKey="profitMarginPct"
                  name="Profit Margin"
                  unit="%"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                />
                <ZAxis type="number" dataKey="netSales" range={[90, 550]} name="Net Sales" />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const item = payload[0].payload as CategoryMetric;
                    return (
                      <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs shadow-lg">
                        <div className="font-bold text-slate-900">{item.category}</div>
                        <div className="mt-1 space-y-0.5 text-slate-600 font-mono-num">
                          <div>Sales: {formatINRCompact(item.netSales)}</div>
                          <div>Profit Margin: {formatPct(item.profitMarginPct)}</div>
                          <div>Return Rate: {formatPct(item.returnRatePct)}</div>
                          <div>Avg Discount: {formatPct(item.avgDiscountPct)}</div>
                        </div>
                      </div>
                    );
                  }}
                />
                <Scatter data={categories} fill="#f59e0b" fillOpacity={0.82} stroke="#b45309" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Category Scorecard Table */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <h3 className="mb-2.5 text-sm font-bold text-slate-900">
          Category Profitability Scorecard
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2.5">Category</th>
                <th className="px-3 py-2.5 text-right">Orders</th>
                <th className="px-3 py-2.5 text-right">Units</th>
                <th className="px-3 py-2.5 text-right">Net Sales</th>
                <th className="px-3 py-2.5 text-right">Share %</th>
                <th className="px-3 py-2.5 text-right">Net Profit</th>
                <th className="px-3 py-2.5 text-right">Margin %</th>
                <th className="px-3 py-2.5 text-right">AOV</th>
                <th className="px-3 py-2.5 text-right">Avg Disc %</th>
                <th className="px-3 py-2.5 text-right">Return %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map((c) => {
                const active = filters.category === c.category;
                return (
                  <tr
                    key={c.category}
                    onClick={() =>
                      onUpdateFilter({ category: active ? 'ALL' : c.category })
                    }
                    className={`cursor-pointer transition ${
                      active ? 'bg-amber-50/80' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-3 py-2.5 font-semibold text-slate-900">
                      {c.category}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-num">{formatNumberIN(c.orders)}</td>
                    <td className="px-3 py-2.5 text-right font-mono-num">{formatNumberIN(c.units)}</td>
                    <td className="px-3 py-2.5 text-right font-mono-num font-semibold text-slate-900">
                      {formatINRCompact(c.netSales)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-num">{formatPct(c.sharePct)}</td>
                    <td className="px-3 py-2.5 text-right font-mono-num text-emerald-700 font-semibold">
                      {formatINRCompact(c.profit)}
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-num">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          c.profitMarginPct >= 25
                            ? 'bg-emerald-50 text-emerald-700'
                            : c.profitMarginPct >= 15
                            ? 'bg-sky-50 text-sky-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {formatPct(c.profitMarginPct)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-num">{formatINRExact(c.aov)}</td>
                    <td className="px-3 py-2.5 text-right font-mono-num">{formatPct(c.avgDiscountPct)}</td>
                    <td className="px-3 py-2.5 text-right font-mono-num">
                      <span className={c.returnRatePct >= 10 ? 'font-semibold text-rose-600' : 'text-slate-600'}>
                        {formatPct(c.returnRatePct)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Products Leaderboard */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="mb-2.5 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Product SKU Performance Leaderboard ({sortedProducts.length} SKUs)
            </h3>
            <p className="text-xs text-slate-500">
              Click column headers to sort by sales, profit, margin, units, returns, or rating
            </p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2.5">Product & SKU</th>
                <th className="px-3 py-2.5">Category / Brand</th>
                <th className="px-3 py-2.5 text-right">
                  <button type="button" onClick={() => handleSort('units')} className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900">
                    Units <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-2.5 text-right">
                  <button type="button" onClick={() => handleSort('netSales')} className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900">
                    Net Sales <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-2.5 text-right">
                  <button type="button" onClick={() => handleSort('profit')} className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900">
                    Profit <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-2.5 text-right">
                  <button type="button" onClick={() => handleSort('profitMarginPct')} className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900">
                    Margin % <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-2.5 text-right">
                  <button type="button" onClick={() => handleSort('returnRatePct')} className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900">
                    Return % <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="px-3 py-2.5 text-right">
                  <button type="button" onClick={() => handleSort('avgRating')} className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900">
                    Rating <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedProducts.slice(0, 20).map((p, idx) => (
                <tr key={p.productId} className="hover:bg-slate-50">
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-slate-100 font-mono-num text-[10px] font-bold text-slate-600">
                        {idx + 1}
                      </span>
                      <div>
                        <div className="font-semibold text-slate-900">{p.productName}</div>
                        <div className="font-mono-num text-[11px] text-slate-400">{p.productId}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    <div>{p.category}</div>
                    <div className="text-[11px] text-slate-400">{p.brand} · {p.subCategory}</div>
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num">{formatNumberIN(p.units)}</td>
                  <td className="px-3 py-2.5 text-right font-mono-num font-semibold text-slate-900">
                    {formatINRExact(p.netSales)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num font-semibold text-emerald-700">
                    {formatINRExact(p.profit)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num">{formatPct(p.profitMarginPct)}</td>
                  <td className="px-3 py-2.5 text-right font-mono-num">
                    <span className={p.returnRatePct >= 10 ? 'font-semibold text-rose-600' : 'text-slate-600'}>
                      {formatPct(p.returnRatePct)}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num">
                    <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {p.avgRating.toFixed(1)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
