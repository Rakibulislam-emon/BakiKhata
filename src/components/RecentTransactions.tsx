"use client";

import { Clock, TrendingDown, TrendingUp, X } from "lucide-react";
import Link from "next/link";
import { Transaction } from "@/types";
import { formatCurrency, formatDateTime } from "@/lib/utils";

interface RecentTransactionsProps {
  transactions: Transaction[];
  onClearRecent: () => void;
  onDeleteTransaction: (id: string) => void;
}

export const RecentTransactions = ({
  transactions,
  onClearRecent,
}: RecentTransactionsProps) => {
  return (
    <section aria-labelledby="recent-transactions-title" className="space-y-4">
      <header className="flex items-center justify-between gap-3">
        <div>
          <h2
            id="recent-transactions-title"
            className="text-lg font-semibold text-slate-900"
          >
            সাম্প্রতিক লেনদেন
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {transactions.length > 0
              ? `সর্বশেষ ${transactions.length}টি হিসাব`
              : "নতুন লেনদেন এখানে দেখা যাবে"}
          </p>
        </div>
        {transactions.length > 0 && (
          <button
            type="button"
            onClick={onClearRecent}
            className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 sm:px-3"
          >
            <X aria-hidden="true" className="h-4 w-4" />
            <span>তালিকা পরিষ্কার</span>
          </button>
        )}
      </header>

      {transactions.length === 0 ? (
        <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 text-center">
          <Clock
            aria-hidden="true"
            className="mb-3 h-8 w-8 text-slate-400"
          />
          <p className="font-medium text-slate-800">
            এখনো কোনো সাম্প্রতিক লেনদেন নেই
          </p>
          <p className="mt-1 text-sm text-slate-500">
            নতুন হিসাব যোগ করলে সেটি এই তালিকায় দেখা যাবে।
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
          {transactions.map((transaction) => {
            const isReceivable = transaction.amount >= 0;
            const isPaid = transaction.isPaid;
            const route = isReceivable ? "receivables" : "payables";
            const amountColor = isPaid
              ? "text-slate-600"
              : isReceivable
                ? "text-emerald-700"
                : "text-indigo-700";

            return (
              <li key={transaction.id}>
                <Link
                  href={`/dashboard/${route}/${encodeURIComponent(
                    transaction.customerName,
                  )}`}
                  className="group flex min-h-[76px] items-center justify-between gap-3 px-3 py-3 transition-colors hover:bg-slate-50 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-600 sm:px-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-semibold ${
                        isPaid
                          ? "bg-slate-100 text-slate-600"
                          : isReceivable
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-indigo-50 text-indigo-700"
                      }`}
                    >
                      {transaction.customerName.charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-slate-900">
                        {transaction.customerName}
                      </span>
                      <span className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-slate-500">
                        <Clock
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0"
                        />
                        <span className="shrink-0">
                          {formatDateTime(transaction.date)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">
                          {transaction.description || "কোনো বিবরণ নেই"}
                        </span>
                      </span>
                    </span>
                  </div>

                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <span
                      className={`flex items-center gap-1 text-sm font-semibold tabular-nums sm:text-base ${amountColor}`}
                    >
                      {isReceivable ? (
                        <TrendingUp
                          aria-hidden="true"
                          className="h-3.5 w-3.5"
                        />
                      ) : (
                        <TrendingDown
                          aria-hidden="true"
                          className="h-3.5 w-3.5"
                        />
                      )}
                      {formatCurrency(Math.abs(transaction.amount))}
                    </span>
                    <span
                      className={`text-xs ${
                        isPaid
                          ? "text-slate-500"
                          : isReceivable
                            ? "text-emerald-700"
                            : "text-indigo-700"
                      }`}
                    >
                      {isPaid ? "পরিশোধিত" : isReceivable ? "পাওনা" : "জমা"}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
