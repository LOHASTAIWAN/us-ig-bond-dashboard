import { BENCHMARK_INFO } from '../data/defaultPortfolio';
import {
  BondItem,
  BondMetrics,
  BondStressResult,
  BreakdownSlice,
  CreditRating,
  MaturityLadderItem,
  MonthlyCashflow,
  PortfolioSettings,
  PortfolioSummary,
  StressTestSummary,
} from '../types/bond';

const SECTOR_COLORS = ['#D4AF37', '#10B981', '#38BDF8', '#F59E0B', '#A3B18A', '#94A3B8'];
const RATING_COLORS: Record<string, string> = {
  'AA+': '#10B981',
  AA: '#34D399',
  'AA-': '#D4AF37',
  'A+': '#38BDF8',
  A: '#60A5FA',
  'A-': '#F59E0B',
};

const AA_MINUS_OR_ABOVE = new Set<CreditRating>(['AAA', 'AA+', 'AA', 'AA-']);
const A_PLUS_OR_ABOVE = new Set<CreditRating>(['AAA', 'AA+', 'AA', 'AA-', 'A+']);

export function safeNumber(value: number, fallback = 0): number {
  return Number.isFinite(value) ? value : fallback;
}

/**
 * Solves semi-annual bond yield-to-maturity (%) for a given clean price, coupon rate (%), and remaining years.
 * Used only to compute the exact yield delta when the user edits userAskPrice away from refPrice.
 */
function solveSemiAnnualYtm(
  price: number,
  couponRatePct: number,
  remainingYears: number
): number {
  const cleanPrice = Math.max(10, Math.min(200, safeNumber(price, 100)));
  const periods = Math.max(0.5, safeNumber(remainingYears, 5) * 2);
  const halfCoupon = safeNumber(couponRatePct, 5) / 2;

  let y = Math.max(0.005, (couponRatePct + (100 - cleanPrice) / Math.max(remainingYears, 0.5)) / 100);

  for (let iter = 0; iter < 30; iter += 1) {
    const r = y / 2;
    const onePlusR = 1 + r;
    const discount = Math.pow(onePlusR, -periods);

    const pvCoupons = r > 1e-7 ? halfCoupon * ((1 - discount) / r) : halfCoupon * periods;
    const pvPar = 100 * discount;
    const f = pvCoupons + pvPar - cleanPrice;

    if (Math.abs(f) < 1e-7) break;

    // Numerical derivative wrt y (central difference) for rock-solid convergence across fractional periods
    const h = 1e-5;
    const r2 = (y + h) / 2;
    const disc2 = Math.pow(1 + r2, -periods);
    const f2 =
      (r2 > 1e-7 ? halfCoupon * ((1 - disc2) / r2) : halfCoupon * periods) +
      100 * disc2 -
      cleanPrice;

    const df = (f2 - f) / h;
    if (Math.abs(df) < 1e-9) break;

    const nextY = y - f / df;
    y = Math.max(-0.05, Math.min(0.4, nextY));
  }

  return y * 100;
}

export function computeEffectiveYtw(bond: BondItem): number {
  const ask = safeNumber(bond.userAskPrice, bond.refPrice);
  if (Math.abs(ask - bond.refPrice) < 1e-6) {
    return bond.ytw;
  }
  const refSolved = solveSemiAnnualYtm(bond.refPrice, bond.couponRate, bond.remainingYears);
  const askSolved = solveSemiAnnualYtm(ask, bond.couponRate, bond.remainingYears);
  return Math.max(0, safeNumber(bond.ytw + (askSolved - refSolved), bond.ytw));
}

