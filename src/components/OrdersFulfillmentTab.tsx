import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ComposedChart,
  Line,
  Legend,
} from 'recharts';
import { ShieldCheck, Clock, AlertCircle, CreditCard } from 'lucide-react';
import type {
  AmazonOrder,
  DashboardFilters,
  FulfillmentMetric,
  PaymentMetric,
  StatusMetric,
} from '../types/dashboard';
import {
  formatAxisINR,
  formatINRCompact,
  formatINRExact,
  formatNumberIN,
  formatPct,
} from '../utils/formatters';

interface OrdersFulfillmentTabProps {
  orders: AmazonOrder[];
  filters: DashboardFilters;
  onUpdateFilter: (patch: Partial<DashboardFilters>) => void;
  statuses: StatusMetric[];
  payments: PaymentMetric[];
  fulfillments: FulfillmentMetric[];
}

export const OrdersFulfillmentTab: React.FC<OrdersFulfillmentTabProps> = ({
  orders,
  filters,
  onUpdateFilter,
  statuses,
  payments,
  fulfillments,
}) => {
  // Compute City Tier x Payment Split (UPI vs COD vs Cards/Other)
  const tiers = ['Tier 1 (Metro)', 'Tier 2', 'Tier 3'] as const;
  const tierPaymentData = tiers.map((tier) => {
    const group = orders.filter((o) => o.cityTier === tier);
    const total = group.length || 1;
    const upi = group.filter((o) => o.paymentMethod === 'UPI').length;
    const cod = group.filter((o) => o.paymentMethod === 'Cash on Delivery').length;
    const cards = group.filter(
      (o) =>
        o.paymentMethod === 'Credit Card' ||
        o.paymentMethod === 'Debit Card' ||
        o.paymentMethod === 'EMI'
    ).length;
    const walletNet = group.length - upi - cod - cards;
    return {
      tier,
      UPI: Number(((upi / total) * 100).toFixed(1)),
      COD: Number(((cod / total) * 100).toFixed(1)),
      CardsEMI: Number(((cards / total) * 100).toFixed(1)),
      WalletNet: Number(((walletNet / total) * 100).toFixed(1)),
    };
  });

  return (
    <div className="space-y-4">
      {/* Row 1: Fulfillment Channel Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {fulfillments.map((f) => {
          const active = filters.fulfillment === f.fulfillment;
          return (
            <button
              key={f.fulfillment}
              type="button"
              onClick={() =>
                onUpdateFilter({ fulfillment: active ? 'ALL' : f.fulfillment })
              }
              className={`rounded-xl border p-4 text-left shadow-xs transition cursor-pointer ${
                active
                  ? 'border-amber-500 bg-amber-50/70 ring-2 ring-amber-400/40'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-md'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-900">{f.fulfillment}</span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono-num text-[11px] font-semibold text-slate-700">
                  {formatPct(f.sharePct)} vol
                </span>
              </div>
              <div className="mt-2 font-mono-num text-xl font-bold text-slate-900">
                {formatINRCompact(f.netSales)}
              </div>
              <div className="mt-2 grid grid-cols-2 gap-y-1.5 text-xs text-slate-600 font-mono-num">
                <div className="flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  <span>SLA: {formatPct(f.slaCompliancePct)}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-sky-600" />
                  <span>{f.avgDeliveryDays}d avg</span>
                </div>
                <div>Margin: {formatPct(f.profitMarginPct)}</div>
                <div>Return: {formatPct(f.returnRatePct)}</div>
              </div>
              <div className="mt-2 border-t border-slate-100 pt-2 text-[11px] text-slate-500 flex justify-between font-mono-num">
                <span>Avg Ship Cost: {formatINRExact(f.avgShippingCost)}</span>
                <span className="font-semibold text-amber-600">{f.avgRating} ★</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Row 2: Payment Methods AOV & Risk + Fulfillment SLA vs Return Rate */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Payment Method Performance: Net Sales vs Cancel/Return Risk
              </h3>
              <p className="text-xs text-slate-500">
                Identify high-AOV instruments (EMI/Cards) vs high-leakage instruments (COD)
              </p>
            </div>
            <CreditCard className="h-4 w-4 text-slate-400" />
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={payments} margin={{ top: 10, right: 16, left: 0, bottom: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="method"
                  tick={{ fontSize: 10, fill: '#475569' }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={46}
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
                  tick={{ fontSize: 11, fill: '#ef4444' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                  formatter={(value, name) => {
                    const num = Number(value ?? 0);
                    if (name === 'netSales') return [formatINRExact(num), 'Net Sales'];
                    if (name === 'cancelReturnRatePct') return [`${num}%`, 'Cancel/Return Risk %'];
                    return [String(value), String(name)];
                  }}
                />
                <Bar
                  yAxisId="left"
                  dataKey="netSales"
                  name="netSales"
                  fill="#0ea5e9"
                  radius={[4, 4, 0, 0]}
                  barSize={28}
                  className="cursor-pointer"
                  onClick={(d) => {
                    const method = (d?.payload as PaymentMetric | undefined)?.method;
                    if (method) {
                      onUpdateFilter({
                        paymentMethod: filters.paymentMethod === method ? 'ALL' : method,
                      });
                    }
                  }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="cancelReturnRatePct"
                  name="cancelReturnRatePct"
                  stroke="#ef4444"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#ef4444' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* City Tier x Payment Preference */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-5">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Payment Adoption by City Tier (%)
            </h3>
            <p className="text-xs text-slate-500">
              COD reliance rises sharply from Tier 1 Metros to Tier 2 & Tier 3 towns
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tierPaymentData} margin={{ top: 10, right: 10, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="tier" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tickFormatter={(v) => `${v}%`} tick={{ fontSize: 11, fill: '#64748b' }} domain={[0, 100]} />
                <Tooltip formatter={(val) => `${val}%`} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="UPI" stackId="a" fill="#10b981" />
                <Bar dataKey="CardsEMI" name="Cards / EMI" stackId="a" fill="#0ea5e9" />
                <Bar dataKey="WalletNet" name="Wallet / NetBank" stackId="a" fill="#6366f1" />
                <Bar dataKey="COD" name="Cash on Delivery" stackId="a" fill="#f43f5e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 3: Order Status & Payment Scorecard Tables */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-5">
          <div className="mb-2.5 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-900">
              Order Lifecycle Status Breakdown
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2 text-right">Orders</th>
                  <th className="px-3 py-2 text-right">Share</th>
                  <th className="px-3 py-2 text-right">Net Sales</th>
                  <th className="px-3 py-2 text-right">Avg Days</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {statuses.map((s) => (
                  <tr
                    key={s.status}
                    onClick={() =>
                      onUpdateFilter({
                        orderStatus: filters.orderStatus === s.status ? 'ALL' : s.status,
                      })
                    }
                    className="cursor-pointer hover:bg-slate-50"
                  >
                    <td className="px-3 py-2 font-semibold text-slate-900">{s.status}</td>
                    <td className="px-3 py-2 text-right font-mono-num">{formatNumberIN(s.orders)}</td>
                    <td className="px-3 py-2 text-right font-mono-num">{formatPct(s.sharePct)}</td>
                    <td className="px-3 py-2 text-right font-mono-num">{formatINRCompact(s.netSales)}</td>
                    <td className="px-3 py-2 text-right font-mono-num">{s.avgDeliveryDays}d</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-7">
          <h3 className="mb-2.5 text-sm font-bold text-slate-900">
            Payment Instrument Scorecard
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-3 py-2">Payment Method</th>
                  <th className="px-3 py-2 text-right">Orders</th>
                  <th className="px-3 py-2 text-right">Order %</th>
                  <th className="px-3 py-2 text-right">Net Sales</th>
                  <th className="px-3 py-2 text-right">AOV</th>
                  <th className="px-3 py-2 text-right">Cancel/Ret %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr
                    key={p.method}
                    onClick={() =>
                      onUpdateFilter({
                        paymentMethod: filters.paymentMethod === p.method ? 'ALL' : p.method,
                      })
                    }
                    className="cursor-pointer hover:bg-slate-50"
                  >
                    <td className="px-3 py-2 font-semibold text-slate-900">{p.method}</td>
                    <td className="px-3 py-2 text-right font-mono-num">{formatNumberIN(p.orders)}</td>
                    <td className="px-3 py-2 text-right font-mono-num">{formatPct(p.sharePct)}</td>
                    <td className="px-3 py-2 text-right font-mono-num font-semibold">
                      {formatINRCompact(p.netSales)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono-num">{formatINRExact(p.aov)}</td>
                    <td className="px-3 py-2 text-right font-mono-num">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          p.cancelReturnRatePct >= 16
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {formatPct(p.cancelReturnRatePct)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
