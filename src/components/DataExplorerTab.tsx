import React, { useMemo, useState } from 'react';
import { ArrowUpDown, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import type { AmazonOrder } from '../types/dashboard';
import { formatINRExact, formatPct } from '../utils/formatters';
import { exportOrdersToCSV } from '../utils/csvHelper';

interface DataExplorerTabProps {
  orders: AmazonOrder[];
}

type OrderSortKey = 'orderDate' | 'netSales' | 'profit' | 'deliveryDays' | 'customerRating';

const STATUS_BADGE: Record<string, string> = {
  Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Shipped: 'bg-sky-50 text-sky-700 border-sky-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Returned: 'bg-orange-50 text-orange-700 border-orange-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
};

export const DataExplorerTab: React.FC<DataExplorerTabProps> = ({ orders }) => {
  const [sortKey, setSortKey] = useState<OrderSortKey>('orderDate');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 25;

  const sorted = useMemo(() => {
    return [...orders].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'orderDate') {
        cmp = a.orderDate.localeCompare(b.orderDate);
      } else {
        cmp = a[sortKey] - b[sortKey];
      }
      return sortAsc ? cmp : -cmp;
    });
  }, [orders, sortKey, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const rows = sorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSort = (key: OrderSortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else {
      setSortKey(key);
      setSortAsc(false);
    }
    setPage(1);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            Transaction-Level Order Explorer ({orders.length.toLocaleString('en-IN')} matching records)
          </h3>
          <p className="text-xs text-slate-500">
            Inspect raw order records, fulfillment SLAs, payment methods, and net profit calculations
          </p>
        </div>

        <button
          type="button"
          onClick={() => exportOrdersToCSV(sorted, 'amazon_india_filtered_orders.csv')}
          disabled={orders.length === 0}
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5 text-amber-400" />
          Export Filtered CSV
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-2.5 py-2.5">Order ID</th>
              <th className="px-2.5 py-2.5">
                <button type="button" onClick={() => toggleSort('orderDate')} className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900">
                  Date <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-2.5 py-2.5">Product & Category</th>
              <th className="px-2.5 py-2.5">Location</th>
              <th className="px-2.5 py-2.5">Status</th>
              <th className="px-2.5 py-2.5">Payment</th>
              <th className="px-2.5 py-2.5">Fulfillment</th>
              <th className="px-2.5 py-2.5 text-right">Qty</th>
              <th className="px-2.5 py-2.5 text-right">
                <button type="button" onClick={() => toggleSort('netSales')} className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900">
                  Net Sales <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-2.5 py-2.5 text-right">
                <button type="button" onClick={() => toggleSort('profit')} className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900">
                  Profit <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
              <th className="px-2.5 py-2.5 text-right">
                <button type="button" onClick={() => toggleSort('deliveryDays')} className="inline-flex items-center gap-1 cursor-pointer hover:text-slate-900">
                  SLA <ArrowUpDown className="h-3 w-3" />
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((o) => (
              <tr key={o.orderId} className="hover:bg-slate-50">
                <td className="px-2.5 py-2 font-mono-num font-medium text-slate-800 whitespace-nowrap">
                  {o.orderId}
                </td>
                <td className="px-2.5 py-2 font-mono-num text-slate-600 whitespace-nowrap">
                  {o.orderDate}
                </td>
                <td className="px-2.5 py-2 max-w-[240px]">
                  <div className="truncate font-medium text-slate-900" title={o.productName}>
                    {o.productName}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {o.category} · {o.brand}
                  </div>
                </td>
                <td className="px-2.5 py-2 whitespace-nowrap">
                  <div className="text-slate-800">{o.city}</div>
                  <div className="text-[11px] text-slate-400">{o.state}</div>
                </td>
                <td className="px-2.5 py-2 whitespace-nowrap">
                  <span
                    className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                      STATUS_BADGE[o.orderStatus] ?? 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {o.orderStatus}
                  </span>
                </td>
                <td className="px-2.5 py-2 whitespace-nowrap text-slate-700">{o.paymentMethod}</td>
                <td className="px-2.5 py-2 whitespace-nowrap text-slate-700">{o.fulfillment}</td>
                <td className="px-2.5 py-2 text-right font-mono-num">{o.quantity}</td>
                <td className="px-2.5 py-2 text-right font-mono-num font-semibold text-slate-900">
                  {formatINRExact(o.netSales)}
                </td>
                <td
                  className={`px-2.5 py-2 text-right font-mono-num font-semibold ${
                    o.profit >= 0 ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {formatINRExact(o.profit)}
                  <div className="text-[10px] font-normal text-slate-400">
                    {formatPct(o.profitMarginPct)}
                  </div>
                </td>
                <td className="px-2.5 py-2 text-right font-mono-num whitespace-nowrap">
                  <span>{o.deliveryDays}d</span>
                  <span
                    className={`ml-1 text-[10px] font-semibold ${
                      o.slaMet ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {o.slaMet ? '✓' : '!'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
        <div>
          Page <span className="font-semibold text-slate-900">{safePage}</span> of{' '}
          <span className="font-semibold text-slate-900">{totalPages}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 px-2.5 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Prev
          </button>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 px-2.5 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
          >
            Next <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
