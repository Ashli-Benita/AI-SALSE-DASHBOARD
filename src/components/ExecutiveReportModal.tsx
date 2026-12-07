import React, { useState } from 'react';
import { Printer, X, ShieldAlert, CheckCircle2 } from 'lucide-react';
import type {
  CategoryMetric,
  DashboardFilters,
  FulfillmentMetric,
  KPISummary,
  ManagementInsight,
  PaymentMetric,
  StateMetric,
} from '../types/dashboard';
import {
  formatINRCompact,
  formatINRExact,
  formatNumberIN,
  formatPct,
} from '../utils/formatters';

interface ExecutiveReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  datasetName: string;
  isCustomDataset: boolean;
  filters: DashboardFilters;
  kpis: KPISummary;
  categories: CategoryMetric[];
  payments: PaymentMetric[];
  fulfillments: FulfillmentMetric[];
  states: StateMetric[];
  insights: ManagementInsight[];
}

export const ExecutiveReportModal: React.FC<ExecutiveReportModalProps> = ({
  isOpen,
  onClose,
  datasetName,
  isCustomDataset,
  filters,
  kpis,
  categories,
  payments,
  fulfillments,
  states,
  insights,
}) => {
  const [preparedBy, setPreparedBy] = useState('Business Analytics Student / Analyst');
  const [reportTitle, setReportTitle] = useState(
    'Amazon India Performance & Management Decision Report'
  );
  const [generatedDate] = useState(() =>
    new Date().toLocaleDateString('en-IN', { dateStyle: 'medium' })
  );

  if (!isOpen) return null;

  const activeFilterSummary: string[] = [];
  if (filters.quarter !== 'ALL') activeFilterSummary.push(`Quarter: ${filters.quarter}`);
  if (filters.region !== 'ALL') activeFilterSummary.push(`Region: ${filters.region}`);
  if (filters.state !== 'ALL') activeFilterSummary.push(`State: ${filters.state}`);
  if (filters.category !== 'ALL') activeFilterSummary.push(`Category: ${filters.category}`);
  if (filters.orderStatus !== 'ALL') activeFilterSummary.push(`Status: ${filters.orderStatus}`);
  if (filters.paymentMethod !== 'ALL') activeFilterSummary.push(`Payment: ${filters.paymentMethod}`);
  if (filters.fulfillment !== 'ALL') activeFilterSummary.push(`Fulfillment: ${filters.fulfillment}`);
  if (filters.cityTier !== 'ALL') activeFilterSummary.push(`City Tier: ${filters.cityTier}`);
  if (filters.customerSegment !== 'ALL') activeFilterSummary.push(`Segment: ${filters.customerSegment}`);
  if (filters.dateFrom || filters.dateTo) {
    activeFilterSummary.push(
      `Date: ${filters.dateFrom || 'Start'} to ${filters.dateTo || 'End'}`
    );
  }
  if (filters.searchQuery) activeFilterSummary.push(`Search: "${filters.searchQuery}"`);

  const scopeText =
    activeFilterSummary.length > 0
      ? activeFilterSummary.join(' · ')
      : 'All Quarters, Regions, Categories & Channels (Unfiltered)';

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/60 p-3 sm:p-6 print:static print:inset-auto print:bg-white print:p-0 print:overflow-visible"
      role="dialog"
      aria-modal="true"
      aria-label="Printable Executive Report"
    >
      <div className="mx-auto max-w-4xl rounded-2xl bg-white shadow-2xl print:max-w-none print:rounded-none print:shadow-none">
        {/* Toolbar (hidden when printing) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-900 px-5 py-3.5 text-white rounded-t-2xl print:hidden">
          <div>
            <h2 className="text-sm font-bold">Executive PDF / Print Report Preview</h2>
            <p className="text-xs text-slate-300">
              Customize header details below, then click Print / Save as PDF
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#ff9900] px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-amber-400 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / Save as PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close report preview"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-600 bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Close
            </button>
          </div>
        </div>

        {/* Editable Metadata Controls (hidden when printing) */}
        <div className="grid grid-cols-1 gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3 sm:grid-cols-2 print:hidden">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Report Title
            </label>
            <input
              type="text"
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              className="mt-1 h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-800 focus:border-amber-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Prepared By (Student / Team / Analyst)
            </label>
            <input
              type="text"
              value={preparedBy}
              onChange={(e) => setPreparedBy(e.target.value)}
              className="mt-1 h-8 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-800 focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Printable Report Body */}
        <div className="space-y-5 p-6 sm:p-8 print:p-0">
          {/* Report Header */}
          <div className="border-b-2 border-amber-500 pb-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-widest text-amber-600">
                  Executive Business Intelligence Brief
                </div>
                <h1 className="mt-1 font-display text-xl font-extrabold text-slate-900 sm:text-2xl">
                  {reportTitle}
                </h1>
              </div>
              <div className="text-right text-xs text-slate-500">
                <div>
                  Prepared by: <span className="font-semibold text-slate-800">{preparedBy}</span>
                </div>
                <div>Generated: {generatedDate}</div>
              </div>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
              <span>
                <strong>Dataset:</strong> {datasetName}
              </span>
              <span>
                <strong>Active Scope:</strong> {scopeText}
              </span>
            </div>
          </div>

          {/* Synthetic Data Disclosure */}
          {!isCustomDataset && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-900 print-avoid-break">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
              <span>
                <strong>Data Disclosure:</strong> Figures in this report reflect a synthetically generated 3,000-order educational dataset and do not represent official Amazon India business metrics.
              </span>
            </div>
          )}

          {/* KPI Summary Grid */}
          <section className="print-avoid-break">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              1. Executive KPI Scorecard
            </h3>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="text-[11px] text-slate-500">Net Sales (Revenue)</div>
                <div className="font-mono-num text-lg font-bold text-slate-900">
                  {formatINRCompact(kpis.netSales)}
                </div>
                <div className="text-[10px] text-slate-500">
                  Gross {formatINRCompact(kpis.grossSales)} · Disc {formatPct(kpis.avgDiscountPct)}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="text-[11px] text-slate-500">Net Profit & Margin</div>
                <div className="font-mono-num text-lg font-bold text-emerald-700">
                  {formatINRCompact(kpis.totalProfit)}
                </div>
                <div className="text-[10px] text-slate-500">
                  {formatPct(kpis.profitMarginPct)} blended net margin
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="text-[11px] text-slate-500">Orders & Units</div>
                <div className="font-mono-num text-lg font-bold text-slate-900">
                  {formatNumberIN(kpis.totalOrders)}
                </div>
                <div className="text-[10px] text-slate-500">
                  {formatNumberIN(kpis.totalUnits)} units · AOV {formatINRExact(kpis.avgOrderValue)}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="text-[11px] text-slate-500">Delivery & SLA Health</div>
                <div className="font-mono-num text-lg font-bold text-slate-900">
                  {formatPct(kpis.deliverySuccessRate)}
                </div>
                <div className="text-[10px] text-slate-500">
                  SLA Met {formatPct(kpis.slaCompliancePct)} · Avg {kpis.avgDeliveryDays.toFixed(1)}d
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="text-[11px] text-slate-500">Return & Cancellation</div>
                <div className="font-mono-num text-lg font-bold text-rose-700">
                  {formatPct(kpis.returnRate + kpis.cancellationRate)}
                </div>
                <div className="text-[10px] text-slate-500">
                  Return {formatPct(kpis.returnRate)} · Cancel {formatPct(kpis.cancellationRate)}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <div className="text-[11px] text-slate-500">Prime Share & Rating</div>
                <div className="font-mono-num text-lg font-bold text-blue-700">
                  {formatPct(kpis.primeSharePct)}
                </div>
                <div className="text-[10px] text-slate-500">
                  Customer Rating: {kpis.avgRating.toFixed(2)} ★ / 5.0
                </div>
              </div>
            </div>
          </section>

          {/* Category & State Tables */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 print-avoid-break">
            <section>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                2. Top Categories by Net Sales
              </h3>
              <table className="w-full border border-slate-200 text-left text-[11px]">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-2 py-1.5 border-b border-slate-200">Category</th>
                    <th className="px-2 py-1.5 border-b border-slate-200 text-right">Sales</th>
                    <th className="px-2 py-1.5 border-b border-slate-200 text-right">Margin</th>
                    <th className="px-2 py-1.5 border-b border-slate-200 text-right">Ret %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {categories.slice(0, 6).map((c) => (
                    <tr key={c.category}>
                      <td className="px-2 py-1.5 font-medium text-slate-900">{c.category}</td>
                      <td className="px-2 py-1.5 text-right font-mono-num">{formatINRCompact(c.netSales)}</td>
                      <td className="px-2 py-1.5 text-right font-mono-num text-emerald-700">
                        {formatPct(c.profitMarginPct)}
                      </td>
                      <td className="px-2 py-1.5 text-right font-mono-num">{formatPct(c.returnRatePct)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                3. Top States by Net Sales
              </h3>
              <table className="w-full border border-slate-200 text-left text-[11px]">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-2 py-1.5 border-b border-slate-200">State</th>
                    <th className="px-2 py-1.5 border-b border-slate-200 text-right">Orders</th>
                    <th className="px-2 py-1.5 border-b border-slate-200 text-right">Sales</th>
                    <th className="px-2 py-1.5 border-b border-slate-200 text-right">COD %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {states.slice(0, 6).map((s) => (
                    <tr key={s.state}>
                      <td className="px-2 py-1.5 font-medium text-slate-900">{s.state}</td>
                      <td className="px-2 py-1.5 text-right font-mono-num">{formatNumberIN(s.orders)}</td>
                      <td className="px-2 py-1.5 text-right font-mono-num">{formatINRCompact(s.netSales)}</td>
                      <td className="px-2 py-1.5 text-right font-mono-num">{formatPct(s.codSharePct)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>

          {/* Fulfillment & Payment Tables */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 print-avoid-break">
            <section>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                4. Fulfillment Channel Summary
              </h3>
              <table className="w-full border border-slate-200 text-left text-[11px]">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-2 py-1.5 border-b border-slate-200">Channel</th>
                    <th className="px-2 py-1.5 border-b border-slate-200 text-right">Share</th>
                    <th className="px-2 py-1.5 border-b border-slate-200 text-right">SLA %</th>
                    <th className="px-2 py-1.5 border-b border-slate-200 text-right">Speed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {fulfillments.map((f) => (
                    <tr key={f.fulfillment}>
                      <td className="px-2 py-1.5 font-medium text-slate-900">{f.fulfillment}</td>
                      <td className="px-2 py-1.5 text-right font-mono-num">{formatPct(f.sharePct)}</td>
                      <td className="px-2 py-1.5 text-right font-mono-num">{formatPct(f.slaCompliancePct)}</td>
                      <td className="px-2 py-1.5 text-right font-mono-num">{f.avgDeliveryDays}d</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section>
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                5. Payment Mix & Leakage Risk
              </h3>
              <table className="w-full border border-slate-200 text-left text-[11px]">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-2 py-1.5 border-b border-slate-200">Method</th>
                    <th className="px-2 py-1.5 border-b border-slate-200 text-right">Order %</th>
                    <th className="px-2 py-1.5 border-b border-slate-200 text-right">AOV</th>
                    <th className="px-2 py-1.5 border-b border-slate-200 text-right">Risk %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.slice(0, 5).map((p) => (
                    <tr key={p.method}>
                      <td className="px-2 py-1.5 font-medium text-slate-900">{p.method}</td>
                      <td className="px-2 py-1.5 text-right font-mono-num">{formatPct(p.sharePct)}</td>
                      <td className="px-2 py-1.5 text-right font-mono-num">{formatINRExact(p.aov)}</td>
                      <td className="px-2 py-1.5 text-right font-mono-num">{formatPct(p.cancelReturnRatePct)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>

          {/* Executive Insights */}
          <section className="print-avoid-break">
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              6. Management Insights & Action Plan
            </h3>
            <div className="space-y-2">
              {insights.map((ins) => (
                <div key={ins.id} className="rounded-lg border border-slate-200 p-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2 font-bold text-slate-900">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-amber-600" />
                      {ins.title}
                    </span>
                    <span className="font-mono-num text-[11px] text-slate-600">{ins.metric}</span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-600">{ins.description}</p>
                  <p className="mt-1 text-[11px] font-medium text-slate-800">
                    Recommendation: {ins.recommendation}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
