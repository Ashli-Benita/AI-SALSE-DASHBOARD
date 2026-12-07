import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  ReferenceLine,
} from 'recharts';
import {
  Sliders,
  Sparkles,
  RotateCcw,
  GraduationCap,
  CheckCircle2,
  XCircle,
  FileText,
  Copy,
  Download,
  TrendingUp,
  Info,
} from 'lucide-react';
import type { AmazonOrder } from '../types/dashboard';
import {
  computeCategoryMetrics,
  computeFulfillmentMetrics,
  computeKPIs,
  computePaymentMetrics,
  computeStateMetrics,
} from '../utils/analytics';
import {
  DEFAULT_SIM_PARAMS,
  runWhatIfSimulation,
  type SimulationParams,
} from '../utils/simulation';
import {
  formatAxisINR,
  formatINRCompact,
  formatINRExact,
  formatNumberIN,
  formatPct,
} from '../utils/formatters';

interface DecisionLabTabProps {
  orders: AmazonOrder[];
}

interface ChallengeQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export const DecisionLabTab: React.FC<DecisionLabTabProps> = ({ orders }) => {
  const [params, setParams] = useState<SimulationParams>(DEFAULT_SIM_PARAMS);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [copiedMemo, setCopiedMemo] = useState(false);

  const sim = useMemo(() => runWhatIfSimulation(orders, params), [orders, params]);
  const kpis = useMemo(() => computeKPIs(orders), [orders]);
  const categories = useMemo(() => computeCategoryMetrics(orders), [orders]);
  const payments = useMemo(() => computePaymentMetrics(orders), [orders]);
  const fulfillments = useMemo(() => computeFulfillmentMetrics(orders), [orders]);
  const states = useMemo(() => computeStateMetrics(orders), [orders]);

  // Dynamic self-check questions verified against the live dataset slice
  const challenges: ChallengeQuestion[] = useMemo(() => {
    const list: ChallengeQuestion[] = [];

    if (categories.length >= 2) {
      const highestMargin = [...categories].sort(
        (a, b) => b.profitMarginPct - a.profitMarginPct
      )[0];
      const topRev = categories[0];
      const options = categories.slice(0, 4).map((c) => c.category);
      if (!options.includes(highestMargin.category)) {
        options[options.length - 1] = highestMargin.category;
      }
      list.push({
        id: 'q-margin',
        question: `In the active dataset, which category achieves the highest Net Profit Margin (%)?`,
        options,
        correctAnswer: highestMargin.category,
        explanation: `${highestMargin.category} leads profitability at ${formatPct(
          highestMargin.profitMarginPct
        )} net margin, whereas ${topRev.category} leads top-line revenue (${formatINRCompact(
          topRev.netSales
        )}).`,
      });
    }

    if (payments.length >= 2) {
      const riskiest = [...payments].sort(
        (a, b) => b.cancelReturnRatePct - a.cancelReturnRatePct
      )[0];
      const options = payments.slice(0, 4).map((p) => p.method);
      if (!options.includes(riskiest.method)) {
        options[options.length - 1] = riskiest.method;
      }
      list.push({
        id: 'q-payment-risk',
        question: `Which payment method shows the highest combined Cancellation + Return leakage rate?`,
        options,
        correctAnswer: riskiest.method,
        explanation: `${riskiest.method} has a ${formatPct(
          riskiest.cancelReturnRatePct
        )} cancel/return rate across ${formatNumberIN(riskiest.orders)} orders.`,
      });
    }

    if (fulfillments.length >= 2) {
      const lowestSla = [...fulfillments].sort(
        (a, b) => a.slaCompliancePct - b.slaCompliancePct
      )[0];
      const bestSla = [...fulfillments].sort(
        (a, b) => b.slaCompliancePct - a.slaCompliancePct
      )[0];
      list.push({
        id: 'q-sla',
        question: `Which fulfillment channel has the lowest SLA compliance and is the top candidate for operational migration?`,
        options: fulfillments.map((f) => f.fulfillment),
        correctAnswer: lowestSla.fulfillment,
        explanation: `${lowestSla.fulfillment} meets SLA on ${formatPct(
          lowestSla.slaCompliancePct
        )} of orders (${lowestSla.avgDeliveryDays}d avg), compared to ${formatPct(
          bestSla.slaCompliancePct
        )} on ${bestSla.fulfillment}.`,
      });
    }

    if (states.length >= 4) {
      const topState = states[0];
      list.push({
        id: 'q-state',
        question: `Which Indian state/UT leads Net Sales in the currently filtered view?`,
        options: states.slice(0, 4).map((s) => s.state),
        correctAnswer: topState.state,
        explanation: `${topState.state} (${topState.region}) generates ${formatINRCompact(
          topState.netSales
        )} across ${formatNumberIN(topState.orders)} orders, led by ${topState.topCategory}.`,
      });
    }

    return list;
  }, [categories, payments, fulfillments, states]);