export function computePortfolioSummary(
  bonds: BondItem[],
  settings: PortfolioSettings
): PortfolioSummary {
  const budgetUSD = Math.max(0, safeNumber(settings.budgetUSD, 30000));
  const fxRateTWD = Math.max(1, safeNumber(settings.fxRateTWD, 32.99));
  const buySpreadPct = Math.max(0, safeNumber(settings.buySpreadPct, 1.2));

  const totalFaceValue = bonds.reduce((acc, b) => acc + Math.max(0, safeNumber(b.faceValue, 0)), 0);

  const bondMetrics: BondMetrics[] = bonds.map((bond) => {
    const face = Math.max(0, safeNumber(bond.faceValue, 0));
    const ask = Math.max(1, safeNumber(bond.userAskPrice, bond.refPrice));
    const isActive = face > 0;
    const cleanCost = (face * ask) / 100;
    const maturityGain = face - cleanCost;
    const maturityGainPct = cleanCost > 0 ? (maturityGain / cleanCost) * 100 : 0;
    const annualCoupon = (face * bond.couponRate) / 100;
    const semiAnnualCoupon = annualCoupon / 2;
    const effectiveYtw = computeEffectiveYtw(bond);
    const weightPct = totalFaceValue > 0 ? (face / totalFaceValue) * 100 : 0;
    const priceDiffFromMax = ask - bond.maxAcceptablePrice;
    const isOverPrice = isActive && priceDiffFromMax > 1e-6;
    const isOverConcentrated = isActive && weightPct > BENCHMARK_INFO.concentrationLimitPct + 1e-6;
    const isFirstBatch = bond.batch.includes('第1批');

    return {
      bond,
      isActive,
      cleanCost,
      maturityGain,
      maturityGainPct,
      annualCoupon,
      semiAnnualCoupon,
      effectiveYtw,
      weightPct,
      isOverPrice,
      priceDiffFromMax,
      isOverConcentrated,
      isFirstBatch,
    };
  });

  const activeMetrics = bondMetrics.filter((m) => m.isActive);
  const totalCleanCost = activeMetrics.reduce((acc, m) => acc + m.cleanCost, 0);
  const remainingBuffer = budgetUSD - totalCleanCost;
  const bufferStatus: PortfolioSummary['bufferStatus'] =
    remainingBuffer < 0
      ? 'overspent'
      : remainingBuffer < BENCHMARK_INFO.lowBufferThresholdUSD
        ? 'low'
        : 'healthy';

  const totalAnnualCoupon = activeMetrics.reduce((acc, m) => acc + m.annualCoupon, 0);
  const totalAnnualCouponTWD = totalAnnualCoupon * fxRateTWD;
  const monthlyAvgCouponUSD = totalAnnualCoupon / 12;
  const monthlyAvgCouponTWD = totalAnnualCouponTWD / 12;

  const maturityParGain = totalFaceValue - totalCleanCost;
  const maturityParGainPct = totalCleanCost > 0 ? (maturityParGain / totalCleanCost) * 100 : 0;

  // Clean-cost weighted YTW matches institutional invested-capital return and aligns to 5.76% baseline
  const weightedYtw =
    totalCleanCost > 0
      ? activeMetrics.reduce((acc, m) => acc + m.cleanCost * m.effectiveYtw, 0) / totalCleanCost
      : 0;

  // Face-value weighted duration (6.68y) & remaining years (8.56y)
  const weightedDuration =
    totalFaceValue > 0
      ? activeMetrics.reduce((acc, m) => acc + m.bond.faceValue * m.bond.duration, 0) /
        totalFaceValue
      : 0;

  const weightedRemainingYears =
    totalFaceValue > 0
      ? activeMetrics.reduce((acc, m) => acc + m.bond.faceValue * m.bond.remainingYears, 0) /
        totalFaceValue
      : 0;

  const spreadAmortizationPct =
    weightedRemainingYears > 0 ? buySpreadPct / weightedRemainingYears : 0;
  const netYtwAfterSpread = Math.max(0, weightedYtw - spreadAmortizationPct);

  const aaMinusFace = activeMetrics
    .filter((m) => AA_MINUS_OR_ABOVE.has(m.bond.rating))
    .reduce((acc, m) => acc + m.bond.faceValue, 0);
  const aPlusFace = activeMetrics
    .filter((m) => A_PLUS_OR_ABOVE.has(m.bond.rating))
    .reduce((acc, m) => acc + m.bond.faceValue, 0);

  const aaMinusOrAbovePct = totalFaceValue > 0 ? (aaMinusFace / totalFaceValue) * 100 : 0;
  const aPlusOrAbovePct = totalFaceValue > 0 ? (aPlusFace / totalFaceValue) * 100 : 0;

  // Monthly Cashflow (1..12)
  const monthlyCashflow: MonthlyCashflow[] = Array.from({ length: 12 }, (_, idx) => {
    const month = idx + 1;
    const items = activeMetrics
      .filter((m) => m.bond.couponMonths.includes(month))
      .map((m) => ({
        bondId: m.bond.id,
        ticker: m.bond.ticker,
        issuer: m.bond.issuer,
        payDay: m.bond.payDay,
        amountUSD: m.semiAnnualCoupon,
        amountTWD: m.semiAnnualCoupon * fxRateTWD,
      }));
    const totalUSD = items.reduce((acc, item) => acc + item.amountUSD, 0);
    return {
      month,
      label: `${month}月`,
      shortLabel: `${month}M`,
      totalUSD,
      totalTWD: totalUSD * fxRateTWD,
      items,
    };
  });

  // Maturity Ladder grouped by year
  const ladderMap = new Map<string, MaturityLadderItem>();
  for (const m of activeMetrics) {
    const year = m.bond.maturityDate.slice(0, 4);
    const existing = ladderMap.get(year);
    const entry = {
      ticker: m.bond.ticker,
      issuer: m.bond.issuer,
      maturityDate: m.bond.maturityDate,
      faceValue: m.bond.faceValue,
    };
    if (existing) {
      existing.faceValue += m.bond.faceValue;
      existing.bonds.push(entry);
    } else {
      ladderMap.set(year, {
        year,
        faceValue: m.bond.faceValue,
        sharePct: 0,
        bonds: [entry],
      });
    }
  }
  const maturityLadder = Array.from(ladderMap.values())
    .sort((a, b) => Number(a.year) - Number(b.year))
    .map((item) => ({
      ...item,
      sharePct: totalFaceValue > 0 ? (item.faceValue / totalFaceValue) * 100 : 0,
    }));

  // Sector breakdown
  const sectorMap = new Map<string, number>();
  for (const m of activeMetrics) {
    sectorMap.set(m.bond.sector, (sectorMap.get(m.bond.sector) ?? 0) + m.bond.faceValue);
  }
  const sectorBreakdown: BreakdownSlice[] = Array.from(sectorMap.entries()).map(
    ([name, value], idx) => ({
      name,
      value,
      sharePct: totalFaceValue > 0 ? (value / totalFaceValue) * 100 : 0,
      color: SECTOR_COLORS[idx % SECTOR_COLORS.length],
    })
  );

  // Rating breakdown
  const ratingOrder: CreditRating[] = ['AAA', 'AA+', 'AA', 'AA-', 'A+', 'A', 'A-', 'BBB+'];
  const ratingMap = new Map<CreditRating, number>();
  for (const m of activeMetrics) {
    ratingMap.set(m.bond.rating, (ratingMap.get(m.bond.rating) ?? 0) + m.bond.faceValue);
  }
  const ratingBreakdown: BreakdownSlice[] = ratingOrder
    .filter((r) => (ratingMap.get(r) ?? 0) > 0)
    .map((rating) => {
      const value = ratingMap.get(rating) ?? 0;
      return {
        name: rating,
        value,
        sharePct: totalFaceValue > 0 ? (value / totalFaceValue) * 100 : 0,
        color: RATING_COLORS[rating] ?? '#94A3B8',
      };
    });

  return {
    activeBondCount: activeMetrics.length,
    totalFaceValue,
    totalCleanCost,
    remainingBuffer,
    bufferStatus,
    totalAnnualCoupon,
    totalAnnualCouponTWD,
    monthlyAvgCouponUSD,
    monthlyAvgCouponTWD,
    maturityParGain,
    maturityParGainPct,
    weightedYtw,
    spreadAmortizationPct,
    netYtwAfterSpread,
    weightedDuration,
    weightedRemainingYears,
    aaMinusOrAbovePct,
    aPlusOrAbovePct,
    overPriceCount: activeMetrics.filter((m) => m.isOverPrice).length,
    overConcentratedCount: activeMetrics.filter((m) => m.isOverConcentrated).length,
    bondMetrics,
    monthlyCashflow,
    maturityLadder,
    sectorBreakdown,
    ratingBreakdown,
  };
}

