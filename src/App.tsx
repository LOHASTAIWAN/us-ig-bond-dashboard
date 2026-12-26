import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { CashflowAndStructure } from './components/CashflowAndStructure';
import { ChecklistAndRules } from './components/ChecklistAndRules';
import { KpiGrid } from './components/KpiGrid';
import { PortfolioTable } from './components/PortfolioTable';
import { StressTestSimulator } from './components/StressTestSimulator';
import { TopBar } from './components/TopBar';
import {
  BENCHMARK_INFO,
  DEFAULT_BONDS,
  DEFAULT_SETTINGS,
} from './data/defaultPortfolio';
import { BondItem, PersistedState, PortfolioSettings } from './types/bond';
import { computePortfolioSummary, computeStressTest } from './utils/calculations';
import { exportPortfolioCsv } from './utils/exportCsv';

const STORAGE_KEY = 'us-ig-bond-30k-dashboard-v1';

function cloneDefaultState(): PersistedState {
  return {
    settings: { ...DEFAULT_SETTINGS },
    bonds: DEFAULT_BONDS.map((b) => ({ ...b, couponMonths: [...b.couponMonths] })),
    checkedIds: [],
    theme: 'dark',
    useConvexity: true,
  };
}

function loadInitialState(): PersistedState {
  const fallback = cloneDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;

    const mergedSettings: PortfolioSettings = {
      budgetUSD: Number.isFinite(parsed.settings?.budgetUSD)
        ? Number(parsed.settings?.budgetUSD)
        : fallback.settings.budgetUSD,
      fxRateTWD: Number.isFinite(parsed.settings?.fxRateTWD)
        ? Number(parsed.settings?.fxRateTWD)
        : fallback.settings.fxRateTWD,
      buySpreadPct: Number.isFinite(parsed.settings?.buySpreadPct)
        ? Number(parsed.settings?.buySpreadPct)
        : fallback.settings.buySpreadPct,
      sellSpreadPct: Number.isFinite(parsed.settings?.sellSpreadPct)
        ? Number(parsed.settings?.sellSpreadPct)
        : fallback.settings.sellSpreadPct,
      rateShiftBps: Number.isFinite(parsed.settings?.rateShiftBps)
        ? Number(parsed.settings?.rateShiftBps)
        : fallback.settings.rateShiftBps,
      holdingYearsBeforeSell: Number.isFinite(parsed.settings?.holdingYearsBeforeSell)
        ? Number(parsed.settings?.holdingYearsBeforeSell)
        : fallback.settings.holdingYearsBeforeSell,
    };

    const storedBondMap = new Map<string, Partial<BondItem>>();
    if (Array.isArray(parsed.bonds)) {
      for (const b of parsed.bonds) {
        if (b && typeof b.id === 'string') {
          storedBondMap.set(b.id, b);
        }
      }
    }

    // Always anchor immutable baseline bond fields to DEFAULT_BONDS, restoring only editable faceValue & userAskPrice
    const mergedBonds: BondItem[] = fallback.bonds.map((base) => {
      const saved = storedBondMap.get(base.id);
      if (!saved) return base;
      return {
        ...base,
        faceValue:
          typeof saved.faceValue === 'number' && Number.isFinite(saved.faceValue)
            ? Math.max(0, saved.faceValue)
            : base.faceValue,
        userAskPrice:
          typeof saved.userAskPrice === 'number' && Number.isFinite(saved.userAskPrice)
            ? Math.min(150, Math.max(40, saved.userAskPrice))
            : base.userAskPrice,
      };
    });

    return {
      settings: mergedSettings,
      bonds: mergedBonds,
      checkedIds: Array.isArray(parsed.checkedIds)
        ? parsed.checkedIds.filter((id): id is string => typeof id === 'string')
        : [],
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      useConvexity: typeof parsed.useConvexity === 'boolean' ? parsed.useConvexity : true,
    };
  } catch {
    return fallback;
  }
}

