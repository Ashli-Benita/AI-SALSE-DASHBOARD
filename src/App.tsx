import React, { useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  Package,
  Truck,
  MapPin,
  Table2,
  Sliders,
  Upload,
  Download,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldAlert,
  FileSpreadsheet,
  Presentation,
  ChevronLeft,
  ChevronRight,
  Minimize2,
} from 'lucide-react';
import { generateAmazonIndiaDataset } from './data/generateDataset';
import type { AmazonOrder, DashboardFilters, DashboardTab } from './types/dashboard';
import {
  computeCategoryMetrics,
  computeCityMetrics,
  computeCityTierMetrics,
  computeFulfillmentMetrics,
  computeKPIs,
  computeMonthlyTrend,
  computePaymentMetrics,
  computeProductMetrics,
  computeRegionMetrics,
  computeStateMetrics,
  computeStatusMetrics,
  DEFAULT_FILTERS,
  filterOrders,
  generateManagementInsights,
} from './utils/analytics';
import { exportOrdersToCSV, parseUploadedCSV } from './utils/csvHelper';
import { KPICards } from './components/KPICards';
import { FilterBar } from './components/FilterBar';
import { OverviewTab } from './components/OverviewTab';
import { ProductsTab } from './components/ProductsTab';
import { OrdersFulfillmentTab } from './components/OrdersFulfillmentTab';
import { GeographyTab } from './components/GeographyTab';
import { DecisionLabTab } from './components/DecisionLabTab';
import { DataExplorerTab } from './components/DataExplorerTab';
import { ExecutiveReportModal } from './components/ExecutiveReportModal';

const DEFAULT_ORDERS = generateAmazonIndiaDataset(3000);