export function computeStressTest(
  bonds: BondItem[],
  settings: PortfolioSettings,
  summary: PortfolioSummary,
  useConvexity: boolean
): StressTestSummary {
  const rateShiftBps = safeNumber(settings.rateShiftBps, 0);
  const holdingYears = Math.max(0.25, safeNumber(settings.holdingYearsBeforeSell, 2.0));
  const sellSpreadPct = Math.max(0, safeNumber(settings.sellSpreadPct, 1.5));
  const deltaY = rateShiftBps / 10000;

  const bondResults: BondStressResult[] = bonds.map((bond) => {
    const face = Math.max(0, safeNumber(bond.faceValue, 0));
    const ask = Math.max(1, safeNumber(bond.userAskPrice, bond.refPrice));
    const isActive = face > 0;
    const cleanCost = (face * ask) / 100;
    const annualCoupon = (face * bond.couponRate) / 100;

    // Modified duration linear shift + optional positive convexity adjustment
    const linearShift = -deltaY * bond.duration;
    const convexity = bond.duration * (bond.duration + 1);
    const convexityShift = useConvexity ? 0.5 * convexity * deltaY * deltaY : 0;

    const simMidPrice = Math.max(1, ask * (1 + linearShift + convexityShift));
    const simBidPrice = Math.max(1, simMidPrice * (1 - sellSpreadPct / 100));
    const priceChangePct = ((simBidPrice - ask) / ask) * 100;

    const pricePnL = ((simBidPrice - ask) / 100) * face;
    const couponCollected = annualCoupon * holdingYears;
    const earlyExitTotalPnL = pricePnL + couponCollected;
    const earlyExitReturnPct = cleanCost > 0 ? (earlyExitTotalPnL / cleanCost) * 100 : 0;

    const triggeredTakeProfit =
      isActive && simBidPrice >= BENCHMARK_INFO.takeProfitRedline - 1e-6;

    const holdToMaturityCoupons = annualCoupon * bond.remainingYears;
    const holdToMaturityPnL = face - cleanCost + holdToMaturityCoupons;

    return {
      bond,
      isActive,
      simMidPrice,
      simBidPrice,
      priceChangePct,
      pricePnL,
      couponCollected,
      earlyExitTotalPnL,
      earlyExitReturnPct,
      triggeredTakeProfit,
      holdToMaturityCoupons,
      holdToMaturityPnL,
    };
  });

  const activeResults = bondResults.filter((r) => r.isActive);
  const simBidProceeds = activeResults.reduce(
    (acc, r) => acc + (r.simBidPrice / 100) * r.bond.faceValue,
    0
  );
  const pricePnL = activeResults.reduce((acc, r) => acc + r.pricePnL, 0);
  const couponsCollected = activeResults.reduce((acc, r) => acc + r.couponCollected, 0);
  const totalPnL = pricePnL + couponsCollected;
  const totalReturnPct =
    summary.totalCleanCost > 0 ? (totalPnL / summary.totalCleanCost) * 100 : 0;

  const grossMultiple =
    summary.totalCleanCost > 0 ? 1 + totalPnL / summary.totalCleanCost : 1;
  const annualizedReturnPct =
    grossMultiple > 0 && holdingYears > 0
      ? (Math.pow(grossMultiple, 1 / holdingYears) - 1) * 100
      : 0;

  const cumulativeCoupons = activeResults.reduce((acc, r) => acc + r.holdToMaturityCoupons, 0);
  const htmTotalPnL = summary.maturityParGain + cumulativeCoupons;
  const htmTotalReturnPct =
    summary.totalCleanCost > 0 ? (htmTotalPnL / summary.totalCleanCost) * 100 : 0;

  return {
    rateShiftBps,
    holdingYears,
    sellSpreadPct,
    useConvexity,
    bondResults,
    triggeredBonds: activeResults.filter((r) => r.triggeredTakeProfit),
    routeA: {
      simBidProceeds,
      pricePnL,
      couponsCollected,
      totalPnL,
      totalReturnPct,
      annualizedReturnPct,
    },
    routeB: {
      guaranteedPrincipal: summary.totalFaceValue,
      parPullGain: summary.maturityParGain,
      cumulativeCoupons,
      totalPnL: htmTotalPnL,
      totalReturnPct: htmTotalReturnPct,
      lockedYtwPct: summary.weightedYtw,
      netYtwPct: summary.netYtwAfterSpread,
    },
  };
}

export function formatUSD(value: number, decimals = 2, showSign = false): string {
  const num = safeNumber(value, 0);
  const absFormatted = Math.abs(num).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  if (num < 0) return `-$${absFormatted}`;
  if (showSign && num > 0) return `+$${absFormatted}`;
  return `$${absFormatted}`;
}

export function formatTWD(value: number, showSign = false): string {
  const num = Math.round(safeNumber(value, 0));
  const absFormatted = Math.abs(num).toLocaleString('zh-TW');
  if (num < 0) return `-NT$ ${absFormatted}`;
  if (showSign && num > 0) return `+NT$ ${absFormatted}`;
  return `NT$ ${absFormatted}`;
}

export function formatPct(value: number, decimals = 2, showSign = false): string {
  const num = safeNumber(value, 0);
  const absFormatted = Math.abs(num).toFixed(decimals);
  if (num < 0) return `-${absFormatted}%`;
  if (showSign && num > 0) return `+${absFormatted}%`;
  return `${absFormatted}%`;
}
