import React from 'react';
import {
  Activity,
  Award,
  Shield,
  Sliders,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { BENCHMARK_INFO, STRESS_PRESETS } from '../data/defaultPortfolio';
import { PortfolioSettings, StressTestSummary } from '../types/bond';
import { formatPct, formatTWD, formatUSD } from '../utils/calculations';

interface StressTestSimulatorProps {
  settings: PortfolioSettings;
  stress: StressTestSummary;
  onUpdateSettings: (patch: Partial<PortfolioSettings>) => void;
  onToggleConvexity: () => void;
}

export const StressTestSimulator: React.FC<StressTestSimulatorProps> = ({
  settings,
  stress,
  onUpdateSettings,
  onToggleConvexity,
}) => {
  const isRateCut = settings.rateShiftBps < 0;
  const isRateHike = settings.rateShiftBps > 0;

  return (
    <section aria-label="保本與降息賺價差利率壓力測試模擬器" className="pw-card overflow-hidden">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-[#E5E2D9] px-5 py-4 dark:border-[#1F2937] lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Activity className="h-4 w-4 text-[#B8921F] dark:text-[#D4AF37]" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
              「保本 vs. 降息賺價差」利率壓力測試模擬器
            </h2>
            {stress.triggeredBonds.length > 0 && (
              <span className="num-tabular inline-flex items-center gap-1 rounded-full border border-[#10B981]/40 bg-[#10B981]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#047857] dark:text-[#34D399]">
                <Sparkles className="h-3 w-3" />
                {stress.triggeredBonds.length} 檔已觸發 ≥ {BENCHMARK_INFO.takeProfitRedline.toFixed(1)} 停利紅線
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            透過修正存續期模擬殖利率波動對債價的影響，直觀比較「中途賣出停利」與「持有至到期保本」兩大路徑。
          </p>
        </div>

        {/* Formula Transparency Toggle */}
        <button
          id="btn-toggle-convexity"
          type="button"
          onClick={onToggleConvexity}
          className="no-print inline-flex items-center gap-1.5 self-start rounded-xl border border-[#E5E2D9] bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-[#D4AF37]/60 dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-slate-300 lg:self-auto"
          title="切換是否加入債券正凸性（Convexity）二次項修正"
        >
          <Sliders className="h-3.5 w-3.5 text-[#D4AF37]" />
          <span>
            定價模型：{stress.useConvexity ? '修正存續期 + 溫和正凸性' : '修正存續期線性估算'}
          </span>
        </button>
      </div>

      <div className="p-5">
        {/* Preset Quick Scenario Buttons */}
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {STRESS_PRESETS.map((preset) => {
            const active = settings.rateShiftBps === preset.bps;
            const activeTone =
              preset.tone === 'emerald'
                ? 'border-[#10B981] bg-[#10B981]/12 text-[#047857] dark:text-[#34D399]'
                : preset.tone === 'coral'
                  ? 'border-[#EF4444] bg-[#EF4444]/12 text-[#DC2626] dark:text-[#F87171]'
                  : 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#8E6F12] dark:text-[#E6C86E]';
            return (
              <button
                key={preset.id}
                id={`preset-${preset.id}`}
                type="button"
                onClick={() => onUpdateSettings({ rateShiftBps: preset.bps })}
                className={`rounded-xl border px-3.5 py-2.5 text-left transition ${
                  active
                    ? activeTone
                    : 'border-[#E5E2D9] bg-[#FAF9F6] text-slate-700 hover:border-[#D4AF37]/50 dark:border-[#1F2937] dark:bg-[#0B1120]/70 dark:text-slate-200'
                }`}
              >
                <div className="num-tabular text-sm font-bold">{preset.label}</div>
                <div className="mt-0.5 text-[11px] opacity-80">{preset.sublabel}</div>
              </button>
            );
          })}
        </div>

        {/* Interactive Sliders Panel */}
        <div className="mt-5 grid grid-cols-1 gap-5 rounded-2xl border border-[#E5E2D9] bg-[#FAF9F6] p-4 dark:border-[#1F2937] dark:bg-[#0B1120]/75 lg:grid-cols-3">
          {/* Rate Shift Slider */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="slider-rate-shift"
                className="font-semibold text-slate-700 dark:text-slate-200"
              >
                市場殖利率變動 (bps)
              </label>
              <span
                className={`num-tabular rounded-md px-2 py-0.5 font-bold ${
                  isRateCut
                    ? 'bg-[#10B981]/12 text-[#047857] dark:text-[#34D399]'
                    : isRateHike
                      ? 'bg-[#EF4444]/12 text-[#DC2626] dark:text-[#F87171]'
                      : 'bg-[#D4AF37]/15 text-[#8E6F12] dark:text-[#E6C86E]'
                }`}
              >
                {settings.rateShiftBps > 0
                  ? `+${settings.rateShiftBps} bps`
                  : `${settings.rateShiftBps} bps`}
              </span>
            </div>
            <input
              id="slider-rate-shift"
              type="range"
              min={-200}
              max={150}
              step={25}
              value={settings.rateShiftBps}
              onChange={(e) => onUpdateSettings({ rateShiftBps: Number(e.target.value) })}
              className="pw-slider mt-3 w-full"
            />
            <div className="num-tabular mt-1.5 flex justify-between text-[10px] text-slate-400">
              <span>-200 bps (大幅降息)</span>
              <span>0</span>
              <span>+150 bps (大幅升息)</span>
            </div>
          </div>

          {/* Holding Years Slider */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="slider-holding-years"
                className="font-semibold text-slate-700 dark:text-slate-200"
              >
                提早賣出前持有年數
              </label>
              <span className="num-tabular rounded-md bg-slate-200/80 px-2 py-0.5 font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                {settings.holdingYearsBeforeSell.toFixed(1)} 年
              </span>
            </div>
            <input
              id="slider-holding-years"
              type="range"
              min={0.5}
              max={6.0}
              step={0.5}
              value={settings.holdingYearsBeforeSell}
              onChange={(e) =>
                onUpdateSettings({ holdingYearsBeforeSell: Number(e.target.value) })
              }
              className="pw-slider mt-3 w-full"
            />
            <div className="num-tabular mt-1.5 flex justify-between text-[10px] text-slate-400">
              <span>0.5 年</span>
              <span>2.0 年 (預設)</span>
              <span>6.0 年</span>
            </div>
          </div>

          {/* Cathay Sell Spread Slider */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label
                htmlFor="slider-sell-spread"
                className="font-semibold text-slate-700 dark:text-slate-200"
              >
                國泰賣出贖回點差 (%)
              </label>
              <span className="num-tabular rounded-md bg-slate-200/80 px-2 py-0.5 font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-100">
                {settings.sellSpreadPct.toFixed(1)}%
              </span>
            </div>
            <input
              id="slider-sell-spread"
              type="range"
              min={0.5}
              max={3.0}
              step={0.1}
              value={settings.sellSpreadPct}
              onChange={(e) => onUpdateSettings({ sellSpreadPct: Number(e.target.value) })}
              className="pw-slider mt-3 w-full"
            />
            <div className="num-tabular mt-1.5 flex justify-between text-[10px] text-slate-400">
              <span>0.5%</span>
              <span>1.5% (預設)</span>
              <span>3.0%</span>
            </div>
          </div>
        </div>

        {/* Route A vs Route B Comparison Cards */}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Route A: Early Take-Profit Exit */}
          <div
            className={`rounded-2xl border p-5 transition ${
              stress.routeA.totalPnL >= 0
                ? 'border-[#10B981]/35 bg-[#10B981]/[0.04]'
                : 'border-[#EF4444]/35 bg-[#EF4444]/[0.04]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {stress.routeA.pricePnL >= 0 ? (
                    <TrendingUp className="h-3.5 w-3.5 text-[#10B981]" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5 text-[#EF4444]" />
                  )}
                  路線 A · 波段機動
                </span>
                <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                  此刻提早停利收割（持有 {stress.holdingYears.toFixed(1)} 年後賣出）
                </h3>
              </div>
              <span
                className={`num-tabular shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold ${
                  stress.routeA.totalReturnPct >= 0
                    ? 'bg-[#10B981]/15 text-[#047857] dark:text-[#34D399]'
                    : 'bg-[#EF4444]/15 text-[#DC2626] dark:text-[#F87171]'
                }`}
              >
                總報酬 {formatPct(stress.routeA.totalReturnPct, 2, true)}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  提早賣出總損益（含息扣賣出點差）
                </div>
                <div
                  className={`num-tabular mt-0.5 text-2xl font-bold sm:text-3xl ${
                    stress.routeA.totalPnL >= 0
                      ? 'text-[#059669] dark:text-[#10B981]'
                      : 'text-[#DC2626] dark:text-[#F87171]'
                  }`}
                >
                  {formatUSD(stress.routeA.totalPnL, 2, true)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">折合台幣</div>
                <div className="num-tabular text-sm font-bold text-slate-800 dark:text-slate-100">
                  {formatTWD(stress.routeA.totalPnL * settings.fxRateTWD, true)}
                </div>
              </div>
            </div>

            <div className="num-tabular mt-4 grid grid-cols-3 gap-2 border-t border-slate-200/80 pt-3.5 text-xs dark:border-slate-800">
              <div>
                <div className="text-[11px] text-slate-400">價差損益 (淨)</div>
                <div
                  className={`mt-0.5 font-semibold ${
                    stress.routeA.pricePnL >= 0
                      ? 'text-[#059669] dark:text-[#34D399]'
                      : 'text-[#DC2626] dark:text-[#F87171]'
                  }`}
                >
                  {formatUSD(stress.routeA.pricePnL, 2, true)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">期間已領息</div>
                <div className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                  {formatUSD(stress.routeA.couponsCollected, 2, true)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-slate-400">約當複利年化</div>
                <div className="mt-0.5 font-semibold text-[#8E6F12] dark:text-[#D4AF37]">
                  {formatPct(stress.routeA.annualizedReturnPct, 2, true)}
                </div>
              </div>
            </div>

            {/* Take-profit triggers summary */}
            <div className="mt-3.5 rounded-xl bg-white/80 px-3 py-2.5 text-xs dark:bg-[#0B1120]/70">
              {stress.triggeredBonds.length > 0 ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-[#047857] dark:text-[#34D399]">
                    已達 ≥103.0 停利紅線：
                  </span>
                  {stress.triggeredBonds.map((b) => (
                    <span
                      key={b.bond.id}
                      className="num-tabular rounded-md bg-[#10B981]/15 px-2 py-0.5 text-[11px] font-bold text-[#047857] dark:text-[#34D399]"
                    >
                      {b.bond.ticker} ({b.simBidPrice.toFixed(2)})
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-slate-500 dark:text-slate-400">
                  {isRateHike
                    ? '升息環境下提早賣出會實現帳面折價損失，強烈建議改採「路線 B 持有至到期保本」。'
                    : '目前尚無標的突破 103.00 贖回淨價紅線，建議持續穩領高息等待降息行情。'}
                </span>
              )}
            </div>
          </div>

          {/* Route B: Hold to Maturity */}
          <div className="rounded-2xl border border-[#D4AF37]/40 bg-[#D4AF37]/[0.05] p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#8E6F12] dark:text-[#D4AF37]">
                  <Shield className="h-3.5 w-3.5" />
                  路線 B · 鐵律防禦
                </span>
                <h3 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                  無視波動持有至到期保本（鎖定百元償還）
                </h3>
              </div>
              <span className="num-tabular shrink-0 rounded-lg bg-[#D4AF37]/15 px-2.5 py-1 text-xs font-bold text-[#8E6F12] dark:text-[#E6C86E]">
                鎖定 YTW {formatPct(stress.routeB.lockedYtwPct)}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  到期累積總收益（百元價差 + 全部免美稅息）
                </div>
                <div className="num-tabular mt-0.5 text-2xl font-bold text-[#9A7A18] dark:text-[#D4AF37] sm:text-3xl">
                  {formatUSD(stress.routeB.totalPnL, 2, true)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">折合台幣</div>
                <div className="num-tabular text-sm font-bold text-slate-800 dark:text-slate-100">
                  {formatTWD(stress.routeB.totalPnL * settings.fxRateTWD, true)}
                </div>
              </div>
            </div>

            <div className="num-tabular mt-4 grid grid-cols-3 gap-2 border-t border-[#D4AF37]/25 pt-3.5 text-xs">
              <div>
                <div className="text-[11px] text-slate-400">到期保本收回</div>
                <div className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                  {formatUSD(stress.routeB.guaranteedPrincipal, 0)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">必賺折價回歸</div>
                <div className="mt-0.5 font-semibold text-[#059669] dark:text-[#10B981]">
                  {formatUSD(stress.routeB.parPullGain, 2, true)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] text-slate-400">累積總領息</div>
                <div className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                  {formatUSD(stress.routeB.cumulativeCoupons, 0)}
                </div>
              </div>
            </div>

            <div className="mt-3.5 rounded-xl bg-white/80 px-3 py-2.5 text-xs text-slate-600 dark:bg-[#0B1120]/70 dark:text-slate-300">
              <strong className="font-semibold text-[#8E6F12] dark:text-[#E6C86E]">
                時間保護傘紀律：
              </strong>
              無論市場利率上升或劇烈震盪，只要發行機構未違約，到期一律以面額 100.00 償還，扣點差實拿年化穩鎖{' '}
              <span className="num-tabular font-bold">{formatPct(stress.routeB.netYtwPct)}</span>。
            </div>
          </div>
        </div>

        {/* Individual Bond Stress Breakdown */}
        <div className="mt-5 overflow-hidden rounded-xl border border-[#E5E2D9] dark:border-[#1F2937]">
          <div className="pw-scroll overflow-x-auto">
            <table className="w-full min-w-[660px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E2D9] bg-[#F3F1EC]/80 text-[11px] font-semibold text-slate-500 dark:border-[#1F2937] dark:bg-[#0E1627] dark:text-slate-400">
                  <th className="py-2.5 pl-4 pr-3">標的 (存續期)</th>
                  <th className="px-3 py-2.5 text-right">買進成本價</th>
                  <th className="px-3 py-2.5 text-right">模擬理論價</th>
                  <th className="px-3 py-2.5 text-right">模擬國泰贖回價 (Bid)</th>
                  <th className="px-3 py-2.5 text-right">價差損益</th>
                  <th className="px-3 py-2.5 text-right">
                    {stress.holdingYears.toFixed(1)}年累積息
                  </th>
                  <th className="px-3 py-2.5 text-right">提早賣出總損益</th>
                  <th className="py-2.5 pl-3 pr-4 text-right">停利訊號 (≥103.0)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E2D9]/70 dark:divide-[#1F2937]/80">
                {stress.bondResults.map((r) => (
                  <tr
                    key={r.bond.id}
                    className={`${
                      !r.isActive
                        ? 'opacity-45'
                        : r.triggeredTakeProfit
                          ? 'bg-[#10B981]/[0.06]'
                          : ''
                    }`}
                  >
                    <td className="py-2.5 pl-4 pr-3">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {r.bond.ticker}
                      </span>
                      <span className="num-tabular ml-1.5 text-slate-400">
                        ({r.bond.duration.toFixed(1)}Y)
                      </span>
                    </td>
                    <td className="num-tabular px-3 py-2.5 text-right text-slate-600 dark:text-slate-300">
                      {r.bond.userAskPrice.toFixed(2)}
                    </td>
                    <td className="num-tabular px-3 py-2.5 text-right text-slate-700 dark:text-slate-200">
                      {r.simMidPrice.toFixed(2)}
                    </td>
                    <td className="num-tabular px-3 py-2.5 text-right font-bold text-slate-900 dark:text-white">
                      {r.simBidPrice.toFixed(2)}
                    </td>
                    <td
                      className={`num-tabular px-3 py-2.5 text-right font-semibold ${
                        r.pricePnL >= 0
                          ? 'text-[#059669] dark:text-[#34D399]'
                          : 'text-[#DC2626] dark:text-[#F87171]'
                      }`}
                    >
                      {formatUSD(r.pricePnL, 2, true)}
                    </td>
                    <td className="num-tabular px-3 py-2.5 text-right text-slate-600 dark:text-slate-300">
                      {formatUSD(r.couponCollected, 2, true)}
                    </td>
                    <td
                      className={`num-tabular px-3 py-2.5 text-right font-bold ${
                        r.earlyExitTotalPnL >= 0
                          ? 'text-[#059669] dark:text-[#10B981]'
                          : 'text-[#DC2626] dark:text-[#F87171]'
                      }`}
                    >
                      {formatUSD(r.earlyExitTotalPnL, 2, true)}
                    </td>
                    <td className="py-2.5 pl-3 pr-4 text-right">
                      {!r.isActive ? (
                        <span className="text-slate-400">未配置</span>
                      ) : r.triggeredTakeProfit ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#10B981]/40 bg-[#10B981]/15 px-2 py-0.5 text-[11px] font-bold text-[#047857] dark:text-[#34D399]">
                          <Award className="h-3 w-3" />
                          達標停利
                        </span>
                      ) : (
                        <span className="num-tabular text-slate-400">
                          距 103 尚差 {(BENCHMARK_INFO.takeProfitRedline - r.simBidPrice).toFixed(2)}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
