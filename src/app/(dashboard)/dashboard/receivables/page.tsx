"use client";

import { useTransactionsContext } from "@/context/TransactionsContext";
import { CustomerList } from "@/components/CustomerList";
import { FullPageLoader } from "@/components/ui/LoadingSpinner";
import { useMemo, useState } from "react";
import { useScrollRestoration } from "@/hooks/useScrollRestoration";
import { useRouter } from "next/navigation";
import { Search, Plus, X, TrendingUp, ChevronLeft } from "lucide-react";
import { CustomerSummary, Transaction } from "@/types";
import { m, AnimatePresence } from "@/lib/framer";

export default function CustomersPage() {
  const { transactions, loading } = useTransactionsContext();
  const [searchTerm, setSearchTerm] = useState("");
  const router = useRouter();
  const { saveScroll } = useScrollRestoration("receivables");

  const customerSummaries = useMemo(() => {
    const customerMap = new Map<string, Transaction[]>();

    // Process all transactions to get accurate balances
    transactions.forEach((transaction) => {
      const name = transaction.customerName.toLowerCase().trim();
      if (!customerMap.has(name)) customerMap.set(name, []);
      customerMap.get(name)!.push(transaction);
    });

    const summaries: CustomerSummary[] = [];
    customerMap.forEach((txns, name) => {
      // Calculate net unpaid balance (sum of all unpaid transactions: +/-)
      const totalBaki = txns
        .filter((t) => !t.isPaid)
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);

      if (totalBaki > 0 || (totalBaki === 0 && txns.some(t => t.isPaid))) {
        const sortedTxns = txns.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
        );
        summaries.push({
          name: txns[0].customerName, // Use original casing
          transactions: sortedTxns,
          lastTransaction: sortedTxns[0]?.date || "",
        });
      }
    });

    return summaries.sort(
      (a, b) =>
        new Date(b.lastTransaction).getTime() -
        new Date(a.lastTransaction).getTime(),
    );
  }, [transactions]);

  const handleSelectCustomer = (name: string) => {
    saveScroll();
    router.push(`/dashboard/receivables/${encodeURIComponent(name)}`);
  };

  if (loading && transactions.length === 0) {
    return <FullPageLoader />;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-24">
        <m.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 border border-slate-200 dark:border-white/10 shadow-sm"
        >
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <m.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => router.back()}
                  className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-primary-600 transition-colors"
                  aria-label="পেছনে যান"
                >
                  <ChevronLeft className="w-5 h-5" />
                </m.button>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
                </div>
                <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
                  পাওনা তালিকা
                </h1>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-lg leading-relaxed">
                যাদের কাছে আপনি টাকা পাবেন তাদের তালিকা। বিস্তারিত দেখতে নামের
                উপর ক্লিক করুন।
              </p>
            </div>

            <div className="w-full md:w-80">
              <label
                htmlFor="receivables-search"
                className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                গ্রাহক খুঁজুন
              </label>
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  id="receivables-search"
                  type="text"
                  placeholder="গ্রাহকের নাম খুঁজুন..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full min-h-[44px] pl-10 pr-10 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-slate-800 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-colors placeholder:text-slate-400 text-sm text-slate-700 dark:text-slate-200"
                />
                <AnimatePresence>
                  {searchTerm && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 z-10">
                      <m.button
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        onClick={() => setSearchTerm("")}
                        className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-500 hover:text-rose-600 transition-colors"
                        aria-label="অনুসন্ধান মুছুন"
                      >
                        <X className="w-4 h-4" />
                      </m.button>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </m.div>

        <CustomerList
          customerSummaries={customerSummaries}
          searchTerm={searchTerm}
          onSelectCustomer={handleSelectCustomer}
          baseHref="/dashboard/receivables"
        />
    </div>
  );
}
