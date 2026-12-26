import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Clock3,
  Coins,
  Percent,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { BENCHMARK_INFO } from '../data/defaultPortfolio';
import { PortfolioSettings, PortfolioSummary } from '../types/bond';
import { formatPct, formatTWD, formatUSD } from '../utils/calculations';

interface KpiGridProps {
  summary: PortfolioSummary;
  settings: PortfolioSettings;
}

export const KpiGrid: React.FC<KpiGridProps> = ({ summary, settings }) => {
  const budgetRatio =
    settings.budgetUSD > 0
      ? Math.min(100, (summary.totalCleanCost / settings.budgetUSD) * 100)
      : 0;
  const avgCleanPrice =
    summary.totalFaceValue > 0
      ? (summary.totalCleanCost / summary.totalFaceValue) * 100
      : 0;
  const spreadVs10Y = Math.round((summary.weightedYtw - BENCHMARK_INFO.us10YTreasuryYield) * 100);
  const durationMarkerPct = Math.min(100, Math.max(0, (summary.weightedDuration / 12) * 100));
  const inSweetSpot = summary.weightedDuration >= 5 && summary.weightedDuration <= 8;

  const bufferBadge =
    summary.bufferStatus === 'overspent'
      ? {
          text: `超支 ${formatUSD(Math.abs(summary.remainingBuffer))}`,
          cls: 'border-[#EF4444]/40 bg-[#EF4444]/12 text-[#DC2626] dark:text-[#F87171]',
          bar: 'bg-[#EF4444]',
          warning: '已超過總預算上限，請調降面額或提高總預算',
        }
      : summary.bufferStatus === 'low'
        ? {
            text: `交割前手息緩衝偏低 (${formatUSD(summary.remainingBuffer)})`,
            cls: 'border-[#F59E0B]/40 bg-[#F59E0B]/12 text-[#B45309] dark:text-[#FBBF24]',
            bar: 'bg-[#F59E0B]',
            warning: '低於 $350 安全緩衝，買進時須留意前手息墊款',
          }
        : {
            text: `剩餘緩衝金 ${formatUSD(summary.remainingBuffer)}`,
            cls: 'border-[#10B981]/35 bg-[#10B981]/10 text-[#047857] dark:text-[#34D399]',
            bar: 'bg-[#D4AF37]',
            warning: null,
          };

  return (
    <section aria-label="投資組合核心關鍵指標" className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {/* KPI 1: Face Value vs Clean Cost */}
      <article className="pw-card pw-card-hover flex flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
              總買入面額 vs. 預估淨價成本
            </span>
            <Wallet className="h-4 w-4 text-[#B8921F] dark:text-[#D4AF37]" />
          </div>

          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <div className="num-tabular text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-[26px]">
              {formatUSD(summary.totalFaceValue, 0)}
            </div>
            <div className="num-tabular text-sm font-semibold text-slate-600 dark:text-slate-300">
              淨價成本 {formatUSD(summary.totalCleanCost)}
            </div>
          </div>

          {/* Budget Utilization Bar */}
          <div className="mt-3">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-300 ${bufferBadge.bar}`}
                style={{ width: `${budgetRatio}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mt-3.5 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`num-tabular inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${bufferBadge.cls}`}
            >
              {summary.bufferStatus !== 'healthy' && <AlertTriangle className="h-3 w-3 shrink-0" />}
              {bufferBadge.text}
            </span>
            <span className="num-tabular text-[11px] text-slate-500 dark:text-slate-400">
              資金運用 {budgetRatio.toFixed(1)}%
            </span>
          </div>
          {bufferBadge.warning && (
            <p className="text-[11px] text-amber-700 dark:text-amber-300">{bufferBadge.warning}</p>
          )}
        </div>
      </article>

      {/* KPI 2: Annual Tax-Free USD Coupon */}
      <article className="pw-card pw-card-hover flex flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
              全年免美稅美元配息
            </span>
            <Coins className="h-4 w-4 text-[#10B981]" />
          </div>

          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <div className="num-tabular text-2xl font-bold tracking-tight text-[#059669] dark:text-[#10B981] sm:text-[26px]">
              {formatUSD(summary.totalAnnualCoupon)}
            </div>
            <div className="num-tabular text-sm font-semibold text-slate-700 dark:text-slate-200">
              {formatTWD(summary.totalAnnualCouponTWD)}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E2D9]/80 pt-3 text-xs dark:border-[#1F2937]">
          <span className="text-slate-500 dark:text-slate-400">
            月均{' '}
            <strong className="num-tabular font-semibold text-slate-800 dark:text-slate-100">
              {formatUSD(summary.monthlyAvgCouponUSD)}
            </strong>{' '}
            <span className="num-tabular text-slate-400">
              ({formatTWD(summary.monthlyAvgCouponTWD)})
            </span>
          </span>
          <span className="rounded-md bg-[#10B981]/10 px-2 py-0.5 text-[11px] font-medium text-[#047857] dark:text-[#34D399]">
            免扣 30% 美稅
          </span>
        </div>
      </article>

      {/* KPI 3: Weighted YTW & Net Spread-Adjusted Yield */}
      <article className="pw-card pw-card-hover flex flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
              加權殖利率 YTW ＆ 扣點差實拿年化
            </span>
            <Percent className="h-4 w-4 text-[#B8921F] dark:text-[#D4AF37]" />
          </div>

          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <div className="num-tabular text-2xl font-bold tracking-tight text-[#9A7A18] dark:text-[#D4AF37] sm:text-[26px]">
              {formatPct(summary.weightedYtw)}
            </div>
            <div className="num-tabular text-sm font-semibold text-slate-700 dark:text-slate-200">
              扣點差實拿{' '}
              <span className="text-[#059669] dark:text-[#10B981]">
                {formatPct(summary.netYtwAfterSpread)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E2D9]/80 pt-3 text-xs dark:border-[#1F2937]">
          <span className="num-tabular text-slate-500 dark:text-slate-400">
            買進點差 {settings.buySpreadPct.toFixed(1)}% 攤提 -{formatPct(summary.spreadAmortizationPct)}/年
          </span>
          <span className="num-tabular rounded-md bg-[#D4AF37]/12 px-2 py-0.5 text-[11px] font-semibold text-[#8E6F12] dark:text-[#E6C86E]">
            10Y 利差 {spreadVs10Y >= 0 ? `+${spreadVs10Y}` : spreadVs10Y} bps
          </span>
        </div>
      </article>

      {/* KPI 4: Pull-to-Par Maturity Gain */}
      <article className="pw-card pw-card-hover flex flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
              到期必賺百元回歸價差
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#10B981]" />
          </div>

          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <div
              className={`num-tabular text-2xl font-bold tracking-tight sm:text-[26px] ${
                summary.maturityParGain >= 0
                  ? 'text-[#059669] dark:text-[#10B981]'
                  : 'text-[#DC2626] dark:text-[#F87171]'
              }`}
            >
              {formatUSD(summary.maturityParGain, 2, true)}
            </div>
            <div
              className={`num-tabular text-sm font-semibold ${
                summary.maturityParGainPct >= 0
                  ? 'text-[#059669] dark:text-[#34D399]'
                  : 'text-[#DC2626] dark:text-[#F87171]'
              }`}
            >
              報酬率 {formatPct(summary.maturityParGainPct, 2, true)}
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E5E2D9]/80 pt-3 text-xs dark:border-[#1F2937]">
          <span className="num-tabular text-slate-500 dark:text-slate-400">
            加權均價 {avgCleanPrice.toFixed(2)} → 到期 100.00
          </span>
          <span className="num-tabular text-[11px] font-medium text-slate-500 dark:text-slate-400">
            折合 {formatTWD(summary.maturityParGain * settings.fxRateTWD, true)}
          </span>
        </div>
      </article>

      {/* KPI 5: Weighted Average Duration & Remaining Years */}
      <article className="pw-card pw-card-hover flex flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
              加權平均存續期 / 剩餘年期
            </span>
            <Clock3 className="h-4 w-4 text-sky-500" />
          </div>

          <div className="mt-3 flex flex-wrap items-baseline gap-2">
            <span className="num-tabular text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-[26px]">
              {summary.weightedDuration.toFixed(2)} 年
            </span>
            <span className="text-slate-400">/</span>
            <span className="num-tabular text-base font-semibold text-slate-600 dark:text-slate-300">
              {summary.weightedRemainingYears.toFixed(2)} 年
            </span>
          </div>

          {/* Sweet Spot Scale (0Y - 12Y, highlight 5Y - 8Y) */}
          <div className="relative mt-3.5">
            <div className="relative h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="absolute top-0 h-full rounded-full bg-[#D4AF37]/35"
                style={{ left: `${(5 / 12) * 100}%`, width: `${(3 / 12) * 100}%` }}
                title="中短期黃金甜蜜區 (5–8 年存續期)"
              />
              <div
                className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#D4AF37] shadow dark:border-[#0B1120]"
                style={{ left: `${durationMarkerPct}%` }}
              />
            </div>
            <div className="num-tabular mt-1 flex justify-between text-[10px] text-slate-400">
              <span>0Y</span>
              <span className="font-medium text-[#9A7A18] dark:text-[#D4AF37]">5–8Y 甜蜜區</span>
              <span>12Y</span>
            </div>
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between text-xs">
          <span className="text-slate-500 dark:text-slate-400">利率敏感度定位</span>
          <span
            className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
              inSweetSpot
                ? 'bg-[#D4AF37]/12 text-[#8E6F12] dark:text-[#E6C86E]'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {inSweetSpot ? '中短期黃金甜蜜區' : '自訂存續區間'}
          </span>
        </div>
      </article>

      {/* KPI 6: Credit Rating Shield */}
      <article className="pw-card pw-card-hover flex flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
              組合信評防護等級
            </span>
            <ShieldCheck className="h-4 w-4 text-[#10B981]" />
          </div>

          <div className="mt-3 flex flex-wrap items-baseline gap-2">
            <span className="num-tabular text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-[26px]">
              {summary.aaMinusOrAbovePct.toFixed(0)}% AA- 以上
            </span>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="num-tabular inline-flex items-center gap-1 rounded-lg border border-[#10B981]/35 bg-[#10B981]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#047857] dark:text-[#34D399]">
              {summary.aPlusOrAbovePct.toFixed(0)}% A+ 以上主順位
            </span>
            <span className="num-tabular rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {summary.activeBondCount} 檔投資級標的
            </span>
          </div>
        </div>

        {/* Mini Rating Distribution Bar */}
        <div className="mt-3.5 border-t border-[#E5E2D9]/80 pt-3 dark:border-[#1F2937]">
          <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            {summary.ratingBreakdown.map((slice) => (
              <div
                key={slice.name}
                style={{ width: `${slice.sharePct}%`, backgroundColor: slice.color }}
                title={`${slice.name}: ${slice.sharePct.toFixed(1)}%`}
              />
            ))}
          </div>
          <div className="num-tabular mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            {summary.ratingBreakdown.map((slice) => (
              <span key={slice.name} className="inline-flex items-center gap-1">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: slice.color }}
                />
                {slice.name} {slice.sharePct.toFixed(0)}%
              </span>
            ))}
          </div>
        </div>
      </article>
    </section>
  );
};
