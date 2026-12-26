import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Minus,
  Plus,
  Scale,
} from 'lucide-react';
import { BENCHMARK_INFO } from '../data/defaultPortfolio';
import { BondMetrics, PortfolioSummary } from '../types/bond';
import { formatPct, formatUSD } from '../utils/calculations';

interface PortfolioTableProps {
  summary: PortfolioSummary;
  onUpdateBond: (id: string, patch: { faceValue?: number; userAskPrice?: number }) => void;
  onEqualWeight: () => void;
  onCopyIsin: (isin: string, ticker: string) => void;
  copiedIsin: string | null;
}

const RATING_STYLE: Record<string, string> = {
  'AA+': 'border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  'AA-': 'border-[#D4AF37]/40 bg-[#D4AF37]/12 text-[#8E6F12] dark:text-[#E6C86E]',
  'A+': 'border-sky-500/35 bg-sky-500/10 text-sky-700 dark:text-sky-300',
};

export const PortfolioTable: React.FC<PortfolioTableProps> = ({
  summary,
  onUpdateBond,
  onEqualWeight,
  onCopyIsin,
  copiedIsin,
}) => {
  const [openNoteId, setOpenNoteId] = useState<string | null>(null);

  const stepFaceValue = (current: number, direction: 1 | -1) => {
    if (direction === 1) {
      if (current <= 0) return BENCHMARK_INFO.minActiveFaceValue;
      return current + BENCHMARK_INFO.minFaceValueStep;
    }
    if (current <= BENCHMARK_INFO.minActiveFaceValue) return 0;
    return current - BENCHMARK_INFO.minFaceValueStep;
  };

  const handleFaceInput = (id: string, raw: string) => {
    if (raw.trim() === '') {
      onUpdateBond(id, { faceValue: 0 });
      return;
    }
    const val = Math.max(0, Math.round(Number(raw) / 1000) * 1000);
    if (!Number.isFinite(val)) return;
    if (val > 0 && val < BENCHMARK_INFO.minActiveFaceValue) {
      onUpdateBond(id, { faceValue: BENCHMARK_INFO.minActiveFaceValue });
      return;
    }
    onUpdateBond(id, { faceValue: val });
  };

  const handlePriceInput = (id: string, raw: string) => {
    if (raw.trim() === '') return;
    const val = Number(raw);
    if (!Number.isFinite(val)) return;
    onUpdateBond(id, { userAskPrice: Math.min(150, Math.max(40, val)) });
  };

  const renderPriceStatusAndTooltip = (m: BondMetrics) => {
    const isExpanded = openNoteId === m.bond.id;
    return (
      <div className="relative">
        <div className="flex items-center justify-end gap-1.5">
          <input
            id={`ask-price-${m.bond.id}`}
            type="number"
            step={0.05}
            min={50}
            max={130}
            value={m.bond.userAskPrice}
            onChange={(e) => handlePriceInput(m.bond.id, e.target.value)}
            aria-label={`${m.bond.ticker} 國泰實際申購價`}
            className={`num-tabular w-[76px] rounded-lg border px-2 py-1 text-right text-sm font-semibold outline-none transition ${
              m.isOverPrice
                ? 'border-[#EF4444] bg-[#EF4444]/10 text-[#DC2626] focus:ring-2 focus:ring-[#EF4444]/30 dark:text-[#F87171]'
                : 'border-[#E5E2D9] bg-white text-slate-900 focus:border-[#D4AF37] dark:border-slate-700 dark:bg-[#0B1120] dark:text-slate-100'
            }`}
          />
          <button
            type="button"
            onClick={() => setOpenNoteId(isExpanded ? null : m.bond.id)}
            title={m.bond.backupNote}
            aria-label={`查看 ${m.bond.ticker} 備援與價格策略`}
            className={`inline-flex h-6 w-6 items-center justify-center rounded-md transition ${
              m.isOverPrice
                ? 'bg-[#EF4444]/15 text-[#DC2626] hover:bg-[#EF4444]/25 dark:text-[#F87171]'
                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200'
            }`}
          >
            {m.isOverPrice ? <AlertCircle className="h-3.5 w-3.5" /> : <Info className="h-3.5 w-3.5" />}
          </button>
        </div>

        <div className="mt-1 flex items-center justify-end gap-1 text-[11px]">
          <span className="num-tabular text-slate-400">
            上限 {m.bond.maxAcceptablePrice.toFixed(2)}
          </span>
          {m.isOverPrice ? (
            <span className="num-tabular font-semibold text-[#DC2626] dark:text-[#F87171]">
              (+{m.priceDiffFromMax.toFixed(2)} 超標)
            </span>
          ) : (
            <span className="text-[#059669] dark:text-[#34D399]">合規</span>
          )}
        </div>

        {/* Interactive Tooltip / Popover for Backup Plan */}
        {isExpanded && (
          <div className="absolute right-0 z-20 mt-2 w-72 rounded-xl border border-[#D4AF37]/45 bg-white p-3 text-left text-xs shadow-xl dark:border-[#D4AF37]/40 dark:bg-[#0F172A]">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`font-semibold ${
                  m.isOverPrice
                    ? 'text-[#DC2626] dark:text-[#F87171]'
                    : 'text-[#8E6F12] dark:text-[#E6C86E]'
                }`}
              >
                {m.isOverPrice ? '已觸發超價紅線・備援方案' : '備援策略與執行備註'}
              </span>
              <button
                type="button"
                onClick={() => setOpenNoteId(null)}
                className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                關閉
              </button>
            </div>
            <p className="mt-1.5 leading-relaxed text-slate-600 dark:text-slate-300">
              {m.bond.backupNote}
            </p>
            <div className="num-tabular mt-2 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-400 dark:border-slate-800">
              <span>參考價 {m.bond.refPrice.toFixed(2)}</span>
              <span>利差 +{m.bond.spreadBps} bps</span>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <section aria-label="5 檔核心配置互動試算表" className="pw-card overflow-hidden">
      {/* Module Header */}
      <div className="flex flex-col gap-3 border-b border-[#E5E2D9] px-5 py-4 dark:border-[#1F2937] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
              5 檔美國投資級核心配置試算表
            </h2>
            {summary.overPriceCount > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#EF4444]/40 bg-[#EF4444]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#DC2626] dark:text-[#F87171]">
                <AlertCircle className="h-3 w-3" />
                {summary.overPriceCount} 檔超過買價天花板
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#10B981]/35 bg-[#10B981]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#047857] dark:text-[#34D399]">
                <CheckCircle2 className="h-3 w-3" />
                全數低於買價天花板
              </span>
            )}
            {summary.overConcentratedCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#B45309] dark:text-[#FBBF24]">
                <AlertTriangle className="h-3 w-3" />
                單一發行人占比 &gt; 25% 提醒
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            面額依國泰小額債規範以 $1,000 遞增（最小 $2,000 或 $0 停用）；直接輸入券商報價即可即時檢核是否買貴。
          </p>
        </div>

        <button
          id="btn-equal-weight"
          type="button"
          onClick={onEqualWeight}
          className="no-print inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-[#E5E2D9] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#D4AF37]/60 hover:text-[#8E6F12] dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-slate-200 dark:hover:border-[#D4AF37]/60 dark:hover:text-[#E6C86E] sm:self-auto"
        >
          <Scale className="h-3.5 w-3.5" />
          <span>回復 5 檔等權 $6,000</span>
        </button>
      </div>

      {/* Desktop Institutional Table */}
      <div className="pw-scroll hidden overflow-x-auto lg:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[#E5E2D9] bg-[#F3F1EC]/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-[#1F2937] dark:bg-[#0E1627] dark:text-slate-400">
              <th className="py-3 pl-5 pr-3">發行機構 / ISIN</th>
              <th className="px-3 py-3 text-center">信評</th>
              <th className="px-3 py-3 text-center">配息月 / 票息</th>
              <th className="px-3 py-3 text-right">年期 / 存續</th>
              <th className="px-3 py-3 text-center">配置面額 (USD)</th>
              <th className="px-3 py-3 text-right">國泰實際申購價</th>
              <th className="px-3 py-3 text-right">淨價成本 / 占比</th>
              <th className="px-3 py-3 text-right">到期價差 / YTW</th>
              <th className="px-3 py-3 text-right">年領息</th>
              <th className="py-3 pl-3 pr-5">分批排程</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E2D9]/70 text-sm dark:divide-[#1F2937]/80">
            {summary.bondMetrics.map((m) => {
              const copied = copiedIsin === m.bond.isin;
              return (
                <tr
                  key={m.bond.id}
                  className={`transition-colors ${
                    !m.isActive
                      ? 'opacity-50'
                      : m.isOverPrice
                        ? 'bg-[#EF4444]/[0.04] hover:bg-[#EF4444]/[0.07]'
                        : 'hover:bg-slate-50/80 dark:hover:bg-[#162033]/70'
                  }`}
                >
                  {/* Issuer & ISIN */}
                  <td className="py-3.5 pl-5 pr-3 align-top">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {m.bond.issuer}
                      </span>
                      <span className="num-tabular rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {m.bond.ticker}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onCopyIsin(m.bond.isin, m.bond.ticker)}
                        className="num-tabular group inline-flex items-center gap-1 rounded-md border border-transparent px-1.5 py-0.5 text-[11px] font-medium text-slate-500 transition hover:border-[#D4AF37]/40 hover:bg-[#D4AF37]/10 hover:text-[#8E6F12] dark:text-slate-400 dark:hover:text-[#E6C86E]"
                        title="點擊複製 ISIN"
                      >
                        <span>{m.bond.isin}</span>
                        {copied ? (
                          <Check className="h-3 w-3 text-[#10B981]" />
                        ) : (
                          <Copy className="h-3 w-3 opacity-60 group-hover:opacity-100" />
                        )}
                      </button>
                      <span className="text-[11px] text-slate-400">· {m.bond.sector}</span>
                    </div>
                  </td>

                  {/* Rating */}
                  <td className="px-3 py-3.5 text-center align-top">
                    <span
                      className={`num-tabular inline-block rounded-lg border px-2 py-0.5 text-xs font-bold ${
                        RATING_STYLE[m.bond.rating] ??
                        'border-slate-300 bg-slate-100 text-slate-700'
                      }`}
                    >
                      {m.bond.rating}
                    </span>
                  </td>

                  {/* Coupon Month & Rate */}
                  <td className="px-3 py-3.5 text-center align-top">
                    <div className="num-tabular font-semibold text-slate-800 dark:text-slate-100">
                      {m.bond.couponMonths.join(' / ')} 月
                    </div>
                    <div className="num-tabular mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      票息 {m.bond.couponRate.toFixed(2)}% · {m.bond.payDay}日
                    </div>
                  </td>

                  {/* Remaining Years & Duration */}
                  <td className="px-3 py-3.5 text-right align-top">
                    <div className="num-tabular font-semibold text-slate-800 dark:text-slate-100">
                      {m.bond.remainingYears.toFixed(1)} 年
                    </div>
                    <div className="num-tabular mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      存續 {m.bond.duration.toFixed(1)}Y · {m.bond.maturityDate.slice(0, 7)}
                    </div>
                  </td>

                  {/* Editable Face Value */}
                  <td className="px-3 py-3.5 align-top">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateBond(m.bond.id, {
                            faceValue: stepFaceValue(m.bond.faceValue, -1),
                          })
                        }
                        aria-label={`減少 ${m.bond.ticker} 面額`}
                        className="no-print inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#E5E2D9] bg-white text-slate-600 transition hover:border-[#D4AF37] hover:text-[#8E6F12] dark:border-slate-700 dark:bg-[#0B1120] dark:text-slate-300 dark:hover:text-[#D4AF37]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <input
                        id={`face-value-${m.bond.id}`}
                        type="number"
                        min={0}
                        step={1000}
                        value={m.bond.faceValue}
                        onChange={(e) => handleFaceInput(m.bond.id, e.target.value)}
                        aria-label={`${m.bond.ticker} 配置面額`}
                        className="num-tabular w-[76px] rounded-lg border border-[#E5E2D9] bg-white px-2 py-1 text-right text-sm font-semibold text-slate-900 outline-none focus:border-[#D4AF37] dark:border-slate-700 dark:bg-[#0B1120] dark:text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateBond(m.bond.id, {
                            faceValue: stepFaceValue(m.bond.faceValue, 1),
                          })
                        }
                        aria-label={`增加 ${m.bond.ticker} 面額`}
                        className="no-print inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#E5E2D9] bg-white text-slate-600 transition hover:border-[#D4AF37] hover:text-[#8E6F12] dark:border-slate-700 dark:bg-[#0B1120] dark:text-slate-300 dark:hover:text-[#D4AF37]"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {!m.isActive && (
                      <div className="mt-1 text-center text-[11px] text-slate-400">已停用 ($0)</div>
                    )}
                  </td>

                  {/* Editable Cathay Ask Price */}
                  <td className="px-3 py-3.5 text-right align-top">
                    {renderPriceStatusAndTooltip(m)}
                  </td>

                  {/* Clean Cost & Weight */}
                  <td className="px-3 py-3.5 text-right align-top">
                    <div className="num-tabular font-semibold text-slate-900 dark:text-slate-100">
                      {formatUSD(m.cleanCost)}
                    </div>
                    <div className="mt-0.5 flex items-center justify-end gap-1 text-[11px]">
                      <span
                        className={`num-tabular ${
                          m.isOverConcentrated
                            ? 'font-semibold text-[#D97706] dark:text-[#FBBF24]'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        占比 {m.weightPct.toFixed(1)}%
                      </span>
                      {m.isOverConcentrated && (
                        <AlertTriangle
                          className="h-3 w-3 text-[#F59E0B]"
                          aria-label="超過 25% 集中度門檻"
                        />
                      )}
                    </div>
                  </td>

                  {/* Maturity Par Gain & Effective YTW */}
                  <td className="px-3 py-3.5 text-right align-top">
                    <div
                      className={`num-tabular font-semibold ${
                        m.maturityGain >= 0
                          ? 'text-[#059669] dark:text-[#10B981]'
                          : 'text-[#DC2626] dark:text-[#F87171]'
                      }`}
                    >
                      {formatUSD(m.maturityGain, 2, true)}
                    </div>
                    <div className="num-tabular mt-0.5 text-[11px] font-medium text-[#8E6F12] dark:text-[#D4AF37]">
                      YTW {formatPct(m.effectiveYtw)}
                    </div>
                  </td>

                  {/* Annual Coupon */}
                  <td className="px-3 py-3.5 text-right align-top">
                    <div className="num-tabular font-bold text-[#059669] dark:text-[#10B981]">
                      {formatUSD(m.annualCoupon)}
                    </div>
                    <div className="num-tabular mt-0.5 text-[11px] text-slate-400">
                      每次 {formatUSD(m.semiAnnualCoupon)}
                    </div>
                  </td>

                  {/* Batch Tag */}
                  <td className="py-3.5 pl-3 pr-5 align-top">
                    <span
                      className={`inline-block rounded-lg border px-2 py-1 text-[11px] font-semibold leading-snug ${
                        m.isFirstBatch
                          ? 'border-[#10B981]/30 bg-[#10B981]/10 text-[#047857] dark:text-[#34D399]'
                          : 'border-[#D4AF37]/40 bg-[#D4AF37]/12 text-[#8E6F12] dark:text-[#E6C86E]'
                      }`}
                    >
                      {m.bond.batch}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-[#E5E2D9] bg-[#F3F1EC]/75 font-semibold dark:border-[#1F2937] dark:bg-[#0E1627]">
              <td className="py-3.5 pl-5 pr-3 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                組合合計 / 加權平均
              </td>
              <td className="px-3 py-3.5 text-center text-xs text-slate-500 dark:text-slate-400">
                {summary.aaMinusOrAbovePct.toFixed(0)}% AA-↑
              </td>
              <td className="px-3 py-3.5 text-center text-xs text-slate-500 dark:text-slate-400">
                10 個月配息
              </td>
              <td className="num-tabular px-3 py-3.5 text-right text-xs text-slate-700 dark:text-slate-200">
                {summary.weightedRemainingYears.toFixed(2)}Y / {summary.weightedDuration.toFixed(2)}Y
              </td>
              <td className="num-tabular px-3 py-3.5 text-center text-sm font-bold text-slate-900 dark:text-white">
                {formatUSD(summary.totalFaceValue, 0)}
              </td>
              <td className="num-tabular px-3 py-3.5 text-right text-xs text-slate-500 dark:text-slate-400">
                均價{' '}
                {summary.totalFaceValue > 0
                  ? ((summary.totalCleanCost / summary.totalFaceValue) * 100).toFixed(2)
                  : '0.00'}
              </td>
              <td className="num-tabular px-3 py-3.5 text-right text-sm font-bold text-slate-900 dark:text-white">
                {formatUSD(summary.totalCleanCost)}
              </td>
              <td className="num-tabular px-3 py-3.5 text-right text-sm font-bold text-[#059669] dark:text-[#10B981]">
                {formatUSD(summary.maturityParGain, 2, true)}
                <div className="text-[11px] text-[#8E6F12] dark:text-[#D4AF37]">
                  YTW {formatPct(summary.weightedYtw)}
                </div>
              </td>
              <td className="num-tabular px-3 py-3.5 text-right text-sm font-bold text-[#059669] dark:text-[#10B981]">
                {formatUSD(summary.totalAnnualCoupon)}
              </td>
              <td className="py-3.5 pl-3 pr-5 text-xs text-slate-500 dark:text-slate-400">
                緩衝 {formatUSD(summary.remainingBuffer)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Mobile & Tablet Card Stack (zero cramped horizontal overflow) */}
      <div className="divide-y divide-[#E5E2D9] lg:hidden dark:divide-[#1F2937]">
        {summary.bondMetrics.map((m) => {
          const copied = copiedIsin === m.bond.isin;
          return (
            <div
              key={m.bond.id}
              className={`p-4 ${
                !m.isActive
                  ? 'opacity-55'
                  : m.isOverPrice
                    ? 'bg-[#EF4444]/[0.05]'
                    : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-slate-900 dark:text-white">
                      {m.bond.issuer}
                    </span>
                    <span
                      className={`num-tabular rounded-md border px-1.5 py-0.5 text-[11px] font-bold ${
                        RATING_STYLE[m.bond.rating] ?? ''
                      }`}
                    >
                      {m.bond.rating}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <button
                      type="button"
                      onClick={() => onCopyIsin(m.bond.isin, m.bond.ticker)}
                      className="num-tabular inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {m.bond.isin}
                      {copied ? (
                        <Check className="h-3 w-3 text-[#10B981]" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </button>
                    <span className="num-tabular">
                      {m.bond.couponMonths.join('/')}月配息 ({m.bond.couponRate.toFixed(2)}%)
                    </span>
                  </div>
                </div>
                <span
                  className={`shrink-0 rounded-lg border px-2 py-0.5 text-[11px] font-semibold ${
                    m.isFirstBatch
                      ? 'border-[#10B981]/30 bg-[#10B981]/10 text-[#047857] dark:text-[#34D399]'
                      : 'border-[#D4AF37]/40 bg-[#D4AF37]/12 text-[#8E6F12] dark:text-[#E6C86E]'
                  }`}
                >
                  {m.isFirstBatch ? '第1批 即買' : '第2批 除息後'}
                </span>
              </div>

              {/* Editable Controls Row */}
              <div className="mt-3 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 dark:bg-[#0B1120]/70">
                <div>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    配置面額 (USD)
                  </div>
                  <div className="mt-1 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateBond(m.bond.id, {
                          faceValue: stepFaceValue(m.bond.faceValue, -1),
                        })
                      }
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#E5E2D9] bg-white dark:border-slate-700 dark:bg-[#111827]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={m.bond.faceValue}
                      onChange={(e) => handleFaceInput(m.bond.id, e.target.value)}
                      className="num-tabular w-full rounded-lg border border-[#E5E2D9] bg-white px-2 py-1 text-right text-sm font-semibold dark:border-slate-700 dark:bg-[#111827]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateBond(m.bond.id, {
                          faceValue: stepFaceValue(m.bond.faceValue, 1),
                        })
                      }
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#E5E2D9] bg-white dark:border-slate-700 dark:bg-[#111827]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    國泰申購價 (上限 {m.bond.maxAcceptablePrice.toFixed(2)})
                  </div>
                  <div className="mt-1 flex items-center gap-1.5">
                    <input
                      type="number"
                      step={0.05}
                      min={50}
                      max={130}
                      value={m.bond.userAskPrice}
                      onChange={(e) => handlePriceInput(m.bond.id, e.target.value)}
                      className={`num-tabular w-full rounded-lg border px-2 py-1 text-right text-sm font-semibold ${
                        m.isOverPrice
                          ? 'border-[#EF4444] bg-[#EF4444]/10 text-[#DC2626] dark:text-[#F87171]'
                          : 'border-[#E5E2D9] bg-white dark:border-slate-700 dark:bg-[#111827]'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="num-tabular mt-3 grid grid-cols-3 gap-2 text-xs">
                <div>
                  <div className="text-[11px] text-slate-400">淨價成本</div>
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    {formatUSD(m.cleanCost)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">到期價差 / YTW</div>
                  <div className="font-semibold text-[#059669] dark:text-[#10B981]">
                    {formatUSD(m.maturityGain, 0, true)} ({formatPct(m.effectiveYtw)})
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-slate-400">年領息 / 占比</div>
                  <div className="font-semibold text-[#059669] dark:text-[#10B981]">
                    {formatUSD(m.annualCoupon, 0)} ({m.weightPct.toFixed(0)}%)
                  </div>
                </div>
              </div>

              {/* Overprice or Backup Note Banner */}
              {(m.isOverPrice || m.isOverConcentrated) && (
                <div className="mt-2.5 rounded-lg border border-[#EF4444]/35 bg-[#EF4444]/10 px-3 py-2 text-xs text-[#B91C1C] dark:text-[#FCA5A5]">
                  {m.isOverPrice && (
                    <p className="font-medium">超價備援：{m.bond.backupNote}</p>
                  )}
                  {m.isOverConcentrated && (
                    <p className="mt-0.5 text-amber-700 dark:text-amber-300">
                      集中度提醒：單一發行人占比 {m.weightPct.toFixed(1)}%（建議 ≤ 25%）
                    </p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
