import React from 'react';
import {
  IndianRupee,
  TrendingUp,
  ShoppingBag,
  Receipt,
  Truck,
  Crown,
} from 'lucide-react';
import type { KPISummary } from '../types/dashboard';
import {
  formatINRCompact,
  formatINRExact,
  formatNumberIN,
  formatPct,
} from '../utils/formatters';

interface KPICardsProps {
  kpis: KPISummary;
}

export const KPICards: React.FC<KPICardsProps> = ({ kpis }) => {
  const cards = [
    {
      label: 'Net Sales (Revenue)',
      value: formatINRCompact(kpis.netSales),
      tooltip: formatINRExact(kpis.netSales),
      sub: `Gross ${formatINRCompact(kpis.grossSales)} · Avg Disc ${formatPct(kpis.avgDiscountPct)}`,
      badge: 'Top Line',
      badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
      icon: IndianRupee,
      iconBg: 'bg-amber-500/10 text-amber-600',
      accent: 'border-t-amber-500',
    },
    {
      label: 'Net Profit & Margin',
      value: formatINRCompact(kpis.totalProfit),
      tooltip: formatINRExact(kpis.totalProfit),
      sub: `${formatPct(kpis.profitMarginPct)} blended net margin`,
      badge: kpis.profitMarginPct >= 20 ? 'Healthy' : 'Monitor',
      badgeColor:
        kpis.profitMarginPct >= 20
          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
          : 'bg-amber-50 text-amber-700 border-amber-200',
      icon: TrendingUp,
      iconBg: 'bg-emerald-500/10 text-emerald-600',
      accent: 'border-t-emerald-500',
    },
    {
      label: 'Total Orders & Units',
      value: formatNumberIN(kpis.totalOrders),
      tooltip: `${formatNumberIN(kpis.totalOrders)} orders / ${formatNumberIN(kpis.totalUnits)} units`,
      sub: `${formatNumberIN(kpis.totalUnits)} units sold · ${formatNumberIN(kpis.deliveredOrders)} delivered`,
      badge: 'Volume',
      badgeColor: 'bg-sky-50 text-sky-700 border-sky-200',
      icon: ShoppingBag,
      iconBg: 'bg-sky-500/10 text-sky-600',
      accent: 'border-t-sky-500',
    },
    {
      label: 'Avg Order Value (AOV)',
      value: formatINRExact(kpis.avgOrderValue),
      tooltip: `Average non-cancelled order value`,
      sub: `Per fulfilled / active transaction`,
      badge: 'Basket Size',
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      icon: Receipt,
      iconBg: 'bg-indigo-500/10 text-indigo-600',
      accent: 'border-t-indigo-500',
    },
    {
      label: 'Delivery & SLA Health',
      value: formatPct(kpis.deliverySuccessRate),
      tooltip: `Delivery success rate across filtered orders`,
      sub: `SLA Met ${formatPct(kpis.slaCompliancePct)} · Avg ${kpis.avgDeliveryDays.toFixed(1)}d`,
      badge: `Ret ${formatPct(kpis.returnRate)} | Canc ${formatPct(kpis.cancellationRate)}`,
      badgeColor:
        kpis.returnRate + kpis.cancellationRate > 16
          ? 'bg-rose-50 text-rose-700 border-rose-200'
          : 'bg-slate-100 text-slate-700 border-slate-200',
      icon: Truck,
      iconBg: 'bg-teal-500/10 text-teal-600',
      accent: 'border-t-teal-500',
    },
    {
      label: 'Prime Share & Rating',
      value: formatPct(kpis.primeSharePct),
      tooltip: `Share of orders from Prime / FBA Prime`,
      sub: `Avg Customer Rating: ${kpis.avgRating.toFixed(2)} ★ / 5.0`,
      badge: 'Loyalty',
      badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
      icon: Crown,
      iconBg: 'bg-blue-500/10 text-blue-600',
      accent: 'border-t-blue-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <div
            key={c.label}
            title={c.tooltip}
            className={`group relative rounded-xl border border-slate-200/90 border-t-3 ${c.accent} bg-white p-4 shadow-xs transition-all hover:shadow-md`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {c.label}
              </span>
              <div className={`rounded-lg p-1.5 ${c.iconBg}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-2 font-mono-num text-2xl font-bold tracking-tight text-slate-900">
              {c.value}
            </div>
            <div className="mt-1.5 text-xs text-slate-500 line-clamp-1">
              {c.sub}
            </div>
            <div className="mt-2.5">
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${c.badgeColor}`}
              >
                {c.badge}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