export const App: React.FC = () => {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedIsin, setCopiedIsin] = useState<string | null>(null);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  // Persist user customizations to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota / privacy mode errors gracefully
    }
  }, [state]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showToast = (msg: string) => setToastMessage(msg);

  const summary = useMemo(
    () => computePortfolioSummary(state.bonds, state.settings),
    [state.bonds, state.settings]
  );

  const stress = useMemo(
    () => computeStressTest(state.bonds, state.settings, summary, state.useConvexity),
    [state.bonds, state.settings, summary, state.useConvexity]
  );

  const handleUpdateSettings = (patch: Partial<PortfolioSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleUpdateBond = (
    id: string,
    patch: { faceValue?: number; userAskPrice?: number }
  ) => {
    setState((prev) => ({
      ...prev,
      bonds: prev.bonds.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  };

  const handleEqualWeight = () => {
    setState((prev) => ({
      ...prev,
      bonds: prev.bonds.map((b) => ({ ...b, faceValue: 6000 })),
    }));
    showToast('已套用 5 檔等權 $6,000 面額配置（總面額 $30,000）');
  };

  const handleToggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleToggleCheck = (id: string) => {
    setState((prev) => {
      const exists = prev.checkedIds.includes(id);
      return {
        ...prev,
        checkedIds: exists
          ? prev.checkedIds.filter((item) => item !== id)
          : [...prev.checkedIds, id],
      };
    });
  };

  const handleSetAllChecks = (checked: boolean) => {
    setState((prev) => ({
      ...prev,
      checkedIds: checked
        ? ['check-fx-account', 'check-finra-trace', 'check-holidays-batch', 'check-sell-rules']
        : [],
    }));
  };

  const handleCopyIsin = async (isin: string, ticker: string) => {
    try {
      await navigator.clipboard.writeText(isin);
    } catch {
      const el = document.createElement('textarea');
      el.value = isin;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedIsin(isin);
    showToast(`已複製 ${ticker} ISIN：${isin}`);
    window.setTimeout(() => {
      setCopiedIsin((curr) => (curr === isin ? null : curr));
    }, 1800);
  };

  const handleExportCsv = () => {
    exportPortfolioCsv(summary, state.settings, stress);
    showToast('已匯出 UTF-8 試算表 CSV 檔案');
  };

  const handleResetDefaults = () => {
    setState((prev) => ({
      ...cloneDefaultState(),
      theme: prev.theme,
    }));
    showToast('已重置為預設 $30,000 等權黃金最佳配置');
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-slate-900 transition-colors dark:bg-[#0B1120] dark:text-slate-100">
      <TopBar
        settings={state.settings}
        theme={state.theme}
        onUpdateSettings={handleUpdateSettings}
        onToggleTheme={handleToggleTheme}
        onExportCsv={handleExportCsv}
        onResetDefaults={handleResetDefaults}
      />

      <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Module 1: 6 Core KPI Cards */}
        <KpiGrid summary={summary} settings={state.settings} />

        {/* Module 2: 5-Bond Interactive Live Calculator */}
        <PortfolioTable
          summary={summary}
          onUpdateBond={handleUpdateBond}
          onEqualWeight={handleEqualWeight}
          onCopyIsin={handleCopyIsin}
          copiedIsin={copiedIsin}
        />

        {/* Module 3: 1-12 Month Cashflow & Structural Visualization */}
        <CashflowAndStructure
          summary={summary}
          settings={state.settings}
          theme={state.theme}
        />

        {/* Module 4: Rate Stress Test Simulator */}
        <StressTestSimulator
          settings={state.settings}
          stress={stress}
          onUpdateSettings={handleUpdateSettings}
          onToggleConvexity={() =>
            setState((prev) => ({ ...prev, useConvexity: !prev.useConvexity }))
          }
        />

        {/* Module 5: Pre-Order Checklist & Contract Quick Reference */}
        <ChecklistAndRules
          checkedIds={state.checkedIds}
          onToggleCheck={handleToggleCheck}
          onSetAllChecks={handleSetAllChecks}
        />

        {/* Footer Disclaimer */}
        <footer className="border-t border-[#E5E2D9] pb-6 pt-5 text-xs text-slate-500 dark:border-[#1F2937] dark:text-slate-400">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="leading-relaxed">
              本工具僅供個人債券配置試算與交易紀律檢核，不構成投資建議；實際成交價、前手息與 YTM 均以國泰證券成交買賣報告書為準。
            </p>
            <p className="num-tabular shrink-0 text-[11px] text-slate-400">
              基準日：{BENCHMARK_INFO.asOfDate} · 10Y US Treasury {BENCHMARK_INFO.us10YTreasuryYield.toFixed(2)}%
            </p>
          </div>
        </footer>
      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl border border-[#D4AF37]/50 bg-[#111827] px-4 py-2.5 text-xs font-semibold text-white shadow-2xl"
        >
          <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default App;
