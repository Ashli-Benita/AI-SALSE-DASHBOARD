import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import type {
  CategoryMetric,
  DashboardFilters,
  FulfillmentMetric,
  ManagementInsight,
  MonthlyTrendPoint,
  PaymentMetric,
  RegionMetric,
  StatusMetric,
} from '../types/dashboard';
import {
  formatAxisINR,
  formatINRCompact,
  formatINRExact,
  formatNumberIN,
  formatPct,
} from '../utils/formatters';
import { InsightsPanel } from './InsightsPanel';

interface OverviewTabProps {
  filters: DashboardFilters;
  onUpdateFilter: (patch: Partial<DashboardFilters>) => void;
  monthlyTrend: MonthlyTrendPoint[];
  categories: CategoryMetric[];
  statuses: StatusMetric[];
  payments: PaymentMetric[];
  fulfillments: FulfillmentMetric[];
  regions: RegionMetric[];
  insights: ManagementInsight[];
}

const STATUS_COLORS: Record<string, string> = {
  Delivered: '#10b981',
  Shipped: '#0ea5e9',
  Pending: '#f59e0b',
  Returned: '#f97316',
  Cancelled: '#ef4444',
};

const PAYMENT_COLORS = [
  '#f59e0b',
  '#0ea5e9',
  '#6366f1',
  '#ef4444',
  '#10b981',
  '#8b5cf6',
  '#14b8a6',
];

