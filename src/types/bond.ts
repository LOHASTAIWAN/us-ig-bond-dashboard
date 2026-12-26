export type CreditRating = 'AAA' | 'AA+' | 'AA' | 'AA-' | 'A+' | 'A' | 'A-' | 'BBB+';

export interface PortfolioSettings {
  budgetUSD: number;
  fxRateTWD: number;
  buySpreadPct: number;
  sellSpreadPct: number;
  rateShiftBps: number;
  holdingYearsBeforeSell: number;
}

export interface BondItem {
  id: string;
  issuer: string;
  ticker: string;
  isin: string;
  rating: CreditRating;
  sector: string;
  couponRate: number;
  maturityDate: string;
  remainingYears: number;
  duration: number;
  refPrice: number;
  userAskPrice: number;
  maxAcceptablePrice: number;
  ytw: number;
  spreadBps: number;
  faceValue: number;
  couponMonths: number[];
  payDay: number;
  batch: string;
  backupNote: string;
}

export interface ChecklistItem {
  id: string;
  stepNumber: number;
  title: string;
  description: string;
  tag: string;
  severity: 'critical' | 'discipline' | 'rule';
}

export interface PersistedState {
  settings: PortfolioSettings;
  bonds: BondItem[];
  checkedIds: string[];
  theme: 'dark' | 'light';
  useConvexity: boolean;
}

export interface BondMetrics {
  bond: BondItem;
  isActive: boolean;
  cleanCost: number;
  maturityGain: number;
  maturityGainPct: number;
  annualCoupon: number;
  semiAnnualCoupon: number;
  effectiveYtw: number;
  weightPct: number;
  isOverPrice: boolean;
  priceDiffFromMax: number;
  isOverConcentrated: boolean;
  isFirstBatch: boolean;
}

export interface MonthlyCashflowEntry {
  bondId: string;
  ticker: string;
  issuer: string;
  payDay: number;
  amountUSD: number;
  amountTWD: number;
}

export interface MonthlyCashflow {
  month: number;
  label: string;
  shortLabel: string;
  totalUSD: number;
  totalTWD: number;
  items: MonthlyCashflowEntry[];
}

export interface MaturityLadderItem {
  year: string;
  faceValue: number;
  sharePct: number;
  bonds: { ticker: string; issuer: string; maturityDate: string; faceValue: number }[];
}

export interface BreakdownSlice {
  name: string;
  value: number;
  sharePct: number;
  color: string;
}

export interface PortfolioSummary {
  activeBondCount: number;
  totalFaceValue: number;
  totalCleanCost: number;
  remainingBuffer: number;
  bufferStatus: 'healthy' | 'low' | 'overspent';
  totalAnnualCoupon: number;
  totalAnnualCouponTWD: number;
  monthlyAvgCouponUSD: number;
  monthlyAvgCouponTWD: number;
  maturityParGain: number;
  maturityParGainPct: number;
  weightedYtw: number;
  spreadAmortizationPct: number;
  netYtwAfterSpread: number;
  weightedDuration: number;
  weightedRemainingYears: number;
  aaMinusOrAbovePct: number;
  aPlusOrAbovePct: number;
  overPriceCount: number;
  overConcentratedCount: number;
  bondMetrics: BondMetrics[];
  monthlyCashflow: MonthlyCashflow[];
  maturityLadder: MaturityLadderItem[];
  sectorBreakdown: BreakdownSlice[];
  ratingBreakdown: BreakdownSlice[];
}

export interface BondStressResult {
  bond: BondItem;
  isActive: boolean;
  simMidPrice: number;
  simBidPrice: number;
  priceChangePct: number;
  pricePnL: number;
  couponCollected: number;
  earlyExitTotalPnL: number;
  earlyExitReturnPct: number;
  triggeredTakeProfit: boolean;
  holdToMaturityCoupons: number;
  holdToMaturityPnL: number;
}

export interface StressTestSummary {
  rateShiftBps: number;
  holdingYears: number;
  sellSpreadPct: number;
  useConvexity: boolean;
  bondResults: BondStressResult[];
  triggeredBonds: BondStressResult[];
  routeA: {
    simBidProceeds: number;
    pricePnL: number;
    couponsCollected: number;
    totalPnL: number;
    totalReturnPct: number;
    annualizedReturnPct: number;
  };
  routeB: {
    guaranteedPrincipal: number;
    parPullGain: number;
    cumulativeCoupons: number;
    totalPnL: number;
    totalReturnPct: number;
    lockedYtwPct: number;
    netYtwPct: number;
  };
}
