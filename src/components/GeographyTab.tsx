import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { MapPin } from 'lucide-react';
import type {
  CityMetric,
  DashboardFilters,
  RegionMetric,
  StateMetric,
} from '../types/dashboard';
import {
  formatAxisINR,
  formatINRCompact,
  formatINRExact,
  formatNumberIN,
  formatPct,
} from '../utils/formatters';
import { IndiaChoroplethMap, type GeoMapMetric } from './IndiaChoroplethMap';

interface GeographyTabProps {
  filters: DashboardFilters;
  onUpdateFilter: (patch: Partial<DashboardFilters>) => void;
  states: StateMetric[];
  cities: CityMetric[];
  regions: RegionMetric[];
  cityTiers: {
    tier: string;
    orders: number;
    netSales: number;
    profit: number;
    sharePct: number;
    codSharePct: number;
  }[];
}

export const GeographyTab: React.FC<GeographyTabProps> = ({
  filters,
  onUpdateFilter,
  states,
  cities,
  regions,
  cityTiers,
}) => {
  const [mapMetric, setMapMetric] = useState<GeoMapMetric>('netSales');

  const metricLabels: { id: GeoMapMetric; label: string }[] = [
    { id: 'netSales', label: 'Net Sales' },
    { id: 'profit', label: 'Net Profit' },
    { id: 'orders', label: 'Orders' },
    { id: 'codSharePct', label: 'COD Share %' },
    { id: 'returnRatePct', label: 'Return Rate %' },
  ];

  return (
    <div className="space-y-4">
      {/* Row 1: India Choropleth Map + Top Cities & City Tiers */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-amber-500" />
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  India State-Level Performance Map
                </h3>
                <p className="text-xs text-slate-500">
                  Click any state to filter all charts & tables
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {metricLabels.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMapMetric(m.id)}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium transition cursor-pointer ${
                    mapMetric === m.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <IndiaChoroplethMap
            stateMetrics={states}
            selectedState={filters.state}
            onSelectState={(st) => onUpdateFilter({ state: st })}
            metric={mapMetric}
          />
        </div>

        {/* Right column: Regional Breakdown + City Tier + Top Cities */}
        <div className="space-y-4 lg:col-span-6">
          {/* City Tier Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {cityTiers.map((t) => {
              const active = filters.cityTier === t.tier;
              return (
                <button
                  key={t.tier}
                  type="button"
                  onClick={() =>
                    onUpdateFilter({ cityTier: active ? 'ALL' : t.tier })
                  }
                  className={`rounded-xl border p-3.5 text-left shadow-xs transition cursor-pointer ${
                    active
                      ? 'border-amber-500 bg-amber-50'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-semibold text-slate-500">{t.tier}</div>
                  <div className="mt-1 font-mono-num text-lg font-bold text-slate-900">
                    {formatINRCompact(t.netSales)}
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] text-slate-600 font-mono-num">
                    <span>{formatNumberIN(t.orders)} orders ({formatPct(t.sharePct)})</span>
                  </div>
                  <div className="mt-1 text-[11px] font-mono-num text-rose-600 font-medium">
                    COD Share: {formatPct(t.codSharePct)}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Top 10 Cities Chart */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <h3 className="text-sm font-bold text-slate-900">
              Top 10 Indian Cities by Net Sales
            </h3>
            <p className="mb-2 text-xs text-slate-500">
              Metro hubs vs fast-growing Tier 2 commercial centers
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={cities.slice(0, 10)}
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
                    dataKey="city"
                    width={96}
                    tick={{ fontSize: 11, fill: '#334155', fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(value, name) => [
                      formatINRExact(Number(value ?? 0)),
                      name === 'netSales' ? 'Net Sales' : 'Net Profit',
                    ]}
                  />
                  <Bar dataKey="netSales" name="netSales" fill="#f59e0b" radius={[0, 4, 4, 0]} barSize={10} />
                  <Bar dataKey="profit" name="profit" fill="#10b981" radius={[0, 4, 4, 0]} barSize={10} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Regional Comparison */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <h3 className="mb-2 text-sm font-bold text-slate-900">Regional Performance Summary</h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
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
                    className={`rounded-lg border p-2.5 text-left text-xs transition cursor-pointer ${
                      active
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    <div className="font-bold">{r.region}</div>
                    <div className="font-mono-num text-sm font-semibold mt-0.5">
                      {formatINRCompact(r.netSales)}
                    </div>
                    <div className="font-mono-num text-[11px] opacity-80 mt-0.5">
                      Margin {formatPct(r.profitMarginPct)} · COD {formatPct(r.codSharePct)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* State-wise Leaderboard Table */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <h3 className="mb-2.5 text-sm font-bold text-slate-900">
          State-Level Geographic Scorecard ({states.length} States & UTs)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2.5">State / UT</th>
                <th className="px-3 py-2.5">Region</th>
                <th className="px-3 py-2.5">Top Category</th>
                <th className="px-3 py-2.5 text-right">Orders</th>
                <th className="px-3 py-2.5 text-right">Net Sales</th>
                <th className="px-3 py-2.5 text-right">Net Profit</th>
                <th className="px-3 py-2.5 text-right">Margin %</th>
                <th className="px-3 py-2.5 text-right">AOV</th>
                <th className="px-3 py-2.5 text-right">Prime %</th>
                <th className="px-3 py-2.5 text-right">COD %</th>
                <th className="px-3 py-2.5 text-right">Return %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {states.map((s) => {
                const active = filters.state === s.state;
                return (
                  <tr
                    key={s.state}
                    onClick={() => onUpdateFilter({ state: active ? 'ALL' : s.state })}
                    className={`cursor-pointer transition ${
                      active ? 'bg-amber-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="px-3 py-2 font-semibold text-slate-900">{s.state}</td>
                    <td className="px-3 py-2 text-slate-600">{s.region}</td>
                    <td className="px-3 py-2 text-slate-700">{s.topCategory}</td>
                    <td className="px-3 py-2 text-right font-mono-num">{formatNumberIN(s.orders)}</td>
                    <td className="px-3 py-2 text-right font-mono-num font-semibold">
                      {formatINRCompact(s.netSales)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono-num text-emerald-700 font-semibold">
                      {formatINRCompact(s.profit)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono-num">{formatPct(s.profitMarginPct)}</td>
                    <td className="px-3 py-2 text-right font-mono-num">{formatINRExact(s.aov)}</td>
                    <td className="px-3 py-2 text-right font-mono-num">{formatPct(s.primeSharePct)}</td>
                    <td className="px-3 py-2 text-right font-mono-num">{formatPct(s.codSharePct)}</td>
                    <td className="px-3 py-2 text-right font-mono-num">{formatPct(s.returnRatePct)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