  const generatedMemo = useMemo(() => {
    const topCat = categories[0]?.category ?? 'Top Category';
    const highMarginCat =
      [...categories].sort((a, b) => b.profitMarginPct - a.profitMarginPct)[0]?.category ??
      'High-Margin Category';
    const topState = states[0]?.state ?? 'Leading State';

    return [
      `AMAZON INDIA — EXECUTIVE BUSINESS DECISION BRIEF`,
      `==================================================`,
      `Scope: ${formatNumberIN(kpis.totalOrders)} Orders | Net Sales: ${formatINRCompact(
        kpis.netSales
      )} | Net Profit: ${formatINRCompact(kpis.totalProfit)} (${formatPct(kpis.profitMarginPct)} Margin)`,
      ``,
      `1. KEY DIAGNOSTIC FINDINGS`,
      `- Revenue Engine: ${topCat} leads revenue volume while ${highMarginCat} delivers superior net margin.`,
      `- Geographic Leader: ${topState} ranks #1 in Net Sales; Tier 2/3 growth requires targeted digital checkout incentives.`,
      `- Operational Health: Delivery success is ${formatPct(
        kpis.deliverySuccessRate
      )}, SLA compliance is ${formatPct(kpis.slaCompliancePct)}, and Return+Cancel leakage is ${formatPct(
        sim.baselineLeakagePct
      )}.`,
      ``,
      `2. RECOMMENDED MANAGEMENT PLAN (SIMULATED SCENARIO)`,
      `- Convert ${params.codToUpiPct}% of Cash on Delivery orders (${formatNumberIN(
        sim.convertedCodOrders
      )} orders) to UPI using ₹${params.upiCashbackInr} instant cashback -> Net Profit Impact: ${
        sim.codUplift >= 0 ? '+' : ''
      }${formatINRExact(sim.codUplift)}.`,
      `- Migrate ${params.selfShipToFbaPct}% of Self-Ship orders (${formatNumberIN(
        sim.migratedSelfShipOrders
      )} orders) to FBA (Prime) -> Net Profit Impact: +${formatINRExact(
        sim.fbaUplift
      )} & SLA lifts to ${formatPct(sim.projectedSlaPct)}.`,
      `- Reduce product returns by ${params.returnReductionPct}% (${formatNumberIN(
        sim.preventedReturns
      )} orders saved) via sizing/QC improvements -> Profit Impact: +${formatINRExact(
        sim.returnUplift
      )}.`,
      `- Adjust average discount by ${params.discountDeltaPct > 0 ? '+' : ''}${params.discountDeltaPct}% (elasticity ${
        params.priceElasticity
      }) -> Profit Impact: ${sim.discountProfitImpact >= 0 ? '+' : ''}${formatINRExact(
        sim.discountProfitImpact
      )}.`,
      ``,
      `3. PROJECTED FINANCIAL OUTCOME`,
      `- Projected Net Profit: ${formatINRCompact(sim.projectedProfit)} (${
        sim.totalProfitDelta >= 0 ? '+' : ''
      }${formatINRCompact(sim.totalProfitDelta)} / ${
        sim.profitLiftPct >= 0 ? '+' : ''
      }${formatPct(sim.profitLiftPct)})`,
      `- Projected Profit Margin: ${formatPct(sim.projectedMarginPct)} (vs ${formatPct(
        sim.baselineMarginPct
      )} baseline)`,
    ].join('\n');
  }, [kpis, categories, states, params, sim]);

  const [customMemo, setCustomMemo] = useState<string | null>(null);
  const memoText = customMemo ?? generatedMemo;