export const OverviewTab: React.FC<OverviewTabProps> = ({
  filters,
  onUpdateFilter,
  monthlyTrend,
  categories,
  statuses,
  payments,
  fulfillments,
  regions,
  insights,
}) => {
  const [trendMode, setTrendMode] = useState<'financials' | 'orders'>('financials');

  return (
    <div className="space-y-4">
      {/* Row 1: Monthly Sales & Profit Trend + Order Status Donut */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Monthly Sales, Profit & Margin Trajectory
              </h3>
              <p className="text-xs text-slate-500">
                Seasonal performance across 2025 (Prime Day in Jul · Great Indian Festival in Oct–Nov)
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setTrendMode('financials')}
                className={`rounded-md px-2.5 py-1 font-medium cursor-pointer transition ${
                  trendMode === 'financials'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sales & Profit (₹)
              </button>
              <button
                type="button"
                onClick={() => setTrendMode('orders')}
                className={`rounded-md px-2.5 py-1 font-medium cursor-pointer transition ${
                  trendMode === 'orders'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Orders & Margin %
              </button>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {trendMode === 'financials' ? (
                <ComposedChart data={monthlyTrend} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="monthLabel" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tickFormatter={formatAxisINR}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    width={64}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                      boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)',
                    }}
                    formatter={(value, name) => {
                      const num = Number(value ?? 0);
                      if (name === 'netSales') return [formatINRExact(num), 'Net Sales'];
                      if (name === 'profit') return [formatINRExact(num), 'Net Profit'];
                      return [String(value), String(name)];
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="netSales"
                    name="netSales"
                    stroke="#f59e0b"
                    strokeWidth={2.5}
                    fill="url(#salesGrad)"
                  />
                  <Bar
                    dataKey="profit"
                    name="profit"
                    fill="#10b981"
                    radius={[4, 4, 0, 0]}
                    barSize={18}
                  />
                </ComposedChart>
              ) : (
                <ComposedChart data={monthlyTrend} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="monthLabel" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis
                    yAxisId="left"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    width={45}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    width={42}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                    formatter={(value, name) => {
                      const num = Number(value ?? 0);
                      if (name === 'orders') return [formatNumberIN(num), 'Total Orders'];
                      if (name === 'cancelledOrReturned') return [formatNumberIN(num), 'Cancelled/Returned'];
                      if (name === 'profitMarginPct') return [`${num}%`, 'Profit Margin %'];
                      return [String(value), String(name)];
                    }}
                  />
                  <Bar yAxisId="left" dataKey="orders" name="orders" fill="#0ea5e9" radius={[4, 4, 0, 0]} barSize={18} />
                  <Bar yAxisId="left" dataKey="cancelledOrReturned" name="cancelledOrReturned" fill="#f43f5e" radius={[4, 4, 0, 0]} barSize={12} />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="profitMarginPct"
                    name="profitMarginPct"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    dot={{ r: 3.5 }}
                  />
                </ComposedChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Customer Order Status Breakdown */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-4">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Customer Order Status</h3>
              <p className="text-xs text-slate-500">Click a status to filter dashboard</p>
            </div>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statuses}
                  dataKey="orders"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  innerRadius={44}
                  outerRadius={68}
                  paddingAngle={2}
                  onClick={(entry) => {
                    const st = (entry?.payload as StatusMetric | undefined)?.status;
                    if (st) {
                      onUpdateFilter({
                        orderStatus: filters.orderStatus === st ? 'ALL' : st,
                      });
                    }
                  }}
                  className="cursor-pointer outline-none"
                >
                  {statuses.map((s) => (
                    <Cell
                      key={s.status}
                      fill={STATUS_COLORS[s.status] ?? '#64748b'}
                      stroke={filters.orderStatus === s.status ? '#0f172a' : '#fff'}
                      strokeWidth={filters.orderStatus === s.status ? 2.5 : 1}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, _name, props) => [
                    `${formatNumberIN(Number(value ?? 0))} (${props?.payload?.sharePct ?? 0}%)`,
                    props?.payload?.status ?? '',
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-1 space-y-1.5">
            {statuses.map((s) => {
              const active = filters.orderStatus === s.status;
              return (
                <button
                  key={s.status}
                  type="button"
                  onClick={() =>
                    onUpdateFilter({ orderStatus: active ? 'ALL' : s.status })
                  }
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: STATUS_COLORS[s.status] ?? '#64748b' }}
                    />
                    <span className="font-medium">{s.status}</span>
                  </div>
                  <div className="flex items-center gap-3 font-mono-num">
                    <span>{formatNumberIN(s.orders)}</span>
                    <span className={active ? 'text-amber-300' : 'text-slate-500'}>
                      {formatPct(s.sharePct)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 2: Category Sales & Profit + Payment Methods + Regional Share */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Category Performance */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-5">
          <div className="mb-2">
            <h3 className="text-sm font-bold text-slate-900">
              Sales & Profit by Category
            </h3>
            <p className="text-xs text-slate-500">
              Click any bar to cross-filter by category
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categories}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 6, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis
                  type="number"
                  tickFormatter={formatAxisINR}
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="category"
                  width={125}
                  tick={{ fontSize: 11, fill: '#334155', fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  formatter={(value, name) => [
                    formatINRExact(Number(value ?? 0)),
                    name === 'netSales' ? 'Net Sales' : 'Net Profit',
                  ]}
                />
                <Bar
                  dataKey="netSales"
                  name="netSales"
                  fill="#0ea5e9"
                  radius={[0, 4, 4, 0]}
                  barSize={11}
                  className="cursor-pointer"
                  onClick={(data) => {
                    const cat = (data?.payload as CategoryMetric | undefined)?.category;
                    if (cat) {
                      onUpdateFilter({
                        category: filters.category === cat ? 'ALL' : cat,
                      });
                    }
                  }}
                />
                <Bar
                  dataKey="profit"
                  name="profit"
                  fill="#10b981"
                  radius={[0, 4, 4, 0]}
                  barSize={11}
                  className="cursor-pointer"
                  onClick={(data) => {
                    const cat = (data?.payload as CategoryMetric | undefined)?.category;
                    if (cat) {
                      onUpdateFilter({
                        category: filters.category === cat ? 'ALL' : cat,
                      });
                    }
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Methods Mix */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-4">
          <div className="mb-2">
            <h3 className="text-sm font-bold text-slate-900">
              Payment Methods & Cancel/Return Risk
            </h3>
            <p className="text-xs text-slate-500">
              Share of orders vs leakage rate (click to filter)
            </p>
          </div>
          <div className="space-y-2 mt-3">
            {payments.map((p, idx) => {
              const active = filters.paymentMethod === p.method;
              const color = PAYMENT_COLORS[idx % PAYMENT_COLORS.length];
              return (
                <button
                  key={p.method}
                  type="button"
                  onClick={() =>
                    onUpdateFilter({ paymentMethod: active ? 'ALL' : p.method })
                  }
                  className={`w-full rounded-lg border p-2.5 text-left transition cursor-pointer ${
                    active
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-100 bg-slate-50/70 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold">{p.method}</span>
                    <div className="flex items-center gap-2 font-mono-num">
                      <span>{formatINRCompact(p.netSales)}</span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          p.cancelReturnRatePct > 16
                            ? 'bg-rose-100 text-rose-700'
                            : active
                            ? 'bg-slate-700 text-amber-300'
                            : 'bg-slate-200/80 text-slate-700'
                        }`}
                      >
                        Risk {formatPct(p.cancelReturnRatePct)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200/80">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min(100, p.sharePct)}%`,
                          backgroundColor: color,
                        }}
                      />
                    </div>
                    <span className="font-mono-num text-[11px] opacity-80 w-12 text-right">
                      {formatPct(p.sharePct)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Fulfillment & Regional Snapshot */}
        <div className="space-y-4 lg:col-span-3">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900">Fulfillment Channels</h3>
            <p className="text-xs text-slate-500 mb-2.5">SLA % & delivery speed</p>
            <div className="space-y-2">
              {fulfillments.map((f) => {
                const active = filters.fulfillment === f.fulfillment;
                return (
                  <button
                    key={f.fulfillment}
                    type="button"
                    onClick={() =>
                      onUpdateFilter({ fulfillment: active ? 'ALL' : f.fulfillment })
                    }
                    className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition cursor-pointer ${
                      active
                        ? 'border-amber-500 bg-amber-50'
                        : 'border-slate-100 bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold text-slate-900">
                      <span>{f.fulfillment}</span>
                      <span className="font-mono-num text-emerald-700">
                        {formatPct(f.slaCompliancePct)} SLA
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 font-mono-num">
                      <span>{f.avgDeliveryDays}d avg</span>
                      <span>Margin {formatPct(f.profitMarginPct)}</span>
                      <span>{f.avgRating}★</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900">Regional Revenue Share</h3>
            <div className="mt-2 space-y-1.5">
              {regions.map((r) => {
                const active = filters.region === r.region;
                return (
                  <button
                    key={r.region}
                    type="button"
                    onClick={() =>
                      onUpdateFilter({
                        region: active ? 'ALL' : r.region,
                        state: 'ALL',
                      })
                    }
                    className={`flex w-full items-center justify-between rounded-md px-2 py-1 text-xs transition cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    <span className="font-medium">{r.region}</span>
                    <span className="font-mono-num">
                      {formatINRCompact(r.netSales)} ({formatPct(r.sharePct)})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Management Insights */}
      <InsightsPanel insights={insights} />
    </div>
  );
};
