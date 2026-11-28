"use client";

import { ArrowDownLeft, ArrowUpRight, Users, Wallet } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface BentoStatsProps {
  totalBaki: number;
  totalDena: number;
  todayBaki: number;
  todayJoma: number;
  transactionCount: number;
  customerCount: number;
}

export function BentoStats({
  totalBaki,
  totalDena,
  todayBaki,
  todayJoma,
  transactionCount,
  customerCount,
}: BentoStatsProps) {
  const netBalance = totalBaki + totalDena;

  return (
    <section
      aria-label="ব্যবসার হিসাবের সারাংশ"
      className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-12"
    >
      <div className="col-span-2 flex min-h-[220px] flex-col justify-between rounded-2xl border border-border border-l-4 border-l-emerald-600 bg-card p-5 text-foreground dark:border-white/10 dark:border-l-emerald-500 dark:bg-slate-950 dark:text-white sm:p-6 xl:col-span-6">
        <div>
          <div className="flex items-center gap-3 text-muted-foreground dark:text-slate-300">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-white/10 dark:text-primary-400">
              <Wallet
                aria-hidden="true"
                className="h-5 w-5 text-emerald-700 dark:text-primary-400"
              />
            </span>
            <span className="text-sm font-medium">নিট বাকি</span>
          </div>
          <p className="mt-4 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            {formatCurrency(netBalance)}
          </p>
          <p className="mt-2 text-sm text-muted-foreground dark:text-slate-400">
            মোট পাওনা থেকে মোট জমা বাদে
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-border pt-4 dark:border-white/10">
          <div>
            <p className="text-xs text-muted-foreground dark:text-slate-400">মোট পাওনা</p>
            <p className="mt-1 whitespace-nowrap text-base font-semibold text-emerald-700 dark:text-emerald-300 sm:text-lg">
              {formatCurrency(totalBaki)}
            </p>
          </div>
          <div className="border-l border-border pl-3 dark:border-white/10 sm:pl-4">
            <p className="text-xs text-muted-foreground dark:text-slate-400">মোট জমা</p>
            <p className="mt-1 whitespace-nowrap text-base font-semibold text-indigo-700 dark:text-indigo-300 sm:text-lg">
              {formatCurrency(Math.abs(totalDena))}
            </p>
          </div>
        </div>
      </div>

      <div className="col-span-1 flex min-h-[150px] flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 xl:col-span-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
          <ArrowUpRight aria-hidden="true" className="h-5 w-5" />
        </span>
        <div className="mt-5">
          <p className="text-sm text-slate-500">আজকের পাওনা</p>
          <p className="mt-1 whitespace-nowrap text-xl font-semibold text-slate-900 sm:text-2xl">
            {formatCurrency(todayBaki)}
          </p>
        </div>
      </div>

      <div className="col-span-1 flex min-h-[150px] flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 xl:col-span-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
          <ArrowDownLeft aria-hidden="true" className="h-5 w-5" />
        </span>
        <div className="mt-5">
          <p className="text-sm text-slate-500">আজকের জমা</p>
          <p className="mt-1 whitespace-nowrap text-xl font-semibold text-slate-900 sm:text-2xl">
            {formatCurrency(todayJoma)}
          </p>
        </div>
      </div>

      <div className="col-span-2 grid grid-cols-2 divide-x divide-slate-200 rounded-2xl border border-slate-200 bg-white xl:col-span-12">
        <div className="flex items-center gap-3 p-4 sm:px-5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            <Wallet aria-hidden="true" className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs text-slate-500 sm:text-sm">মোট লেনদেন</p>
            <p className="text-lg font-semibold text-slate-900 sm:text-xl">
              {transactionCount}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 p-4 sm:px-5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            <Users aria-hidden="true" className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs text-slate-500 sm:text-sm">মোট গ্রাহক</p>
            <p className="text-lg font-semibold text-slate-900 sm:text-xl">
              {customerCount}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
