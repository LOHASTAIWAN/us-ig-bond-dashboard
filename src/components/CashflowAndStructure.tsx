import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CalendarDays, Layers, PieChart as PieChartIcon } from 'lucide-react';
import { MonthlyCashflow, PortfolioSettings, PortfolioSummary } from '../types/bond';
import { formatTWD, formatUSD } from '../utils/calculations';

interface CashflowAndStructureProps {
  summary: PortfolioSummary;
  settings: PortfolioSettings;
  theme: 'dark' | 'light';
}

interface CashflowTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: MonthlyCashflow }>;
  currency: 'USD' | 'TWD';
}

const CashflowTooltip: React.FC<CashflowTooltipProps> = ({ active, payload, currency }) => {
  if (!active || !payload || payload.length === 0) return null;
  const data = payload[0].payload;

  return (
    <div className="rounded-xl border border-[#D4AF37]/40 bg-white/95 p-3 text-xs shadow-xl backdrop-blur-md dark:bg-[#0B1120]/95">
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-1.5 dark:border-slate-800">
        <span className="font-bold text-slate-900 dark:text-white">{data.label} 配息明細</span>
        <span className="num-tabular font-bold text-[#059669] dark:text-[#10B981]">
          {currency === 'USD' ? formatUSD(data.totalUSD) : formatTWD(data.totalTWD)}
        </span>
      </div>
      {data.items.length === 0 ? (
        <p className="mt-2 text-slate-400">本月無債息入帳（空窗月）</p>
      ) : (
        <ul className="mt-2 space-y-1.5">
          {data.items.map((item) => (
            <li key={item.bondId} className="flex items-center justify-between gap-4">
              <div>
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  {item.ticker}
                </span>
                <span className="ml-1.5 text-slate-400">
                  {data.month}/{item.payDay} 入帳
                </span>
              </div>
              <div className="num-tabular text-right font-semibold text-slate-700 dark:text-slate-200">
                {currency === 'USD' ? formatUSD(item.amountUSD) : formatTWD(item.amountTWD)}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export const CashflowAndStructure: React.FC<CashflowAndStructureProps> = ({
  summary,
  settings,
  theme,
}) => {
  const [currency, setCurrency] = useState<'USD' | 'TWD'>('USD');
  const [rightTab, setRightTab] = useState<'ladder' | 'breakdown'>('ladder');
  const [breakdownMode, setBreakdownMode] = useState<'sector' | 'rating'>('sector');

  const isDark = theme === 'dark';
  const axisColor = isDark ? '#94A3B8' : '#64748B';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(15, 23, 42, 0.08)';
  const activeMonthsCount = summary.monthlyCashflow.filter((m) => m.totalUSD > 0).length;

  const activeSlices =
    breakdownMode === 'sector' ? summary.sectorBreakdown : summary.ratingBreakdown;

  return (
    <section
      aria-label="全年配息現金流與結構視覺化"
      className="grid grid-cols-1 gap-5 xl:grid-cols-12"
    >
      {/* Left 60% (7/12 cols): Monthly Coupon Cashflow BarChart + Matrix */}
      <div className="pw-card flex flex-col justify-between p-5 xl:col-span-7">
        <div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-[#B8921F] dark:text-[#D4AF37]" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  1–12 月全年免美稅配息現金流
                </h2>
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                全年共{' '}
                <strong className="num-tabular font-semibold text-slate-700 dark:text-slate-200">
                  {activeMonthsCount} 個月
                </strong>{' '}
                領息入帳 · 合計{' '}
                <strong className="num-tabular font-semibold text-[#059669] dark:text-[#10B981]">
                  {currency === 'USD'
                    ? formatUSD(summary.totalAnnualCoupon)
                    : formatTWD(summary.totalAnnualCouponTWD)}
                </strong>
                {currency === 'TWD' && (
                  <span className="num-tabular ml-1 text-slate-400">
                    (@ {settings.fxRateTWD.toFixed(2)})
                  </span>
                )}
              </p>
            </div>

            {/* USD / TWD Toggle */}
            <div className="no-print inline-flex self-start rounded-xl border border-[#E5E2D9] bg-[#F3F1EC] p-0.5 dark:border-[#1F2937] dark:bg-[#0B1120] sm:self-auto">
              <button
                id="btn-cashflow-usd"
                type="button"
                onClick={() => setCurrency('USD')}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  currency === 'USD'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-[#162033] dark:text-[#E6C86E]'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                美元 USD
              </button>
              <button
                id="btn-cashflow-twd"
                type="button"
                onClick={() => setCurrency('TWD')}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                  currency === 'TWD'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-[#162033] dark:text-[#E6C86E]'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                台幣 TWD
              </button>
            </div>
          </div>

          {/* BarChart */}
          <div className="mt-4 h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={summary.monthlyCashflow}
                margin={{ top: 10, right: 8, left: currency === 'TWD' ? 8 : -8, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: axisColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) =>
                    currency === 'USD' ? `$${v}` : `${Math.round(v / 1000)}k`
                  }
                />
                <Tooltip
                  cursor={{
                    fill: isDark ? 'rgba(212, 175, 55, 0.08)' : 'rgba(212, 175, 55, 0.12)',
                  }}
                  content={<CashflowTooltip currency={currency} />}
                />
                <Bar
                  dataKey={currency === 'USD' ? 'totalUSD' : 'totalTWD'}
                  radius={[6, 6, 0, 0]}
                  maxBarSize={34}
                >
                  {summary.monthlyCashflow.map((entry) => (
                    <Cell
                      key={entry.month}
                      fill={
                        entry.totalUSD > 0
                          ? entry.month % 2 === 0
                            ? '#D4AF37'
                            : '#10B981'
                          : isDark
                            ? '#1E293B'
                            : '#E2E8F0'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Compact 12-Month Payout Matrix */}
        <div className="mt-4 border-t border-[#E5E2D9] pt-4 dark:border-[#1F2937]">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
            {summary.monthlyCashflow.map((m) => {
              const hasCashflow = m.totalUSD > 0;
              return (
                <div
                  key={m.month}
                  className={`rounded-xl border px-2.5 py-2 transition ${
                    hasCashflow
                      ? 'border-[#E5E2D9] bg-[#FAF9F6] dark:border-[#1F2937] dark:bg-[#0B1120]/80'
                      : 'border-dashed border-slate-200/80 bg-transparent opacity-55 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">
                      {m.label}
                    </span>
                    <span className="num-tabular text-[10px] text-slate-400">
                      {hasCashflow ? m.items.map((i) => i.ticker).join('+') : '空窗'}
                    </span>
                  </div>
                  <div
                    className={`num-tabular mt-1 text-xs font-bold ${
                      hasCashflow
                        ? 'text-slate-900 dark:text-slate-100'
                        : 'text-slate-400 dark:text-slate-600'
                    }`}
                  >
                    {hasCashflow
                      ? currency === 'USD'
                        ? formatUSD(m.totalUSD, 2)
                        : formatTWD(m.totalTWD)
                      : '—'}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right 40% (5/12 cols): Maturity Ladder & Sector/Rating Donut */}
      <div className="pw-card flex flex-col justify-between p-5 xl:col-span-5">
        <div>
          {/* Dual Tab Header */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl border border-[#E5E2D9] bg-[#F3F1EC] p-0.5 dark:border-[#1F2937] dark:bg-[#0B1120]">
              <button
                id="tab-maturity-ladder"
                type="button"
                onClick={() => setRightTab('ladder')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  rightTab === 'ladder'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-[#162033] dark:text-[#E6C86E]'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>本金到期接力梯</span>
              </button>
              <button
                id="tab-sector-rating"
                type="button"
                onClick={() => setRightTab('breakdown')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  rightTab === 'breakdown'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-[#162033] dark:text-[#E6C86E]'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <PieChartIcon className="h-3.5 w-3.5" />
                <span>產業與信評分佈</span>
              </button>
            </div>

            {rightTab === 'breakdown' && (
              <div className="inline-flex rounded-lg border border-[#E5E2D9] bg-white p-0.5 text-[11px] dark:border-[#1F2937] dark:bg-[#0B1120]">
                <button
                  type="button"
                  onClick={() => setBreakdownMode('sector')}
                  className={`rounded-md px-2 py-0.5 font-semibold transition ${
                    breakdownMode === 'sector'
                      ? 'bg-[#D4AF37]/15 text-[#8E6F12] dark:text-[#E6C86E]'
                      : 'text-slate-400'
                  }`}
                >
                  依產業
                </button>
                <button
                  type="button"
                  onClick={() => setBreakdownMode('rating')}
                  className={`rounded-md px-2 py-0.5 font-semibold transition ${
                    breakdownMode === 'rating'
                      ? 'bg-[#D4AF37]/15 text-[#8E6F12] dark:text-[#E6C86E]'
                      : 'text-slate-400'
                  }`}
                >
                  依信評
                </button>
              </div>
            )}
          </div>

          {/* Tab 1: Maturity Ladder */}
          {rightTab === 'ladder' ? (
            <div className="mt-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                2033–2036 年分三階段收回面額本金，避免單一年度再投資利率風險集中。
              </p>

              <div className="mt-4 h-[210px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={summary.maturityLadder}
                    margin={{ top: 10, right: 12, left: -4, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                    <XAxis
                      dataKey="year"
                      tick={{ fill: axisColor, fontSize: 12, fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(y: string) => `${y} 年`}
                    />
                    <YAxis
                      tick={{ fill: axisColor, fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      cursor={{
                        fill: isDark ? 'rgba(212, 175, 55, 0.08)' : 'rgba(212, 175, 55, 0.12)',
                      }}
                      content={({ active, payload }) => {
                        if (!active || !payload || !payload.length) return null;
                        const row = payload[0].payload as PortfolioSummary['maturityLadder'][number];
                        return (
                          <div className="rounded-xl border border-[#D4AF37]/40 bg-white/95 p-3 text-xs shadow-xl dark:bg-[#0B1120]/95">
                            <div className="font-bold text-slate-900 dark:text-white">
                              {row.year} 年到期收回本金
                            </div>
                            <div className="num-tabular mt-1 text-sm font-bold text-[#9A7A18] dark:text-[#D4AF37]">
                              {formatUSD(row.faceValue, 0)} ({row.sharePct.toFixed(0)}%)
                            </div>
                            <ul className="mt-1.5 space-y-1 text-slate-600 dark:text-slate-300">
                              {row.bonds.map((b) => (
                                <li key={b.ticker} className="num-tabular">
                                  {b.ticker} · {b.maturityDate} · {formatUSD(b.faceValue, 0)}
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      }}
                    />
                    <Bar dataKey="faceValue" radius={[8, 8, 0, 0]} maxBarSize={52}>
                      {summary.maturityLadder.map((entry, idx) => (
                        <Cell
                          key={entry.year}
                          fill={idx === 0 ? '#10B981' : idx === 1 ? '#D4AF37' : '#38BDF8'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Ladder Cadence Notes */}
              <div className="mt-4 space-y-2 border-t border-[#E5E2D9] pt-3.5 dark:border-[#1F2937]">
                {summary.maturityLadder.map((item, idx) => (
                  <div
                    key={item.year}
                    className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF9F6] px-3 py-2 text-xs dark:bg-[#0B1120]/80"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor:
                            idx === 0 ? '#10B981' : idx === 1 ? '#D4AF37' : '#38BDF8',
                        }}
                      />
                      <span className="num-tabular font-bold text-slate-800 dark:text-slate-100">
                        {item.year} 年
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {item.bonds.map((b) => b.ticker).join(' + ')}
                      </span>
                    </div>
                    <div className="num-tabular font-semibold text-slate-900 dark:text-slate-100">
                      {formatUSD(item.faceValue, 0)}{' '}
                      <span className="text-[11px] text-slate-400">
                        ({item.sharePct.toFixed(0)}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Tab 2: Sector & Rating Donut Chart */
            <div className="mt-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {breakdownMode === 'sector'
                  ? '五大產業分散布局（科技、雲端、能源、社群、醫療），降低單一產業景氣風險。'
                  : '嚴守 A+ 以上主順位投資級債券，AA- 以上高等級占比達防禦級水準。'}
              </p>

              <div className="relative mt-3 h-[210px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={activeSlices}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={84}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {activeSlices.map((slice) => (
                        <Cell key={slice.name} fill={slice.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload || !payload.length) return null;
                        const slice = payload[0].payload as PortfolioSummary['sectorBreakdown'][number];
                        return (
                          <div className="rounded-xl border border-[#D4AF37]/40 bg-white/95 px-3 py-2 text-xs shadow-lg dark:bg-[#0B1120]/95">
                            <div className="font-bold text-slate-900 dark:text-white">
                              {slice.name}
                            </div>
                            <div className="num-tabular mt-0.5 text-slate-600 dark:text-slate-300">
                              {formatUSD(slice.value, 0)} · {slice.sharePct.toFixed(1)}%
                            </div>
                          </div>
                        );
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[11px] font-medium text-slate-400">
                    {breakdownMode === 'sector' ? '產業檔數' : 'AA- 以上'}
                  </span>
                  <span className="num-tabular text-lg font-bold text-slate-900 dark:text-white">
                    {breakdownMode === 'sector'
                      ? `${activeSlices.length} 類`
                      : `${summary.aaMinusOrAbovePct.toFixed(0)}%`}
                  </span>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#E5E2D9] pt-3.5 dark:border-[#1F2937]">
                {activeSlices.map((slice) => (
                  <div
                    key={slice.name}
                    className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF9F6] px-3 py-1.5 text-xs dark:bg-[#0B1120]/80"
                  >
                    <span className="flex items-center gap-1.5 truncate text-slate-700 dark:text-slate-200">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: slice.color }}
                      />
                      <span className="truncate font-medium">{slice.name}</span>
                    </span>
                    <span className="num-tabular shrink-0 font-semibold text-slate-900 dark:text-slate-100">
                      {slice.sharePct.toFixed(0)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
