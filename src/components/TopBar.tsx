import React from 'react';
import {
  Download,
  Landmark,
  Moon,
  Printer,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { BENCHMARK_INFO } from '../data/defaultPortfolio';
import { PortfolioSettings } from '../types/bond';

interface TopBarProps {
  settings: PortfolioSettings;
  theme: 'dark' | 'light';
  onUpdateSettings: (patch: Partial<PortfolioSettings>) => void;
  onToggleTheme: () => void;
  onExportCsv: () => void;
  onResetDefaults: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  settings,
  theme,
  onUpdateSettings,
  onToggleTheme,
  onExportCsv,
  onResetDefaults,
}) => {
  const handleNumericChange = (
    key: keyof PortfolioSettings,
    raw: string,
    min: number,
    max: number
  ) => {
    if (raw.trim() === '') return;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return;
    onUpdateSettings({ [key]: Math.min(max, Math.max(min, parsed)) });
  };

  return (
    <header className="z-30 border-b border-[#E5E2D9] bg-[#F8F7F4]/92 backdrop-blur-md lg:sticky lg:top-0 dark:border-[#1F2937] dark:bg-[#0B1120]/92">
      <div className="mx-auto max-w-[1440px] px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3.5 xl:flex-row xl:items-center xl:justify-between">
          {/* Brand & Title */}
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#D4AF37]/10 text-[#B8921F] dark:text-[#D4AF37]">
              <Landmark className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9A7A18] dark:text-[#D4AF37]">
                  Private Wealth · Fixed Income
                </span>
                <span className="hidden text-slate-300 dark:text-slate-700 sm:inline">|</span>
                <span className="num-tabular text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  基準 {BENCHMARK_INFO.asOfDate} · 10Y 美債 {BENCHMARK_INFO.us10YTreasuryYield.toFixed(2)}%
                </span>
              </div>
              <h1 className="mt-0.5 text-base font-bold leading-snug tracking-tight text-slate-900 dark:text-slate-50 sm:text-xl">
                美國投資級公司債 3 萬美元實戰配置與壓力測試儀表板
              </h1>
            </div>
          </div>

          {/* Global Controls & Action Toolbar */}
          <div className="no-print flex flex-wrap items-center gap-2.5">
            {/* Budget USD */}
            <label
              htmlFor="global-budget-usd"
              className="flex items-center gap-2 rounded-xl border border-[#E5E2D9] bg-white px-3 py-1.5 text-xs shadow-sm focus-within:border-[#D4AF37] dark:border-[#1F2937] dark:bg-[#111827]"
            >
              <span className="whitespace-nowrap font-medium text-slate-500 dark:text-slate-400">
                總預算 USD
              </span>
              <div className="flex items-center">
                <span className="num-tabular mr-0.5 text-slate-400">$</span>
                <input
                  id="global-budget-usd"
                  type="number"
                  min={2000}
                  max={5000000}
                  step={1000}
                  value={settings.budgetUSD}
                  onChange={(e) => handleNumericChange('budgetUSD', e.target.value, 0, 5000000)}
                  className="num-tabular w-20 bg-transparent text-right text-sm font-semibold text-slate-900 outline-none dark:text-slate-100"
                />
              </div>
            </label>

            {/* FX Rate TWD */}
            <label
              htmlFor="global-fx-rate"
              className="flex items-center gap-2 rounded-xl border border-[#E5E2D9] bg-white px-3 py-1.5 text-xs shadow-sm focus-within:border-[#D4AF37] dark:border-[#1F2937] dark:bg-[#111827]"
            >
              <span className="whitespace-nowrap font-medium text-slate-500 dark:text-slate-400">
                美元匯率
              </span>
              <input
                id="global-fx-rate"
                type="number"
                min={20}
                max={45}
                step={0.01}
                value={settings.fxRateTWD}
                onChange={(e) => handleNumericChange('fxRateTWD', e.target.value, 20, 45)}
                className="num-tabular w-16 bg-transparent text-right text-sm font-semibold text-slate-900 outline-none dark:text-slate-100"
              />
              <span className="text-[11px] text-slate-400">TWD</span>
            </label>

            {/* Buy Spread % */}
            <label
              htmlFor="global-buy-spread"
              className="hidden items-center gap-2 rounded-xl border border-[#E5E2D9] bg-white px-3 py-1.5 text-xs shadow-sm focus-within:border-[#D4AF37] dark:border-[#1F2937] dark:bg-[#111827] md:flex"
              title="國泰證券買進通路點差（預設 1.2%），用於攤提計算扣點差實拿年化殖利率"
            >
              <span className="whitespace-nowrap font-medium text-slate-500 dark:text-slate-400">
                買進點差
              </span>
              <input
                id="global-buy-spread"
                type="number"
                min={0}
                max={5}
                step={0.1}
                value={settings.buySpreadPct}
                onChange={(e) => handleNumericChange('buySpreadPct', e.target.value, 0, 5)}
                className="num-tabular w-12 bg-transparent text-right text-sm font-semibold text-slate-900 outline-none dark:text-slate-100"
              />
              <span className="text-[11px] text-slate-400">%</span>
            </label>

            <div className="hidden h-6 w-px bg-[#E5E2D9] dark:bg-[#1F2937] sm:block" />

            {/* Action Buttons */}
            <button
              id="btn-export-csv"
              type="button"
              onClick={onExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/12 px-3 py-1.5 text-xs font-semibold text-[#8E6F12] transition hover:bg-[#D4AF37]/20 dark:text-[#E6C86E] dark:hover:bg-[#D4AF37]/20"
            >
              <Download className="h-3.5 w-3.5" />
              <span>匯出 CSV</span>
            </button>

            <button
              id="btn-print-report"
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E2D9] bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 dark:border-[#1F2937] dark:bg-[#111827] dark:text-slate-200 dark:hover:border-slate-700 dark:hover:bg-[#162033]"
              title="列印或另存 PDF 報告"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">列印報告</span>
            </button>

            <button
              id="btn-reset-defaults"
              type="button"
              onClick={onResetDefaults}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E2D9] bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-amber-500/50 hover:text-amber-600 dark:border-[#1F2937] dark:bg-[#111827] dark:text-slate-300 dark:hover:border-amber-500/40 dark:hover:text-amber-400"
              title="重置為預設 $30,000 等權黃金最佳配置"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>重置預設</span>
            </button>

            <button
              id="btn-theme-toggle"
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? '切換至優雅瓷白淺色模式' : '切換至深邃私人銀行模式'}
              title={theme === 'dark' ? '切換至優雅瓷白淺色模式' : '切換至深邃私人銀行模式'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#E5E2D9] bg-white text-slate-700 transition hover:border-[#D4AF37]/60 hover:text-[#B8921F] dark:border-[#1F2937] dark:bg-[#111827] dark:text-[#D4AF37] dark:hover:border-[#D4AF37]/60"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
