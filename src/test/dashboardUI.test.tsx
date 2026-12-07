import '@testing-library/jest-dom/vitest';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../App';

describe('Amazon India Dashboard Interactive UI Integration', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders synthetic demo disclosure, KPIs, and switches across all 6 tabs', () => {
    render(<App />);

    // Verify synthetic/demo disclosure
    expect(screen.getByText(/Educational Demo Mode/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Synthetic Demo Data/i).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/Showing 3,000 of 3,000 orders/i)).toBeInTheDocument();

    // Executive Overview
    expect(screen.getByText(/Monthly Sales, Profit & Margin Trajectory/i)).toBeInTheDocument();
    expect(screen.getByText(/Executive Decision Support & Visual Insights/i)).toBeInTheDocument();

    // Products & Categories Tab
    fireEvent.click(screen.getByRole('button', { name: /Products & Categories/i }));
    expect(screen.getByText(/Category Profitability Scorecard/i)).toBeInTheDocument();
    expect(screen.getByText(/Product SKU Performance Leaderboard/i)).toBeInTheDocument();

    // Orders, Payments & Fulfillment Tab
    fireEvent.click(screen.getByRole('button', { name: /Orders, Payments & Fulfillment/i }));
    expect(screen.getByText(/Payment Instrument Scorecard/i)).toBeInTheDocument();
    expect(screen.getByText(/Order Lifecycle Status Breakdown/i)).toBeInTheDocument();

    // Geographic Performance Tab & India Map state click
    fireEvent.click(screen.getByRole('button', { name: /Geographic Performance/i }));
    expect(screen.getByText(/India State-Level Performance Map/i)).toBeInTheDocument();
    const mapSvg = screen.getByLabelText(/India Geographic Performance Map/i);
    expect(mapSvg).toBeInTheDocument();

    // Click Maharashtra state directly on the India Choropleth SVG Map
    const paths = mapSvg.querySelectorAll('path');
    expect(paths.length).toBe(36);
    const mhPath = Array.from(paths).find((p) =>
      p.textContent?.includes('Maharashtra')
    );
    expect(mhPath).toBeTruthy();
    fireEvent.click(mhPath!);
    expect(screen.getByText(/State:/i)).toBeInTheDocument();
    expect(screen.queryByText(/Showing 3,000 of 3,000 orders/i)).not.toBeInTheDocument();

    // Reset Filters
    fireEvent.click(screen.getByRole('button', { name: /Reset All/i }));
    expect(screen.getByText(/Showing 3,000 of 3,000 orders/i)).toBeInTheDocument();

    // Order Data Explorer Tab
    fireEvent.click(screen.getByRole('button', { name: /Order Data Explorer/i }));
    expect(screen.getByText(/Transaction-Level Order Explorer/i)).toBeInTheDocument();
  });

  it('supports What-If Simulator presets, sliders, Student Decision Lab questions, and brief export', async () => {
    const createObjectUrlSpy = vi.fn(() => 'blob:mock-url');
    const revokeObjectUrlSpy = vi.fn();
    globalThis.URL.createObjectURL = createObjectUrlSpy;
    globalThis.URL.revokeObjectURL = revokeObjectUrlSpy;
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText: writeTextMock } });

    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /What-If Simulator & Lab/i }));

    expect(screen.getByText(/What-If Profit Simulator & Management Decision Lab/i)).toBeInTheDocument();
    expect(screen.getByText(/What-If Simulation Model Assumptions/i)).toBeInTheDocument();

    // Test preset button & range slider adjustment
    fireEvent.click(screen.getByRole('button', { name: /Festive Margin Guard/i }));
    expect(screen.getByText(/-2\.0 pp/i)).toBeInTheDocument();

    const sliders = screen.getAllByRole('slider');
    expect(sliders.length).toBeGreaterThanOrEqual(4);
    fireEvent.change(sliders[0], { target: { value: '70' } });
    // Both the slider readout and the live Management Brief reflect 70%
    expect(screen.getAllByText(/70%/i).length).toBeGreaterThanOrEqual(2);

    // Test Student Data Verification Lab question interaction
    expect(screen.getByText(/0 \/ 4 Verified/i)).toBeInTheDocument();
    const beautyBtns = screen.getAllByRole('button', { name: 'Beauty & Personal Care' });
    fireEvent.click(beautyBtns[0]);
    expect(screen.getByText(/1 \/ 4 Verified/i)).toBeInTheDocument();

    // Test Copy and Export Brief
    fireEvent.click(screen.getByRole('button', { name: /^Copy$/i }));
    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledTimes(1);
    });

    fireEvent.click(screen.getByRole('button', { name: /Export \.md/i }));
    expect(createObjectUrlSpy).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
  });

  it('handles global filters, empty search state, CSV download, and invalid/valid CSV upload', async () => {
    const createObjectUrlSpy = vi.fn(() => 'blob:mock-url');
    const revokeObjectUrlSpy = vi.fn();
    globalThis.URL.createObjectURL = createObjectUrlSpy;
    globalThis.URL.revokeObjectURL = revokeObjectUrlSpy;
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const { container } = render(<App />);

    // Test Download Sample CSV
    fireEvent.click(screen.getByRole('button', { name: /Download Sample CSV/i }));
    expect(createObjectUrlSpy).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);

    // Test empty filter state via Search
    const searchInput = screen.getByPlaceholderText(/Search SKU, product, city/i);
    fireEvent.change(searchInput, { target: { value: 'ZZZ_UNMATCHED_999' } });
    expect(screen.getByText(/No orders match the current filter combination/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Reset All Filters/i }));
    expect(screen.getByText(/Showing 3,000 of 3,000 orders/i)).toBeInTheDocument();

    // Test invalid CSV upload
    const fileInput = container.querySelector('input[type="file"]') as HTMLInputElement;
    const badFile = new File(['alpha,beta\n1,2'], 'bad.csv', { type: 'text/csv' });
    fireEvent.change(fileInput, { target: { files: [badFile] } });
    await waitFor(() => {
      expect(screen.getByText(/Unrecognized CSV columns/i)).toBeInTheDocument();
    });

    // Test valid CSV upload & restore
    const goodCsv = [
      'Order ID,Order Date,Product Name,Category,Quantity,Net Sales (INR),Profit (INR),Order Status,Payment Method,Fulfillment,State,City',
      'TEST-1,2025-11-01,Test Phone,Electronics,1,15000,3000,Delivered,UPI,FBA,Maharashtra,Mumbai',
    ].join('\n');
    const goodFile = new File([goodCsv], 'student_data.csv', { type: 'text/csv' });
    fireEvent.change(fileInput, { target: { files: [goodFile] } });
    await waitFor(() => {
      expect(screen.getByText(/Loaded 1 rows from student_data\.csv/i)).toBeInTheDocument();
      expect(screen.getByText(/Showing 1 of 1 orders/i)).toBeInTheDocument();
    });

    // Restore sample dataset
    fireEvent.click(screen.getByRole('button', { name: /Restore Sample/i }));
    expect(screen.getByText(/Showing 3,000 of 3,000 orders/i)).toBeInTheDocument();
  });

  it('supports Presentation Mode navigation and Printable Executive PDF Report modal', () => {
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});
    render(<App />);

    // Enter Presentation Mode
    fireEvent.click(screen.getByRole('button', { name: /Present/i }));
    expect(screen.getByText(/Slide 1 of 6: Executive Overview/i)).toBeInTheDocument();

    // Advance slide
    fireEvent.click(screen.getByRole('button', { name: /Next/i }));
    expect(screen.getByText(/Slide 2 of 6: Products & Categories/i)).toBeInTheDocument();

    // Open PDF Report from Presentation Bar
    fireEvent.click(screen.getByRole('button', { name: /PDF Report/i }));
    expect(screen.getByRole('dialog', { name: /Printable Executive Report/i })).toBeInTheDocument();
    expect(screen.getByText(/1\. Executive KPI Scorecard/i)).toBeInTheDocument();

    // Trigger Print / Save as PDF
    fireEvent.click(screen.getByRole('button', { name: /Print \/ Save as PDF/i }));
    expect(printSpy).toHaveBeenCalledTimes(1);

    // Close modal & Exit presentation mode
    fireEvent.click(screen.getByRole('button', { name: /Close report preview/i }));
    expect(screen.queryByRole('dialog', { name: /Printable Executive Report/i })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Exit/i }));
    expect(screen.getByText(/Showing 3,000 of 3,000 orders/i)).toBeInTheDocument();
  });
});
