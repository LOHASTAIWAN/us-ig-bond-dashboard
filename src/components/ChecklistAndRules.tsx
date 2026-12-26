import React from 'react';
import {
  BookOpen,
  Check,
  CheckCheck,
  ClipboardCheck,
  ShieldAlert,
} from 'lucide-react';
import {
  CONTRACT_QUICK_REFERENCE,
  PRE_ORDER_CHECKLIST,
} from '../data/defaultPortfolio';

interface ChecklistAndRulesProps {
  checkedIds: string[];
  onToggleCheck: (id: string) => void;
  onSetAllChecks: (checked: boolean) => void;
}

export const ChecklistAndRules: React.FC<ChecklistAndRulesProps> = ({
  checkedIds,
  onToggleCheck,
  onSetAllChecks,
}) => {
  const total = PRE_ORDER_CHECKLIST.length;
  const completed = PRE_ORDER_CHECKLIST.filter((item) => checkedIds.includes(item.id)).length;
  const progressPct = total > 0 ? (completed / total) * 100 : 0;
  const allDone = completed === total;

  return (
    <section
      aria-label="國泰複委託下單前 4 步防雷檢核與合約條款快查"
      className="grid grid-cols-1 gap-5 xl:grid-cols-12"
    >
      {/* Left: 4-Step Interactive Checklist */}
      <div className="pw-card p-5 xl:col-span-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <ClipboardCheck className="h-4 w-4 text-[#B8921F] dark:text-[#D4AF37]" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                國泰證券複委託「下單前 4 步防雷檢核清單」
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              勾選進度自動儲存於瀏覽器，每次下單前逐項確認，杜絕溢價、匯損與假日撤單。
            </p>
          </div>

          <div className="no-print flex items-center gap-2">
            <span
              className={`num-tabular rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                allDone
                  ? 'border-[#10B981]/40 bg-[#10B981]/15 text-[#047857] dark:text-[#34D399]'
                  : 'border-[#D4AF37]/40 bg-[#D4AF37]/12 text-[#8E6F12] dark:text-[#E6C86E]'
              }`}
            >
              {completed} / {total} 已完成
            </span>
            <button
              type="button"
              onClick={() => onSetAllChecks(!allDone)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2D9] bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-[#D4AF37]/50 dark:border-[#1F2937] dark:bg-[#0B1120] dark:text-slate-300"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              <span>{allDone ? '全部取消' : '全部勾選'}</span>
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                allDone ? 'bg-[#10B981]' : 'bg-[#D4AF37]'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Checklist Items */}
        <div className="mt-4 space-y-2.5">
          {PRE_ORDER_CHECKLIST.map((item) => {
            const isChecked = checkedIds.includes(item.id);
            return (
              <button
                key={item.id}
                id={item.id}
                type="button"
                role="checkbox"
                aria-checked={isChecked}
                onClick={() => onToggleCheck(item.id)}
                className={`flex w-full items-start gap-3.5 rounded-xl border p-3.5 text-left transition ${
                  isChecked
                    ? 'border-[#10B981]/35 bg-[#10B981]/[0.06]'
                    : 'border-[#E5E2D9] bg-[#FAF9F6] hover:border-[#D4AF37]/50 dark:border-[#1F2937] dark:bg-[#0B1120]/70 dark:hover:border-[#D4AF37]/40'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                    isChecked
                      ? 'border-[#10B981] bg-[#10B981] text-white'
                      : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-[#111827]'
                  }`}
                >
                  {isChecked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="num-tabular text-xs font-bold text-[#9A7A18] dark:text-[#D4AF37]">
                      STEP {item.stepNumber}
                    </span>
                    <span
                      className={`text-sm font-bold ${
                        isChecked
                          ? 'text-slate-500 line-through dark:text-slate-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {item.title}
                    </span>
                    <span className="rounded-md bg-slate-200/75 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {item.tag}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Contract Quick Reference */}
      <div className="pw-card flex flex-col justify-between p-5 xl:col-span-5">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#B8921F] dark:text-[#D4AF37]" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              國泰複委託小額債・合約條款快查
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            實戰交易核心規範摘要，避免踩中通路交易規則與交割陷阱。
          </p>

          <dl className="mt-4 divide-y divide-[#E5E2D9]/80 dark:divide-[#1F2937]">
            {CONTRACT_QUICK_REFERENCE.map((rule) => (
              <div key={rule.label} className="py-2.5 first:pt-0 last:pb-0">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#8E6F12] dark:text-[#D4AF37]">
                  {rule.label}
                </dt>
                <dd className="mt-0.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                  {rule.value}
                </dd>
                <dd className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {rule.note}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/[0.07] p-3 text-[11px] leading-relaxed text-amber-800 dark:text-amber-200/90">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" />
          <span>
            下單實務提醒：若市場報價異常跳高，請先點擊上方試算表的「資訊圖示」查閱平替券 ISIN，嚴守買價天花板紀律。
          </span>
        </div>
      </div>
    </section>
  );
};
