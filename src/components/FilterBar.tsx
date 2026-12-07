import React from 'react';
import { Calendar, Filter, RotateCcw, Search, X } from 'lucide-react';
import type { DashboardFilters } from '../types/dashboard';
import { DEFAULT_FILTERS } from '../utils/analytics';

interface FilterBarProps {
  filters: DashboardFilters;
  onChange: (next: DashboardFilters) => void;
  availableStates: string[];
  availableCategories: string[];
  totalCount: number;
  filteredCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onChange,
  availableStates,
  availableCategories,
  totalCount,
  filteredCount,
}) => {
  const update = (patch: Partial<DashboardFilters>) => {
    onChange({ ...filters, ...patch });
  };

  const activeChips: { key: keyof DashboardFilters; label: string; value: string }[] = [];
  if (filters.quarter !== 'ALL') activeChips.push({ key: 'quarter', label: 'Quarter', value: filters.quarter });
  if (filters.region !== 'ALL') activeChips.push({ key: 'region', label: 'Region', value: filters.region });
  if (filters.state !== 'ALL') activeChips.push({ key: 'state', label: 'State', value: filters.state });
  if (filters.category !== 'ALL') activeChips.push({ key: 'category', label: 'Category', value: filters.category });
  if (filters.orderStatus !== 'ALL') activeChips.push({ key: 'orderStatus', label: 'Status', value: filters.orderStatus });
  if (filters.paymentMethod !== 'ALL') activeChips.push({ key: 'paymentMethod', label: 'Payment', value: filters.paymentMethod });
  if (filters.fulfillment !== 'ALL') activeChips.push({ key: 'fulfillment', label: 'Fulfillment', value: filters.fulfillment });
  if (filters.customerSegment !== 'ALL') activeChips.push({ key: 'customerSegment', label: 'Segment', value: filters.customerSegment });
  if (filters.cityTier !== 'ALL') activeChips.push({ key: 'cityTier', label: 'City Tier', value: filters.cityTier });
  if (filters.dateFrom) activeChips.push({ key: 'dateFrom', label: 'From', value: filters.dateFrom });
  if (filters.dateTo) activeChips.push({ key: 'dateTo', label: 'To', value: filters.dateTo });
  if (filters.searchQuery) activeChips.push({ key: 'searchQuery', label: 'Search', value: filters.searchQuery });

  const clearChip = (key: keyof DashboardFilters) => {
    if (key === 'dateFrom' || key === 'dateTo' || key === 'searchQuery') {
      update({ [key]: '' });
    } else {
      update({ [key]: 'ALL' });
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
      <div className="flex flex-col gap-2.5 pb-2.5 border-b border-slate-100 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-600">
          <Filter className="h-3.5 w-3.5 text-amber-500" />
          <span>Interactive Slicers</span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono-num text-[11px] font-semibold text-slate-700 normal-case">
            Showing {filteredCount.toLocaleString('en-IN')} of {totalCount.toLocaleString('en-IN')} orders
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 h-8 text-[11px] text-slate-600">
            <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <input
              type="date"
              aria-label="Date from"
              value={filters.dateFrom}
              onChange={(e) => update({ dateFrom: e.target.value })}
              className="bg-transparent text-xs text-slate-700 focus:outline-none w-[110px]"
            />
            <span className="text-slate-400">–</span>
            <input
              type="date"
              aria-label="Date to"
              value={filters.dateTo}
              onChange={(e) => update({ dateTo: e.target.value })}
              className="bg-transparent text-xs text-slate-700 focus:outline-none w-[110px]"
            />
          </div>

          <div className="relative w-full sm:w-52">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filters.searchQuery}
              onChange={(e) => update({ searchQuery: e.target.value })}
              placeholder="Search SKU, product, city..."
              className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-amber-500 focus:bg-white focus:outline-none"
            />
          </div>

          {activeChips.length > 0 && (
            <button
              type="button"
              onClick={() => onChange(DEFAULT_FILTERS)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset All
            </button>
          )}
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9">
        <select
          aria-label="Quarter filter"
          value={filters.quarter}
          onChange={(e) => update({ quarter: e.target.value })}
          className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-700 focus:border-amber-500 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Quarters</option>
          <option value="Q1">Q1 (Jan–Mar)</option>
          <option value="Q2">Q2 (Apr–Jun)</option>
          <option value="Q3">Q3 (Jul–Sep)</option>
          <option value="Q4">Q4 (Oct–Dec)</option>
        </select>

        <select
          aria-label="Region filter"
          value={filters.region}
          onChange={(e) => update({ region: e.target.value, state: 'ALL' })}
          className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-700 focus:border-amber-500 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Regions</option>
          <option value="North">North</option>
          <option value="South">South</option>
          <option value="West">West</option>
          <option value="East">East</option>
          <option value="Central">Central</option>
          <option value="North-East">North-East</option>
        </select>

        <select
          aria-label="State filter"
          value={filters.state}
          onChange={(e) => update({ state: e.target.value })}
          className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-700 focus:border-amber-500 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All States ({availableStates.length})</option>
          {availableStates.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <select
          aria-label="Category filter"
          value={filters.category}
          onChange={(e) => update({ category: e.target.value })}
          className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-700 focus:border-amber-500 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Categories</option>
          {availableCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          aria-label="Order Status filter"
          value={filters.orderStatus}
          onChange={(e) => update({ orderStatus: e.target.value })}
          className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-700 focus:border-amber-500 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Statuses</option>
          <option value="Delivered">Delivered</option>
          <option value="Shipped">Shipped</option>
          <option value="Pending">Pending</option>
          <option value="Returned">Returned</option>
          <option value="Cancelled">Cancelled</option>
        </select>

        <select
          aria-label="Payment Method filter"
          value={filters.paymentMethod}
          onChange={(e) => update({ paymentMethod: e.target.value })}
          className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-700 focus:border-amber-500 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Payments</option>
          <option value="UPI">UPI</option>
          <option value="Credit Card">Credit Card</option>
          <option value="Debit Card">Debit Card</option>
          <option value="Cash on Delivery">Cash on Delivery</option>
          <option value="Amazon Pay Wallet">Amazon Pay Wallet</option>
          <option value="Net Banking">Net Banking</option>
          <option value="EMI">EMI</option>
        </select>

        <select
          aria-label="Fulfillment filter"
          value={filters.fulfillment}
          onChange={(e) => update({ fulfillment: e.target.value })}
          className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-700 focus:border-amber-500 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Fulfillment</option>
          <option value="FBA (Prime)">FBA (Prime)</option>
          <option value="Easy Ship">Easy Ship</option>
          <option value="Seller Flex">Seller Flex</option>
          <option value="Self-Ship">Self-Ship</option>
        </select>

        <select
          aria-label="City Tier filter"
          value={filters.cityTier}
          onChange={(e) => update({ cityTier: e.target.value })}
          className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-700 focus:border-amber-500 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All City Tiers</option>
          <option value="Tier 1 (Metro)">Tier 1 (Metro)</option>
          <option value="Tier 2">Tier 2</option>
          <option value="Tier 3">Tier 3</option>
        </select>

        <select
          aria-label="Customer Segment filter"
          value={filters.customerSegment}
          onChange={(e) => update({ customerSegment: e.target.value })}
          className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-700 focus:border-amber-500 focus:bg-white focus:outline-none"
        >
          <option value="ALL">All Segments</option>
          <option value="Prime Member">Prime Member</option>
          <option value="Regular">Regular</option>
          <option value="Business (B2B)">Business (B2B)</option>
        </select>
      </div>

      {activeChips.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <span className="text-[11px] font-medium text-slate-400 mr-1">Active:</span>
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => clearChip(chip.key)}
              className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 hover:bg-amber-100 cursor-pointer"
            >
              <span className="text-amber-600">{chip.label}:</span>
              <span>{chip.value}</span>
              <X className="h-3 w-3" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
