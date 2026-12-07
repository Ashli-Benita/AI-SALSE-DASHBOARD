import React, { useMemo, useState } from 'react';
import rawIndiaMap from '@svg-maps/india';
import type { StateMetric } from '../types/dashboard';
import { formatINRCompact, formatNumberIN, formatPct } from '../utils/formatters';

interface SvgMapLocation {
  id: string;
  name: string;
  path: string;
}

interface SvgMapData {
  label: string;
  viewBox: string;
  locations: SvgMapLocation[];
}

const indiaMap = rawIndiaMap as unknown as SvgMapData;

export type GeoMapMetric = 'netSales' | 'profit' | 'orders' | 'codSharePct' | 'returnRatePct';

interface IndiaChoroplethMapProps {
  stateMetrics: StateMetric[];
  selectedState: string;
  onSelectState: (stateName: string) => void;
  metric: GeoMapMetric;
}

function interpolateAmberBlue(t: number, metric: GeoMapMetric): string {
  const clamped = Math.max(0, Math.min(1, t));
  if (metric === 'codSharePct' || metric === 'returnRatePct') {
    // Low (green/slate) -> High (rose/red)
    const r = Math.round(226 + (225 - 226) * clamped);
    const g = Math.round(232 + (29 - 232) * clamped);
    const b = Math.round(240 + (72 - 240) * clamped);
    return `rgb(${r}, ${g}, ${b})`;
  }
  if (metric === 'profit') {
    // Light mint -> deep emerald
    const r = Math.round(209 + (5 - 209) * clamped);
    const g = Math.round(250 + (150 - 250) * clamped);
    const b = Math.round(229 + (105 - 229) * clamped);
    return `rgb(${r}, ${g}, ${b})`;
  }
  // Default Sales/Orders: Warm cream -> Amazon Amber/Orange -> Deep Burnt Amber
  const r = Math.round(254 + (217 - 254) * clamped);
  const g = Math.round(243 + (119 - 243) * clamped);
  const b = Math.round(199 + (6 - 199) * clamped);
  return `rgb(${r}, ${g}, ${b})`;
}

export const IndiaChoroplethMap: React.FC<IndiaChoroplethMapProps> = ({
  stateMetrics,
  selectedState,
  onSelectState,
  metric,
}) => {
  const [hoveredState, setHoveredState] = useState<string | null>(null);

  const metricMap = useMemo(() => {
    const m = new Map<string, StateMetric>();
    for (const s of stateMetrics) {
      m.set(s.state.toLowerCase(), s);
    }
    return m;
  }, [stateMetrics]);

  const maxVal = useMemo(() => {
    let max = 0;
    for (const s of stateMetrics) {
      if (s[metric] > max) max = s[metric];
    }
    return max || 1;
  }, [stateMetrics, metric]);

  const activeHoverData = hoveredState ? metricMap.get(hoveredState.toLowerCase()) : null;

  return (
    <div className="relative flex flex-col items-center">
      <svg
        viewBox={indiaMap.viewBox}
        className="w-full max-w-[430px] h-auto select-none drop-shadow-xs"
        aria-label="India Geographic Performance Map"
      >
        {indiaMap.locations.map((loc) => {
          const data = metricMap.get(loc.name.toLowerCase());
          const isSelected =
            selectedState !== 'ALL' &&
            selectedState.toLowerCase() === loc.name.toLowerCase();
          const isHovered = hoveredState?.toLowerCase() === loc.name.toLowerCase();
          const fill = data
            ? interpolateAmberBlue(data[metric] / maxVal, metric)
            : '#f1f5f9';

          return (
            <path
              key={loc.id}
              d={loc.path}
              fill={fill}
              stroke={isSelected ? '#0f172a' : isHovered ? '#334155' : '#94a3b8'}
              strokeWidth={isSelected ? 2 : isHovered ? 1.4 : 0.65}
              className="cursor-pointer transition-all duration-150"
              onMouseEnter={() => setHoveredState(loc.name)}
              onMouseLeave={() => setHoveredState(null)}
              onClick={() => {
                if (data) {
                  onSelectState(isSelected ? 'ALL' : data.state);
                }
              }}
            >
              <title>
                {loc.name}
                {data
                  ? ` | Sales: ${formatINRCompact(data.netSales)} | Orders: ${data.orders}`
                  : ' | No orders in current filter'}
              </title>
            </path>
          );
        })}
      </svg>

      {/* Scale Legend */}
      <div className="mt-2 flex w-full max-w-[430px] items-center justify-between gap-2 text-[11px] text-slate-500">
        <span>Low</span>
        <div
          className="h-2 flex-1 rounded-full border border-slate-200"
          style={{
            background:
              metric === 'codSharePct' || metric === 'returnRatePct'
                ? 'linear-gradient(to right, rgb(226,232,240), rgb(225,29,72))'
                : metric === 'profit'
                ? 'linear-gradient(to right, rgb(209,250,229), rgb(5,150,105))'
                : 'linear-gradient(to right, rgb(254,243,199), rgb(217,119,6))',
          }}
        />
        <span className="font-mono-num">
          High (
          {metric === 'codSharePct' || metric === 'returnRatePct'
            ? formatPct(maxVal)
            : metric === 'orders'
            ? formatNumberIN(maxVal)
            : formatINRCompact(maxVal)}
          )
        </span>
      </div>

      {/* Hover Info Floating Card */}
      <div className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs min-h-[72px]">
        {activeHoverData ? (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-bold text-slate-900">
                {activeHoverData.state}{' '}
                <span className="font-normal text-slate-500">({activeHoverData.region})</span>
              </div>
              <div className="text-[11px] text-slate-500">
                Top Category: <span className="font-medium text-slate-700">{activeHoverData.topCategory}</span>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 font-mono-num text-right">
              <div>
                <div className="text-[10px] text-slate-400">Net Sales</div>
                <div className="font-bold text-slate-900">{formatINRCompact(activeHoverData.netSales)}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Profit</div>
                <div className="font-bold text-emerald-700">{formatINRCompact(activeHoverData.profit)}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">Orders / COD</div>
                <div className="font-semibold text-slate-800">
                  {formatNumberIN(activeHoverData.orders)} · {formatPct(activeHoverData.codSharePct)}
                </div>
              </div>
            </div>
          </div>
        ) : hoveredState ? (
          <div className="text-slate-500">
            <span className="font-semibold text-slate-700">{hoveredState}</span> — No matching orders in current filter slice.
          </div>
        ) : (
          <div className="text-slate-500">
            Hover over any Indian state to inspect state KPIs, or click a state to filter the entire dashboard.
          </div>
        )}
      </div>
    </div>
  );
};
