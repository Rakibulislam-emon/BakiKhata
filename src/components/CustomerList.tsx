import React, { useState, useRef, useEffect } from "react";
import { CustomerSummary } from "@/types";
import { formatCurrency, formatDateTime } from "@/lib/utils"; // Using formatDateTime for consistency
import { getDailyCreditSummary } from "@/lib/dailyCreditSummary";
import { m, AnimatePresence } from "@/lib/framer";
import { useRouter } from "next/navigation";
import {
  Trash2,
  Users,
  Search,
  X,
  Plus,
  ArrowUpDown,
  TrendingUp,
  TrendingDown,
  Clock,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  CheckCircle2,
  CalendarDays,
} from "lucide-react";

interface CustomerListProps {
  customerSummaries: CustomerSummary[];
  searchTerm: string;
  onSelectCustomer: (name: string) => void;
  baseHref?: string;
}

type FilterStatus = "all" | "unpaid" | "paid";
type SortOption = "recent" | "highest_balance" | "lowest_balance";

export const CustomerList = ({
  customerSummaries,
  searchTerm,
  onSelectCustomer,
  baseHref,
}: CustomerListProps) => {
  const router = useRouter();
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("unpaid");
  const [sortBy, setSortBy] = useState<SortOption>("recent");
  const [isSortOpen, setIsSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);
  const pageStorageKey = baseHref ? `customer-list-page-${baseHref}` : null;
  const [hasRestoredPage, setHasRestoredPage] = useState(!pageStorageKey);
  const previousFilters = useRef({ searchTerm, filterStatus, sortBy });
  const filtersChangedSinceRender = useRef(false);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setIsSortOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredAndSortedCustomers = customerSummaries
    .filter((c) => {
      const totalBaki = c.transactions
        .filter((t) => !t.isPaid)
        .reduce((sum, t) => sum + t.amount, 0);
      const balance = totalBaki;
      const isPaidOff = balance === 0;

      const lowerTerm = searchTerm.toLowerCase();
      const matchesSearch =
        c.name.toLowerCase().includes(lowerTerm) ||
        Math.abs(balance).toString().includes(lowerTerm);

      let matchesFilter = true;
      if (filterStatus === "unpaid") matchesFilter = !isPaidOff;
      if (filterStatus === "paid") matchesFilter = isPaidOff;

      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      if (sortBy === "highest_balance") {
        const balanceA = a.transactions
          .filter((t) => !t.isPaid)
          .reduce((sum, t) => sum + t.amount, 0);
        const balanceB = b.transactions
          .filter((t) => !t.isPaid)
          .reduce((sum, t) => sum + t.amount, 0);
        return Math.abs(balanceB) - Math.abs(balanceA);
      }
      if (sortBy === "lowest_balance") {
        const balanceA = a.transactions
          .filter((t) => !t.isPaid)
          .reduce((sum, t) => sum + t.amount, 0);
        const balanceB = b.transactions
          .filter((t) => !t.isPaid)
          .reduce((sum, t) => sum + t.amount, 0);
        return Math.abs(balanceA) - Math.abs(balanceB);
      }
      // Default: recent (latest transaction date)
      const lastA = a.transactions[0]?.date || a.lastTransaction;
      const lastB = b.transactions[0]?.date || b.lastTransaction;
      return new Date(lastB).getTime() - new Date(lastA).getTime();
    });

  const getSortLabel = (option: SortOption) => {
    switch (option) {
      case "recent":
        return "সম্প্রতি সক্রিয়";
      case "highest_balance":
        return "সর্বোচ্চ পরিমাণ";
      case "lowest_balance":
        return "সর্বনিম্ন পরিমাণ";
    }
  };

  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    if (!pageStorageKey) return;

    const savedPage = Number(sessionStorage.getItem(pageStorageKey));
    if (Number.isInteger(savedPage) && savedPage > 0) {
      setCurrentPage(savedPage);
    }
    setHasRestoredPage(true);
  }, [pageStorageKey]);

  useEffect(() => {
    const filtersChanged =
      previousFilters.current.searchTerm !== searchTerm ||
      previousFilters.current.filterStatus !== filterStatus ||
      previousFilters.current.sortBy !== sortBy;
    previousFilters.current = { searchTerm, filterStatus, sortBy };

    if (!filtersChanged) return;
    filtersChangedSinceRender.current = true;
    setCurrentPage(1);
    if (pageStorageKey) sessionStorage.setItem(pageStorageKey, "1");
  }, [searchTerm, filterStatus, sortBy, pageStorageKey]);

  const totalPages = Math.ceil(
    filteredAndSortedCustomers.length / ITEMS_PER_PAGE,
  );

  useEffect(() => {
    if (filtersChangedSinceRender.current) {
      filtersChangedSinceRender.current = false;
      return;
    }

    if (!hasRestoredPage || totalPages === 0 || currentPage <= totalPages) {
      return;
    }

    setCurrentPage(totalPages);
    if (pageStorageKey) {
      sessionStorage.setItem(pageStorageKey, String(totalPages));
    }
  }, [currentPage, hasRestoredPage, pageStorageKey, totalPages]);

  const changePage = (page: number) => {
    setCurrentPage(page);
    if (pageStorageKey) sessionStorage.setItem(pageStorageKey, String(page));
  };

  const paginatedCustomers = filteredAndSortedCustomers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  useEffect(() => {
    if (baseHref) {
      paginatedCustomers.forEach((customer) => {
        router.prefetch(`${baseHref}/${encodeURIComponent(customer.name)}`);
      });
    }
  }, [paginatedCustomers, baseHref, router]);

  return (
    <div className="w-full mt-5 pb-20">
      <div className="flex flex-col gap-4 mb-6 relative z-30">
        {/* Header & Controls */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 ring-1 ring-slate-200 dark:ring-white/5">
              <Users className="w-4 h-4" />
            </div>
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              গ্রাহক তালিকা ({filteredAndSortedCustomers.length})
            </span>
          </div>

          {/* Sort Dropdown - Minimal SaaS Style */}
          <div className="relative" ref={sortRef}>
            <m.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setIsSortOpen(!isSortOpen)}
              className="flex min-h-[44px] items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 px-3 rounded-xl hover:border-primary-500/50 transition-colors"
            >
              <ArrowIcon />
              <span>{getSortLabel(sortBy)}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-300 ${
                  isSortOpen ? "rotate-180" : ""
                }`}
              />
            </m.button>

            <AnimatePresence>
              {isSortOpen && (
                <m.div
                  initial={{ opacity: 0, y: 12, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.95 }}
                  transition={{ type: "spring", damping: 20, stiffness: 300 }}
                  className="absolute right-0 top-full mt-2 w-52 bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-white/10 overflow-hidden z-50 p-1"
                >
                  {(
                    [
                      "recent",
                      "highest_balance",
                      "lowest_balance",
                    ] as SortOption[]
                  ).map((option) => (
                    <button
                      key={option}
                      onClick={() => {
                        setSortBy(option);
                        setIsSortOpen(false);
                      }}
                      className={`w-full min-h-[44px] text-left px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                        sortBy === option
                          ? "bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300"
                          : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                      }`}
                    >
                      {getSortLabel(option)}
                    </button>
                  ))}
                </m.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex gap-2 px-1 overflow-x-auto pb-1 scrollbar-hide">
          <FilterPill
            active={filterStatus === "all"}
            onClick={() => setFilterStatus("all")}
            label="সব"
          />
          <FilterPill
            active={filterStatus === "unpaid"}
            onClick={() => setFilterStatus("unpaid")}
            label="বাকি আছে"
            dotColor="bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]"
          />
          <FilterPill
            active={filterStatus === "paid"}
            onClick={() => setFilterStatus("paid")}
            label="পরিশোধিত"
            dotColor="bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
          />
        </div>
      </div>

      <div className="space-y-3 px-1 relative z-10">
        <AnimatePresence mode="popLayout">
          {paginatedCustomers.map((customer, index) => {
            const totalBaki = customer.transactions
              .filter((t) => !t.isPaid)
              .reduce((sum, t) => sum + Number(t.amount || 0), 0);

            const balance = totalBaki;
            const isPaidOff = Math.abs(balance) < 0.01;
            const todayCredit = getDailyCreditSummary(customer.transactions);

            // SaaS Color Palette
            const statusColor = isPaidOff
              ? "text-emerald-600 dark:text-emerald-400"
              : balance > 0
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-indigo-600 dark:text-indigo-400";

            const statusBg = isPaidOff
              ? "bg-emerald-50 dark:bg-emerald-500/10"
              : balance > 0
                ? "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-100 dark:border-emerald-500/20"
                : "bg-indigo-50 dark:bg-indigo-500/10 border-indigo-100 dark:border-indigo-500/20";

            const barColor = isPaidOff
              ? "bg-emerald-400"
              : balance > 0
                ? "bg-emerald-500"
                : "bg-indigo-600";

            return (
              <m.div
                layout
                key={customer.name}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: index * 0.05, duration: 0.4 }}
                onClick={() => onSelectCustomer(customer.name)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSelectCustomer(customer.name);
                  }
                }}
                className="group relative w-full bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 text-left shadow-sm hover:shadow-md border border-slate-200 dark:border-white/10 cursor-pointer overflow-visible transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
              >
                {/* Curved Indicator Bar */}
                <div
                  className={`absolute left-0 top-8 bottom-8 w-1.5 rounded-r-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${barColor}`}
                />

                <div className="flex items-center gap-6">
                  {/* Modern Avatar (Alphabet) */}
                  <div
                    className={`w-11 h-11 rounded-xl ${statusBg} flex items-center justify-center border border-white dark:border-slate-800 shrink-0`}
                  >
                    <span className={`text-lg font-black ${statusColor}`}>
                      {customer.name.charAt(0).toUpperCase()}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    {/* Top Row: Name */}
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-100 truncate leading-tight group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                        {customer.name}
                      </h3>
                    </div>

                    {/* Tags: Date and Transaction Count */}
                    <div className="mt-2 flex items-center gap-2 flex-wrap text-xs">
                      <div className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                        <Clock className="w-3.5 h-3.5" />
                        {formatDateTime(
                          customer.lastTransaction || new Date().toISOString(),
                        )}
                      </div>
                      <span className="text-slate-300 dark:text-slate-600">·</span>
                      <div className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                        <ArrowUpDown className="w-3.5 h-3.5" />
                        {customer.transactions.length} টি লেনদেন
                      </div>
                    </div>

                    <div className={`mt-2 inline-flex items-center gap-1.5 text-xs ${todayCredit.count > 0 ? "text-emerald-700 dark:text-emerald-400" : "text-slate-500 dark:text-slate-400"}`}>
                      <CalendarDays className="w-3.5 h-3.5" />
                      <span>
                        আজ {new Intl.NumberFormat("bn-BD").format(todayCredit.count)} বার
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatCurrency(todayCredit.total)}</span>
                      <span className="text-slate-500 dark:text-slate-400">পাওনা</span>
                    </div>

                    {/* Bottom Row: Amount and Status */}
                    <div className="mt-3 flex items-center gap-3">
                      <div
                        className={`text-2xl font-semibold font-mono tabular-nums ${statusColor} leading-none`}
                      >
                        {formatCurrency(Math.abs(balance))}
                      </div>
                      <div className="shrink-0">
                        {isPaidOff ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100/70 dark:bg-emerald-900/30 text-xs font-medium text-emerald-700 dark:text-emerald-400 ring-1 ring-emerald-500/20">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            পরিশোধিত
                          </span>
                        ) : (
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${balance > 0 ? "bg-emerald-100/70 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 ring-emerald-500/20" : "bg-indigo-100/70 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 ring-indigo-500/20"} text-xs font-medium ring-1`}
                          >
                            {balance > 0 ? (
                              <>
                                <TrendingUp className="w-3.5 h-3.5" />
                                পাওনা
                              </>
                            ) : (
                              <>
                                <TrendingDown className="w-3.5 h-3.5" />
                                জমা
                              </>
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action Arrow (Centered with Avatar) */}
                  <div className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-primary-600 transition-colors shrink-0">
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </m.div>
            );
          })}
        </AnimatePresence>

        {/* Empty State */}
        {filteredAndSortedCustomers.length === 0 && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="py-14 text-center"
          >
            <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 mx-auto mb-4">
              <Users className="w-7 h-7" />
            </div>
            <p className="text-slate-400 font-bold">কোনো গ্রাহক পাওয়া যায়নি</p>
          </m.div>
        )}
      </div>

      {/* Pagination (Simplified SaaS Style) */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-8 pt-5 border-t border-slate-200 dark:border-white/10 relative z-10">
          <m.button
            whileHover={{ x: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => changePage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className="min-h-[44px] px-4 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-primary-600 disabled:opacity-70 transition-colors bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-white/10"
          >
            পূর্ববর্তী
          </m.button>
          <span className="text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-lg">
            {currentPage} <span className="opacity-30 mx-1">/</span>{" "}
            {totalPages}
          </span>
          <m.button
            whileHover={{ x: 2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() =>
              changePage(Math.min(totalPages, currentPage + 1))
            }
            disabled={currentPage === totalPages}
            className="min-h-[44px] px-4 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-primary-600 disabled:opacity-70 transition-colors bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-white/10"
          >
            পরবর্তী
          </m.button>
        </div>
      )}
    </div>
  );
};

// Helper Components
const FilterPill = ({ active, onClick, label, dotColor }: any) => (
  <m.button
    whileHover={{ y: -2 }}
    whileTap={{ scale: 0.95 }}
    onClick={onClick}
    className={`min-h-[44px] flex items-center gap-2 px-4 rounded-xl text-sm font-medium transition-colors ${
      active
        ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900"
        : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:border-primary-500/50"
    }`}
  >
    {dotColor && <div className={`w-2 h-2 rounded-full ${dotColor}`} />}
    {label}
  </m.button>
);

const ArrowIcon = () => (
  <svg
    className="w-4 h-4 text-slate-400"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
    />
  </svg>
);
