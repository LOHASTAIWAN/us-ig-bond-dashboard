import { PortfolioSettings, PortfolioSummary, StressTestSummary } from '../types/bond';

function csvEscape(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportPortfolioCsv(
  summary: PortfolioSummary,
  settings: PortfolioSettings,
  stress: StressTestSummary
): void {
  const rows: (string | number)[][] = [
    ['美國投資級公司債 $30,000 實戰配置試算表（國泰證券複委託小額債）'],
    [
      '匯出時間',
      new Date().toLocaleString('zh-TW'),
      '總預算 (USD)',
      settings.budgetUSD,
      '美元匯率 (TWD)',
      settings.fxRateTWD,
      '買進點差 (%)',
      settings.buySpreadPct,
    ],
    [],
    [
      '發行機構',
      '代號',
      'ISIN',
      '信評',
      '產業',
      '票面利率 (%)',
      '配息月',
      '入帳日',
      '到期日',
      '剩餘年期',
      '存續期',
      '參考價',
      '國泰實際申購價',
      '買價天花板',
      '價格狀態',
      '配置面額 (USD)',
      '權重 (%)',
      '淨價成本 (USD)',
      '到期價差 (USD)',
      '年領息 (USD)',
      '有效 YTW (%)',
      '分批排程',
      '備援策略',
    ],
  ];

  for (const m of summary.bondMetrics) {
    rows.push([
      m.bond.issuer,
      m.bond.ticker,
      m.bond.isin,
      m.bond.rating,
      m.bond.sector,
      m.bond.couponRate.toFixed(2),
      m.bond.couponMonths.map((mo) => `${mo}月`).join('/'),
      `${m.bond.payDay}日`,
      m.bond.maturityDate,
      m.bond.remainingYears.toFixed(1),
      m.bond.duration.toFixed(1),
      m.bond.refPrice.toFixed(2),
      m.bond.userAskPrice.toFixed(2),
      m.bond.maxAcceptablePrice.toFixed(2),
      !m.isActive ? '已停用' : m.isOverPrice ? '超標警示' : '合格區間',
      m.bond.faceValue,
      m.weightPct.toFixed(1),
      m.cleanCost.toFixed(2),
      m.maturityGain.toFixed(2),
      m.annualCoupon.toFixed(2),
      m.effectiveYtw.toFixed(2),
      m.bond.batch,
      m.bond.backupNote,
    ]);
  }

  rows.push([]);
  rows.push(['組合關鍵總覽 KPI']);
  rows.push(['總配置面額 (USD)', summary.totalFaceValue.toFixed(2)]);
  rows.push(['預估淨價成本 (USD)', summary.totalCleanCost.toFixed(2)]);
  rows.push(['剩餘前手息緩衝金 (USD)', summary.remainingBuffer.toFixed(2)]);
  rows.push(['全年免美稅美元配息 (USD)', summary.totalAnnualCoupon.toFixed(2)]);
  rows.push(['全年配息折合台幣 (TWD)', Math.round(summary.totalAnnualCouponTWD)]);
  rows.push(['加權殖利率 YTW (%)', summary.weightedYtw.toFixed(2)]);
  rows.push(['扣點差實拿年化 (%)', summary.netYtwAfterSpread.toFixed(2)]);
  rows.push(['到期百元回歸價差 (USD)', summary.maturityParGain.toFixed(2)]);
  rows.push(['加權存續期 (年)', summary.weightedDuration.toFixed(2)]);
  rows.push(['加權剩餘年期 (年)', summary.weightedRemainingYears.toFixed(2)]);

  rows.push([]);
  rows.push([
    '利率壓力測試摘要',
    `利率變動 ${stress.rateShiftBps} bps`,
    `持有年數 ${stress.holdingYears} 年`,
    `賣出點差 ${stress.sellSpreadPct}%`,
  ]);
  rows.push([
    '路線 A：提早停利總損益 (USD)',
    stress.routeA.totalPnL.toFixed(2),
    '總報酬率 (%)',
    stress.routeA.totalReturnPct.toFixed(2),
  ]);
  rows.push([
    '路線 B：持有至到期總收益 (USD)',
    stress.routeB.totalPnL.toFixed(2),
    '到期本金收回 (USD)',
    stress.routeB.guaranteedPrincipal.toFixed(2),
  ]);

  // UTF-8 with BOM so Excel on Windows/Mac renders Traditional Chinese flawlessly
  const csvContent = '\uFEFF' + rows.map((row) => row.map(csvEscape).join(',')).join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `US_IG_Bond_30K_Portfolio_${dateStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