  const applyPreset = (preset: 'margin' | 'prime' | 'digital') => {
    setCustomMemo(null);
    if (preset === 'margin') {
      setParams({
        codToUpiPct: 40,
        upiCashbackInr: 30,
        selfShipToFbaPct: 50,
        returnReductionPct: 25,
        discountDeltaPct: -2.0,
        priceElasticity: 0.75,
      });
    } else if (preset === 'prime') {
      setParams({
        codToUpiPct: 25,
        upiCashbackInr: 25,
        selfShipToFbaPct: 85,
        returnReductionPct: 30,
        discountDeltaPct: -0.5,
        priceElasticity: 0.85,
      });
    } else {
      setParams({
        codToUpiPct: 65,
        upiCashbackInr: 45,
        selfShipToFbaPct: 45,
        returnReductionPct: 15,
        discountDeltaPct: 0,
        priceElasticity: 0.9,
      });
    }
  };

  const handleCopyMemo = async () => {
    try {
      await navigator.clipboard.writeText(memoText);
      setCopiedMemo(true);
      setTimeout(() => setCopiedMemo(false), 2000);
    } catch {
      // Fallback ignored if clipboard permission unavailable
    }
  };

  const handleDownloadMemo = () => {
    const blob = new Blob([memoText], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'amazon_india_executive_brief.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  const correctCount = challenges.filter(
    (q) => selectedAnswers[q.id] === q.correctAnswer
  ).length;

  return (
    <div className="space-y-4">
      {/* Header Banner + Presets */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="rounded-lg bg-amber-500/15 p-2 text-amber-600">
              <Sliders className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                What-If Profit Simulator & Management Decision Lab
              </h2>
              <p className="text-xs text-slate-500">
                Test strategic levers on the active {formatNumberIN(orders.length)}-order dataset to model profit, SLA, and return-rate outcomes
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
              Presets:
            </span>
            <button
              type="button"
              onClick={() => applyPreset('margin')}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-amber-50 hover:border-amber-300 cursor-pointer"
            >
              Festive Margin Guard
            </button>
            <button
              type="button"
              onClick={() => applyPreset('prime')}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-sky-50 hover:border-sky-300 cursor-pointer"
            >
              Prime Operations Push
            </button>
            <button
              type="button"
              onClick={() => applyPreset('digital')}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-emerald-50 hover:border-emerald-300 cursor-pointer"
            >
              Tier 2/3 Digital First
            </button>
            <button
              type="button"
              onClick={() => {
                setParams(DEFAULT_SIM_PARAMS);
                setCustomMemo(null);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>
        </div>
      </div>

      {/* Simulated Impact KPI Strip */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Projected Net Profit
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-mono-num text-2xl font-bold text-emerald-700">
              {formatINRCompact(sim.projectedProfit)}
            </span>
            <span className="text-xs text-slate-400 line-through font-mono-num">
              {formatINRCompact(sim.baselineProfit)}
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-600 font-mono-num">
            Sales: {formatINRCompact(sim.projectedSales)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Simulated Profit Uplift
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <TrendingUp
              className={`h-5 w-5 ${
                sim.totalProfitDelta >= 0 ? 'text-emerald-600' : 'text-rose-600'
              }`}
            />
            <span
              className={`font-mono-num text-2xl font-bold ${
                sim.totalProfitDelta >= 0 ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {sim.totalProfitDelta >= 0 ? '+' : ''}
              {formatINRCompact(sim.totalProfitDelta)}
            </span>
          </div>
          <div className="mt-1 text-xs font-mono-num text-slate-600">
            {sim.profitLiftPct >= 0 ? '+' : ''}
            {formatPct(sim.profitLiftPct)} vs baseline profit
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Projected Net Margin
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-mono-num text-2xl font-bold text-slate-900">
              {formatPct(sim.projectedMarginPct)}
            </span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-mono-num text-[11px] font-semibold text-emerald-700">
              {sim.projectedMarginPct - sim.baselineMarginPct >= 0 ? '+' : ''}
              {(sim.projectedMarginPct - sim.baselineMarginPct).toFixed(2)} pp
            </span>
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono-num">
            Baseline Margin: {formatPct(sim.baselineMarginPct)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Projected SLA & Leakage
          </div>
          <div className="mt-1.5 font-mono-num text-2xl font-bold text-sky-700">
            {formatPct(sim.projectedSlaPct)} SLA
          </div>
          <div className="mt-1 text-xs text-slate-600 font-mono-num">
            Cancel+Return: {formatPct(sim.projectedLeakagePct)} (was{' '}
            {formatPct(sim.baselineLeakagePct)})
          </div>
        </div>
      </div>

      {/* Sliders + Waterfall Chart */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Controls */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-4 lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <h3 className="text-sm font-bold text-slate-900">Strategic Decision Levers</h3>
          </div>

          {/* Lever 1 */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-slate-800">
              <span>1. Convert COD Orders to UPI</span>
              <span className="font-mono-num text-emerald-700">
                {params.codToUpiPct}% ({formatNumberIN(sim.convertedCodOrders)} orders)
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={80}
              step={5}
              value={params.codToUpiPct}
              onChange={(e) => {
                setCustomMemo(null);
                setParams({ ...params, codToUpiPct: Number(e.target.value) });
              }}
              className="mt-1.5 w-full accent-amber-500 cursor-pointer"
            />
            <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
              <span>UPI Cashback Incentive (₹/order):</span>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={params.upiCashbackInr}
                  onChange={(e) => {
                    setCustomMemo(null);
                    setParams({ ...params, upiCashbackInr: Number(e.target.value) });
                  }}
                  className="w-24 accent-slate-700 cursor-pointer"
                />
                <span className="font-mono-num font-semibold text-slate-800 w-10 text-right">
                  ₹{params.upiCashbackInr}
                </span>
              </div>
            </div>
          </div>

          {/* Lever 2 */}
          <div className="border-t border-slate-100 pt-3">
            <div className="flex justify-between text-xs font-semibold text-slate-800">
              <span>2. Migrate Self-Ship SKUs to FBA (Prime)</span>
              <span className="font-mono-num text-sky-700">
                {params.selfShipToFbaPct}% ({formatNumberIN(sim.migratedSelfShipOrders)} orders)
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={params.selfShipToFbaPct}
              onChange={(e) => {
                setCustomMemo(null);
                setParams({ ...params, selfShipToFbaPct: Number(e.target.value) });
              }}
              className="mt-1.5 w-full accent-sky-600 cursor-pointer"
            />
            <p className="text-[11px] text-slate-500">
              Cuts shipping cost, lowers return rates, and boosts delivery SLA compliance.
            </p>
          </div>

          {/* Lever 3 */}
          <div className="border-t border-slate-100 pt-3">
            <div className="flex justify-between text-xs font-semibold text-slate-800">
              <span>3. Reduce Returns (Sizing / QC Fixes)</span>
              <span className="font-mono-num text-teal-700">
                {params.returnReductionPct}% ({formatNumberIN(sim.preventedReturns)} saved)
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={50}
              step={5}
              value={params.returnReductionPct}
              onChange={(e) => {
                setCustomMemo(null);
                setParams({ ...params, returnReductionPct: Number(e.target.value) });
              }}
              className="mt-1.5 w-full accent-teal-600 cursor-pointer"
            />
          </div>

          {/* Lever 4 */}
          <div className="border-t border-slate-100 pt-3">
            <div className="flex justify-between text-xs font-semibold text-slate-800">
              <span>4. Avg Discount Adjustment (pp)</span>
              <span
                className={`font-mono-num ${
                  params.discountDeltaPct <= 0 ? 'text-amber-700' : 'text-indigo-700'
                }`}
              >
                {params.discountDeltaPct > 0 ? '+' : ''}
                {params.discountDeltaPct.toFixed(1)} pp
              </span>
            </div>
            <input
              type="range"
              min={-5}
              max={5}
              step={0.5}
              value={params.discountDeltaPct}
              onChange={(e) => {
                setCustomMemo(null);
                setParams({ ...params, discountDeltaPct: Number(e.target.value) });
              }}
              className="mt-1.5 w-full accent-amber-500 cursor-pointer"
            />
            <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500">
              <span>Price Elasticity Assumption:</span>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={0.4}
                  max={2.0}
                  step={0.1}
                  value={params.priceElasticity}
                  onChange={(e) => {
                    setCustomMemo(null);
                    setParams({ ...params, priceElasticity: Number(e.target.value) });
                  }}
                  className="w-24 accent-slate-700 cursor-pointer"
                />
                <span className="font-mono-num font-semibold text-slate-800 w-8 text-right">
                  {params.priceElasticity.toFixed(1)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Profit Driver Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-7">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-slate-900">
              Simulated Profit Bridge (Baseline → Projected Net Profit)
            </h3>
            <p className="text-xs text-slate-500">
              Contribution of each operational & pricing decision to total Net Profit (₹)
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={sim.waterfallData}
                margin={{ top: 12, right: 16, left: 4, bottom: 16 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis
                  dataKey="step"
                  tick={{ fontSize: 11, fill: '#475569' }}
                  interval={0}
                  angle={-12}
                  textAnchor="end"
                  height={44}
                />
                <YAxis
                  tickFormatter={formatAxisINR}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <ReferenceLine y={0} stroke="#94a3b8" />
                <Tooltip
                  formatter={(value) => [formatINRExact(Number(value ?? 0)), 'Profit Impact']}
                  contentStyle={{ borderRadius: '10px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={36}>
                  {sim.waterfallData.map((entry) => (
                    <Cell key={entry.step} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Student Case Study Self-Check + Management Brief Composer */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Student Data Challenges */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-indigo-600" />
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Student Data Verification Lab
                </h3>
                <p className="text-xs text-slate-500">
                  Validate insights observed across the dashboard tabs
                </p>
              </div>
            </div>
            <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 font-mono-num text-xs font-bold text-indigo-700">
              {correctCount} / {challenges.length} Verified
            </span>
          </div>

          <div className="space-y-3">
            {challenges.map((q, idx) => {
              const picked = selectedAnswers[q.id];
              const isCorrect = picked === q.correctAnswer;
              return (
                <div
                  key={q.id}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs"
                >
                  <div className="font-semibold text-slate-900">
                    {idx + 1}. {q.question}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {q.options.map((opt) => {
                      const active = picked === opt;
                      let btnStyle =
                        'border-slate-200 bg-white text-slate-700 hover:bg-slate-100';
                      if (active) {
                        btnStyle = isCorrect
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-800 font-semibold'
                          : 'border-rose-500 bg-rose-50 text-rose-800 font-semibold';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: opt }))
                          }
                          className={`rounded-md border px-2.5 py-1 text-[11px] transition cursor-pointer ${btnStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {picked && (
                    <div
                      className={`mt-2 flex items-start gap-1.5 rounded-md p-2 text-[11px] ${
                        isCorrect
                          ? 'bg-emerald-50 text-emerald-800'
                          : 'bg-rose-50 text-rose-800'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      )}
                      <span>
                        <strong>{isCorrect ? 'Correct: ' : 'Not quite: '}</strong>
                        {q.explanation}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Management Recommendation Brief */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs flex flex-col lg:col-span-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-amber-600" />
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Executive Management Brief Composer
                </h3>
                <p className="text-xs text-slate-500">
                  Auto-drafted from live KPIs & simulation; edit or export for presentation
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopyMemo}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                {copiedMemo ? 'Copied!' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={handleDownloadMemo}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-amber-400" />
                Export .md
              </button>
            </div>
          </div>

          <textarea
            value={memoText}
            onChange={(e) => setCustomMemo(e.target.value)}
            rows={17}
            className="w-full flex-1 rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono-num text-xs leading-relaxed text-slate-800 focus:border-amber-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Model Assumptions & Synthetic Data Disclosure */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
        <div className="flex items-start gap-2.5">
          <Info className="h-4 w-4 shrink-0 text-slate-500 mt-0.5" />
          <div className="space-y-1">
            <div className="font-bold text-slate-800">
              What-If Simulation Model Assumptions & Educational Disclosure
            </div>
            <ul className="list-disc pl-4 space-y-0.5 text-[11px] leading-relaxed">
              <li>
                <strong>COD → UPI Conversion:</strong> Assumes converted Cash-on-Delivery orders adopt the observed UPI cancellation/return rate in the active data slice, recovering delivery profit and avoiding reverse-logistics fees, net of the configured ₹ cashback per converted order.
              </li>
              <li>
                <strong>Self-Ship → FBA Migration:</strong> Estimates shipping-cost and return-rate improvements using the observed gap between Self-Ship and FBA (Prime) orders in the current slice.
              </li>
              <li>
                <strong>Discount & Price Elasticity:</strong> Uses a simplified constant-elasticity sensitivity approximation (Order Volume Δ ≈ Price Change % × Elasticity) to illustrate margin-vs-volume trade-offs; it is not a causal demand forecast.
              </li>
              <li>
                <strong>Synthetic Demo Data:</strong> Default figures are generated from a deterministic synthetic model for classroom decision analysis and do not represent official Amazon India financial performance.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