export function App() {
  const [orders, setOrders] = useState<AmazonOrder[]>(DEFAULT_ORDERS);
  const [datasetName, setDatasetName] = useState<string>(
    'Synthetic Demo Dataset (3,000 Simulated Orders · FY 2025)'
  );
  const [isCustomDataset, setIsCustomDataset] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [filters, setFilters] = useState<DashboardFilters>(DEFAULT_FILTERS);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isPresentationMode, setIsPresentationMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const updateFilter = (patch: Partial<DashboardFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const availableStates = useMemo(() => {
    const base =
      filters.region === 'ALL'
        ? orders
        : orders.filter((o) => o.region === filters.region);
    return Array.from(new Set(base.map((o) => o.state))).sort();
  }, [orders, filters.region]);

  const availableCategories = useMemo(() => {
    return Array.from(new Set(orders.map((o) => o.category))).sort();
  }, [orders]);

  const filteredOrders = useMemo(
    () => filterOrders(orders, filters),
    [orders, filters]
  );

  const kpis = useMemo(() => computeKPIs(filteredOrders), [filteredOrders]);
  const monthlyTrend = useMemo(() => computeMonthlyTrend(filteredOrders), [filteredOrders]);
  const categories = useMemo(() => computeCategoryMetrics(filteredOrders), [filteredOrders]);
  const products = useMemo(() => computeProductMetrics(filteredOrders), [filteredOrders]);
  const statuses = useMemo(() => computeStatusMetrics(filteredOrders), [filteredOrders]);
  const payments = useMemo(() => computePaymentMetrics(filteredOrders), [filteredOrders]);
  const fulfillments = useMemo(() => computeFulfillmentMetrics(filteredOrders), [filteredOrders]);
  const states = useMemo(() => computeStateMetrics(filteredOrders), [filteredOrders]);
  const cities = useMemo(() => computeCityMetrics(filteredOrders), [filteredOrders]);
  const regions = useMemo(() => computeRegionMetrics(filteredOrders), [filteredOrders]);
  const cityTiers = useMemo(() => computeCityTierMetrics(filteredOrders), [filteredOrders]);
  const insights = useMemo(() => generateManagementInsights(filteredOrders), [filteredOrders]);

  const handleCSVUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsImporting(true);
    try {
      const { orders: parsed, warnings } = await parseUploadedCSV(file);
      setOrders(parsed);
      setDatasetName(`${file.name} (${parsed.length.toLocaleString('en-IN')} Orders)`);
      setIsCustomDataset(true);
      setFilters(DEFAULT_FILTERS);
      setUploadNotice({
        type: 'ok',
        text: `Loaded ${parsed.length.toLocaleString('en-IN')} rows from ${file.name}.${
          warnings.length ? ` ${warnings[0]}` : ''
        }`,
      });
    } catch (err) {
      setUploadNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to parse CSV file.',
      });
    } finally {
      setIsImporting(false);
      e.target.value = '';
    }
  };

  const handleResetDataset = () => {
    setOrders(DEFAULT_ORDERS);
    setDatasetName('Synthetic Demo Dataset (3,000 Simulated Orders · FY 2025)');
    setIsCustomDataset(false);
    setFilters(DEFAULT_FILTERS);
    setUploadNotice(null);
  };

  const tabs: { id: DashboardTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Executive Overview', icon: BarChart3 },
    { id: 'products', label: 'Products & Categories', icon: Package },
    { id: 'orders_fulfillment', label: 'Orders, Payments & Fulfillment', icon: Truck },
    { id: 'geography', label: 'Geographic Performance', icon: MapPin },
    { id: 'decision_lab', label: 'What-If Simulator & Lab', icon: Sliders },
    { id: 'explorer', label: 'Order Data Explorer', icon: Table2 },
  ];

  const activeTabIndex = tabs.findIndex((t) => t.id === activeTab);

  const stepPresentationTab = (dir: -1 | 1) => {
    const nextIdx = (activeTabIndex + dir + tabs.length) % tabs.length;
    setActiveTab(tabs[nextIdx].id);
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-slate-900 flex flex-col">
      <div className={`flex flex-1 flex-col ${isReportOpen ? 'print:hidden' : ''}`}>
      {/* Presentation Mode Floating Bar */}
      {isPresentationMode && (
        <div className="sticky top-0 z-40 border-b border-amber-500/40 bg-[#131921] px-4 py-2 text-white shadow-md print:hidden">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 text-xs">
              <span className="rounded bg-[#ff9900] px-2 py-0.5 font-bold text-slate-950">
                PRESENTATION
              </span>
              <span className="font-semibold">
                Slide {activeTabIndex + 1} of {tabs.length}: {tabs[activeTabIndex]?.label}
              </span>
              {!isCustomDataset && (
                <span className="hidden md:inline text-amber-300 text-[11px]">
                  · Synthetic Demo Data
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => stepPresentationTab(-1)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-600 bg-[#232f3e] px-2.5 py-1 text-xs hover:bg-slate-700 cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <button
                type="button"
                onClick={() => stepPresentationTab(1)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-600 bg-[#232f3e] px-2.5 py-1 text-xs hover:bg-slate-700 cursor-pointer"
              >
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsReportOpen(true)}
                className="inline-flex items-center gap-1 rounded-md bg-[#ff9900] px-2.5 py-1 text-xs font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer"
              >
                <FileSpreadsheet className="h-3.5 w-3.5" /> PDF Report
              </button>
              <button
                type="button"
                onClick={() => setIsPresentationMode(false)}
                className="inline-flex items-center gap-1 rounded-md border border-slate-600 bg-slate-800 px-2.5 py-1 text-xs text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                <Minimize2 className="h-3.5 w-3.5" /> Exit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Executive Amazon India Header */}
      {!isPresentationMode && (
      <header className="bg-[#131921] text-white border-b-2 border-[#ff9900] print:hidden">
        <div className="mx-auto max-w-[1440px] px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#ff9900] font-display text-sm font-extrabold text-slate-950 shadow-sm">
                BI
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                    Amazon India Business Intelligence Dashboard
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 border border-amber-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                    {isCustomDataset ? 'Custom CSV Dataset' : 'Synthetic Demo Data'}
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  Active Source: <span className="font-medium text-white">{datasetName}</span>
                </p>
              </div>
            </div>

            {/* Dataset CSV Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleCSVUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={isImporting}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#232f3e] border border-slate-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700 disabled:opacity-60 cursor-pointer transition"
              >
                {isImporting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#ff9900]" />
                ) : (
                  <Upload className="h-3.5 w-3.5 text-[#ff9900]" />
                )}
                {isImporting ? 'Importing...' : 'Import CSV'}
              </button>
              <button
                type="button"
                onClick={() => exportOrdersToCSV(orders, 'amazon_india_orders.csv')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#232f3e] border border-slate-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700 cursor-pointer transition"
              >
                <Download className="h-3.5 w-3.5 text-emerald-400" />
                Download Sample CSV
              </button>
              <button
                type="button"
                onClick={() => setIsReportOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#232f3e] border border-slate-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700 cursor-pointer transition"
              >
                <FileSpreadsheet className="h-3.5 w-3.5 text-sky-400" />
                Executive PDF Report
              </button>
              <button
                type="button"
                onClick={() => setIsPresentationMode(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#232f3e] border border-slate-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700 cursor-pointer transition"
              >
                <Presentation className="h-3.5 w-3.5 text-amber-300" />
                Present
              </button>
              {isCustomDataset && (
                <button
                  type="button"
                  onClick={handleResetDataset}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer transition"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Restore Sample
                </button>
              )}
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="mt-3 flex gap-1.5 overflow-x-auto pb-0.5" aria-label="Dashboard sections">
            {tabs.map((t) => {
              const Icon = t.icon;
              const isActive = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                    isActive
                      ? 'bg-[#ff9900] text-slate-950 shadow-xs'
                      : 'text-slate-300 hover:bg-[#232f3e] hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>
      )}

      {/* Synthetic / Educational Disclaimer Strip */}
      {!isCustomDataset && !isPresentationMode && (
        <div className="border-b border-amber-200 bg-amber-50/90 px-4 py-1.5 text-[11px] text-amber-900">
          <div className="mx-auto flex max-w-[1440px] items-center gap-2 sm:px-2">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span>
              <strong>Educational Demo Mode:</strong> The preloaded 3,000-order dataset is{' '}
              <strong>synthetically generated</strong> for student business analysis and does not represent actual Amazon India financial or operational performance.
            </span>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1440px] flex-1 space-y-4 px-4 py-4 sm:px-6">
        {uploadNotice && (
          <div
            className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-xs ${
              uploadNotice.type === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            <div className="flex items-center gap-2 font-medium">
              {uploadNotice.type === 'ok' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{uploadNotice.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setUploadNotice(null)}
              className="font-semibold underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Persistent Slicers (collapsed in Presentation Mode) */}
        {!isPresentationMode && (
          <FilterBar
            filters={filters}
            onChange={setFilters}
            availableStates={availableStates}
            availableCategories={availableCategories}
            totalCount={orders.length}
            filteredCount={filteredOrders.length}
          />
        )}

        {/* Executive KPI Strip */}
        <KPICards kpis={kpis} />

        {/* Empty State or Active Tab */}
        {filteredOrders.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-xs">
            <p className="text-sm font-bold text-slate-900">
              No orders match the current filter combination.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try clearing one or more slicers to inspect data.
            </p>
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset All Filters
            </button>
          </div>
        ) : (
          <>
            {activeTab === 'overview' && (
              <OverviewTab
                filters={filters}
                onUpdateFilter={updateFilter}
                monthlyTrend={monthlyTrend}
                categories={categories}
                statuses={statuses}
                payments={payments}
                fulfillments={fulfillments}
                regions={regions}
                insights={insights}
              />
            )}
            {activeTab === 'products' && (
              <ProductsTab
                filters={filters}
                onUpdateFilter={updateFilter}
                categories={categories}
                products={products}
              />
            )}
            {activeTab === 'orders_fulfillment' && (
              <OrdersFulfillmentTab
                orders={filteredOrders}
                filters={filters}
                onUpdateFilter={updateFilter}
                statuses={statuses}
                payments={payments}
                fulfillments={fulfillments}
              />
            )}
            {activeTab === 'geography' && (
              <GeographyTab
                filters={filters}
                onUpdateFilter={updateFilter}
                states={states}
                cities={cities}
                regions={regions}
                cityTiers={cityTiers}
              />
            )}
            {activeTab === 'decision_lab' && <DecisionLabTab orders={filteredOrders} />}
            {activeTab === 'explorer' && <DataExplorerTab orders={filteredOrders} />}
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white px-4 py-3 text-center text-[11px] text-slate-500 print:hidden">
        Amazon India Case Study BI Dashboard (Independent Educational Project — Not Affiliated with Amazon) · Synthetic Demo Data · Values in INR (₹)
      </footer>
      </div>

      <ExecutiveReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        datasetName={datasetName}
        isCustomDataset={isCustomDataset}
        filters={filters}
        kpis={kpis}
        categories={categories}
        payments={payments}
        fulfillments={fulfillments}
        states={states}
        insights={insights}
      />
    </div>
  );
}

export default App;
