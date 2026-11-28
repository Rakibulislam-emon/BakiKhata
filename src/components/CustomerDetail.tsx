import React from "react";
import type { Transaction } from "@/types";
import { formatDate, formatCurrency, formatDateTime } from "@/lib/utils";
import type { DailyCreditSummary } from "@/lib/dailyCreditSummary";
import {
  ArrowLeft,
  Trash2,
  Plus,
  X,
  Square,
  CheckSquare,
  Clock,
  Wallet,
  Receipt,
  CheckCircle2,
  DollarSign,
  FileText,
  TrendingUp,
  TrendingDown,
  ChevronLeft,
  ChevronDown,
  Calendar,
  Settings,
} from "lucide-react";
import { m, AnimatePresence } from "@/lib/framer";

interface CustomerDetailProps {
  customer: {
    name: string;
    transactions: Transaction[];
  };
  totals: {
    totalBaki: number;
    totalPaid: number;
    unpaidCount: number;
    paidCount: number;
    sinceLastPayment?: {
      amount: number;
      count: number;
      lastJomaDate: string;
      lastJomaAmount: number;
      lastJomaId: string;
      balanceAtJoma: number;
    } | null;
  } | null;
  todayCreditSummary: DailyCreditSummary;
  runningBalances?: Record<string, number>;
  onBack: () => void;
  onDeleteAll: () => void;
  onToggleAllPaid: () => void;
  onTogglePaid: (id: string) => void;
  onDeleteTransaction: (id: string) => void;
  onUpdateTransaction: (
    id: string,
    updates: { amount?: number; notes?: string; type?: "lend" | "borrow" },
  ) => void;
  onDeleteAllPaid: () => void;
  showAddForm: boolean;
  setShowAddForm: (show: boolean) => void;
  formData: {
    name: string;
    amount: string;
    notes: string;
    type: "lend" | "borrow";
  };
  setFormData: (
    data: Partial<{
      name: string;
      amount: string;
      notes: string;
      type: "lend" | "borrow";
    }>,
  ) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const CustomerDetail = ({
  customer,
  totals,
  todayCreditSummary,
  runningBalances,
  onBack,
  onDeleteAll,
  onToggleAllPaid,
  onTogglePaid,
  onDeleteTransaction,
  onUpdateTransaction,
  onDeleteAllPaid,
  showAddForm,
  setShowAddForm,
  formData,
  setFormData,
  onSubmit,
}: CustomerDetailProps) => {
  if (!customer || !totals) return null;

  const allUnpaid = customer.transactions.filter((t) => !t.isPaid);
  const allPaid = customer.transactions.filter((t) => t.isPaid);
  const canSelectAll = allUnpaid.length > 0;

  // Add state for editing
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editForm, setEditForm] = React.useState<{
    amount: string;
    notes: string;
    type: "lend" | "borrow";
  }>({ amount: "", notes: "", type: "lend" });

  // Checkpoint grouping: bills after the last joma stay open, older ones collapse.
  // No joma yet -> show latest 20 with load-more. Running balances are computed
  // over the full set upstream, so hiding rows never changes the math.
  const [showOlder, setShowOlder] = React.useState(false);
  const [visibleCount, setVisibleCount] = React.useState(20);
  const lastJomaTime = totals?.sinceLastPayment
    ? new Date(totals.sinceLastPayment.lastJomaDate).getTime()
    : null;
  const hasCheckpoint =
    lastJomaTime !== null && (totals?.sinceLastPayment?.count ?? 0) > 0;
  const isAfterJoma = (t: Transaction) =>
    lastJomaTime !== null && new Date(t.date).getTime() > lastJomaTime;
  // The last joma itself stays visible (pinned) so its amount is always seen.
  const isLastJoma = (t: Transaction) =>
    totals?.sinceLastPayment?.lastJomaId === t.id;
  const recentBills = hasCheckpoint
    ? allUnpaid.filter((t) => isAfterJoma(t) || isLastJoma(t))
    : [];
  const olderBills = hasCheckpoint
    ? allUnpaid.filter((t) => !isAfterJoma(t) && !isLastJoma(t))
    : [];
  const remainingFallback = !hasCheckpoint
    ? Math.max(allUnpaid.length - visibleCount, 0)
    : 0;

  React.useEffect(() => {
    setShowOlder(false);
    setVisibleCount(20);
  }, [customer?.name]);

  const startEditing = (transaction: Transaction) => {
    setEditingId(transaction.id);
    setEditForm({
      amount: Math.abs(transaction.amount).toString(),
      notes: transaction.notes,
      type: transaction.amount > 0 ? "lend" : "borrow",
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditForm({ amount: "", notes: "", type: "lend" });
  };

  const saveEditing = (id: string) => {
    if (!editForm.amount || parseFloat(editForm.amount) === 0) return;

    onUpdateTransaction(id, {
      amount: parseFloat(editForm.amount),
      notes: editForm.notes,
      type: editForm.type,
    });
    setEditingId(null);
  };

  const containerVariants = {
    initial: { opacity: 0 },
    animate: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.05,
      },
    },
    exit: { opacity: 0 },
  };

  const itemVariants = {
    initial: { opacity: 0, y: 15 },
    animate: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", damping: 30, stiffness: 300 },
    },
  };

  return (
    <m.div
      variants={containerVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-full pb-20 relative"
    >
      {/* Main Page Content */}
      <div className="relative z-10 w-full">
        {/* Header */}
        <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur border-b border-slate-200 dark:border-white/10 py-3 px-4 sm:px-6 mb-5">
          <div className="max-w-5xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <m.button
                whileHover={{ scale: 1.1, x: -2 }}
                whileTap={{ scale: 0.9 }}
                onClick={onBack}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-primary-600 transition-colors"
                aria-label="পেছনে যান"
              >
                <ChevronLeft className="w-6 h-6" />
              </m.button>
              <div>
                <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter leading-tight">
                  {customer.name}
                </h1>
                <p className="text-slate-500 dark:text-slate-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 mt-0.5">
                  <Wallet className="w-3 h-3" />
                  লেনদেনের হিসাব
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <m.button
                whileHover={{
                  scale: 1.05,
                  backgroundColor: "rgba(239, 68, 68, 0.1)",
                }}
                whileTap={{ scale: 0.95 }}
                onClick={onDeleteAll}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-500 hover:text-red-600 rounded-xl transition-colors"
                aria-label="সব মুছুন"
              >
                <Trash2 className="w-5 h-5" />
              </m.button>
            </div>
          </div>
        </header>

        {/* Hero Section & Bento Stats */}
        <m.div
          variants={itemVariants}
          className="max-w-5xl mx-auto px-4 sm:px-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
            {/* Primary Balance Card */}
            <m.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="md:col-span-8 bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-7 border border-slate-200 dark:border-white/10 shadow-sm relative overflow-hidden"
            >
              <div className="relative z-10">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-4">
                  {totals.totalBaki >= 0
                    ? "বর্তমান মোট বাকি"
                    : "অগ্রিম আছে (ফেরতযোগ্য)"}
                </p>
                <div className="flex flex-col">
                  <div className="flex items-center gap-4 mb-4">
                    <span
                      className={`text-4xl sm:text-5xl md:text-6xl font-semibold font-mono tracking-tight tabular-nums ${totals.totalBaki >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-indigo-700 dark:text-indigo-400"}`}
                    >
                      {formatCurrency(Math.abs(totals.totalBaki))}
                    </span>
                      <m.button
                        whileHover={{ scale: 1.1, rotate: 90 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setShowAddForm(true)}
                        className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center text-white transition-colors ${totals.totalBaki >= 0 ? "bg-emerald-700 hover:bg-emerald-800" : "bg-indigo-700 hover:bg-indigo-800"}`}
                        aria-label="নতুন লেনদেন"
                      >
                      <Plus className="w-8 h-8" />
                    </m.button>
                  </div>
                  <div className="flex items-center gap-3">
                    {totals.totalBaki >= 0 ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 text-sm font-medium ring-1 ring-emerald-500/20">
                        <TrendingUp className="w-4 h-4" />
                        পাওনা
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-800 dark:text-indigo-300 text-sm font-medium ring-1 ring-indigo-500/20">
                        <TrendingDown className="w-4 h-4" />
                        জমা
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </m.div>

            {/* Secondary Stats Column */}
            <div className="md:col-span-4 grid grid-cols-2 md:grid-cols-1 gap-3">
              <m.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-white/10 shadow-sm flex flex-col justify-between"
              >
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  মোট লেনদেন
                </p>
                <p className="text-2xl font-semibold text-slate-900 dark:text-white font-mono">
                  {customer.transactions.length}
                </p>
              </m.div>

              <m.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-white/10 shadow-sm flex flex-col justify-between"
              >
                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  পরিশোধিত
                </p>
                <p className="text-2xl font-semibold text-slate-900 dark:text-white font-mono">
                  {totals.paidCount}
                </p>
              </m.div>
            </div>
          </div>
        </m.div>

        <m.section
          variants={itemVariants}
          aria-label="আজকের পাওনা লেনদেন"
          className="max-w-5xl mx-auto px-4 sm:px-6 mt-4"
        >
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/20 p-4 sm:p-5">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  আজকের পাওনা
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  পরিশোধিত লেনদেনসহ
                </p>
              </div>
              <div className="flex gap-6 mt-3 sm:mt-0">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">লেনদেন</p>
                  <p className="text-lg font-semibold text-emerald-800 dark:text-emerald-300">
                    {new Intl.NumberFormat("bn-BD").format(todayCreditSummary.count)} বার
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">মোট</p>
                  <p className="text-lg font-semibold tabular-nums text-emerald-800 dark:text-emerald-300">
                    {formatCurrency(todayCreditSummary.total)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </m.section>

        {/* Since last joma summary */}
        {totals.sinceLastPayment && totals.sinceLastPayment.count > 0 && (
          <m.div
            variants={itemVariants}
            className="max-w-5xl mx-auto px-4 sm:px-6 mt-4"
          >
            <div className="bg-emerald-50/70 dark:bg-emerald-950/20 rounded-2xl p-4 sm:p-5 border border-emerald-200 dark:border-emerald-900/60 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300 mb-1">
                  শেষ জমার পর নতুন বাকি ({totals.sinceLastPayment.count}টি বিল)
                </p>
                <p className="text-2xl font-semibold font-mono tabular-nums text-emerald-800 dark:text-emerald-300">
                  {formatCurrency(Math.abs(totals.sinceLastPayment.amount))}
                </p>
                <p                 className="text-xs text-slate-600 dark:text-slate-400 mt-2">
                  শেষ জমা: {formatCurrency(Math.abs(totals.sinceLastPayment.lastJomaAmount))} (
                  {formatDateTime(totals.sinceLastPayment.lastJomaDate)}) • জমার
                  সময় বাকি ছিল:{" "}
                  {formatCurrency(Math.abs(totals.sinceLastPayment.balanceAtJoma))}
                </p>
              </div>
              <div className="text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 px-4 py-3 rounded-xl border border-emerald-200 dark:border-emerald-900/60 text-center">
                বর্তমান মোট: {formatCurrency(Math.abs(totals.totalBaki))}
              </div>
            </div>
          </m.div>
        )}

        {/* Transaction Lists */}
        <m.div
          variants={itemVariants}
          className="max-w-5xl mx-auto px-4 sm:px-6 mt-8 mb-16 space-y-8"
        >
          {/* Ongoing Transactions */}
          <section>
            <div className="flex items-center justify-between mb-4 px-1">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-amber-500" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  চলমান লেনদেন ({allUnpaid.length})
                </h3>
              </div>
              <m.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={onToggleAllPaid}
                className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 hover:bg-primary-50 dark:hover:bg-slate-800 text-primary-700 dark:text-primary-300 transition-colors text-sm font-medium border border-slate-200 dark:border-white/10"
              >
                সব পরিশোধ করুন
              </m.button>
            </div>

            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {allUnpaid.map((transaction, index) => {
                  // Checkpoint mode: collapse pre-joma bills behind one toggle.
                  // The last joma itself stays visible (pinned).
                  if (
                    hasCheckpoint &&
                    !showOlder &&
                    !isAfterJoma(transaction) &&
                    !isLastJoma(transaction)
                  ) {
                    if (index !== recentBills.length) return null;
                    return (
                      <m.button
                        key="older-toggle"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        onClick={() => setShowOlder(true)}
                        className="w-full min-h-[48px] bg-white dark:bg-slate-900 rounded-2xl p-4 border border-dashed border-slate-300 dark:border-white/10 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-primary-600 hover:border-primary-500/50 transition-colors flex items-center justify-center gap-2"
                      >
                        <ChevronDown className="w-4 h-4" />
                        আগের {olderBills.length}টি লেনদেন দেখুন
                      </m.button>
                    );
                  }
                  // No-joma fallback: latest 20 + load more.
                  if (!hasCheckpoint && index >= visibleCount) {
                    if (index !== visibleCount) return null;
                    return (
                      <m.button
                        key="load-more"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        onClick={() => setVisibleCount((c) => c + 20)}
                        className="w-full min-h-[48px] bg-white dark:bg-slate-900 rounded-2xl p-4 border border-dashed border-slate-300 dark:border-white/10 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-primary-600 hover:border-primary-500/50 transition-colors flex items-center justify-center gap-2"
                      >
                        <ChevronDown className="w-4 h-4" />
                        আরও {remainingFallback}টি দেখুন
                      </m.button>
                    );
                  }
                  return (
                  <m.div
                    layout
                    key={transaction.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{
                      delay: Math.min(index, 12) * 0.05,
                      type: "spring",
                      damping: 20,
                      stiffness: 300,
                    }}
                    className="group relative bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-white/10 flex items-center justify-between gap-3 sm:gap-5 shadow-sm hover:shadow-md transition-shadow"
                  >
                    {editingId === transaction.id ? (
                      <m.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex-1 flex flex-col gap-6 p-1 sm:p-2"
                      >
                        {/* Header/Title for Edit Mode */}
                        <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-4">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-primary-500/10 flex items-center justify-center">
                              <Settings className="w-4 h-4 text-primary-500" />
                            </div>
                            <h4 className="text-[11px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">
                              লেনদেন সংশোধন
                            </h4>
                          </div>
                          <span className="text-[9px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md">
                            ID: {transaction.id.slice(0, 8)}
                          </span>
                        </div>

                        <div className="flex flex-col gap-6">
                          {/* Row 1: Type Toggle */}
                          <div className="space-y-3">
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                              লেনদেনের ধরণ
                            </label>
                            <div className="flex p-1.5 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200/50 dark:border-white/5 shadow-inner w-full sm:w-64">
                              <button
                                type="button"
                                onClick={() =>
                                  setEditForm({ ...editForm, type: "lend" })
                                }
                                className={`flex-1 flex items-center justify-center gap-2 py-3 text-[10px] font-black rounded-xl transition-all ${
                                  editForm.type === "lend"
                                    ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                                    : "text-slate-500 hover:text-emerald-500"
                                }`}
                              >
                                <TrendingUp className="w-4 h-4" />
                                পাওনা
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setEditForm({ ...editForm, type: "borrow" })
                                }
                                className={`flex-1 flex items-center justify-center gap-2 py-3 text-[10px] font-black rounded-xl transition-all ${
                                  editForm.type === "borrow"
                                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                                    : "text-slate-500 hover:text-indigo-600"
                                }`}
                              >
                                <TrendingDown className="w-4 h-4" />
                                জমা
                              </button>
                            </div>
                          </div>

                          {/* Row 2: Amount field */}
                          <div className="space-y-3">
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                              টাকার পরিমাণ
                            </label>
                            <div className="relative group">
                              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-black text-slate-300 group-focus-within:text-primary-500 transition-colors">
                                ৳
                              </span>
                              <input
                                type="number"
                                value={editForm.amount}
                                onChange={(e) =>
                                  setEditForm({
                                    ...editForm,
                                    amount: e.target.value,
                                  })
                                }
                                className="w-full h-14 pl-14 pr-8 rounded-2xl border-2 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 focus:border-primary-500 outline-none text-xl font-black font-mono transition-all"
                                placeholder="0"
                              />
                            </div>
                          </div>

                          {/* Row 3: Notes field */}
                          <div className="space-y-3">
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                              বিবরণ (নোট)
                            </label>
                            <div className="relative group">
                              <FileText className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-300 group-focus-within:text-primary-500 transition-colors" />
                              <input
                                type="text"
                                value={editForm.notes}
                                onChange={(e) =>
                                  setEditForm({
                                    ...editForm,
                                    notes: e.target.value,
                                  })
                                }
                                className="w-full h-14 pl-16 pr-8 rounded-2xl border-2 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 focus:border-primary-500 outline-none text-sm font-bold transition-all"
                                placeholder="নোট লিখুন..."
                              />
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-3 pt-4 border-t border-slate-100 dark:border-white/5">
                          <button
                            onClick={cancelEditing}
                            className="flex-1 h-12 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-2xl transition-all border border-slate-200 dark:border-white/5"
                          >
                            <X className="w-4 h-4" />
                            বাতিল
                          </button>
                          <button
                            onClick={() => saveEditing(transaction.id)}
                            className="flex-[2] h-12 flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest text-white bg-primary-500 hover:bg-primary-600 rounded-2xl transition-all shadow-lg shadow-primary-500/20"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            সেভ করুন
                          </button>
                        </div>
                      </m.div>
                    ) : (
                      <>
                        <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-6">
                          <m.button
                            whileTap={{ scale: 0.8 }}
                            onClick={() => onTogglePaid(transaction.id)}
                            className={`min-w-[48px] min-h-[48px] shrink-0 rounded-xl flex items-center justify-center transition-colors ${
                              transaction.amount >= 0
                                ? "bg-emerald-50 text-emerald-600 ring-2 ring-emerald-100 hover:bg-emerald-500 hover:text-white"
                                : "bg-rose-50 text-rose-600 ring-2 ring-rose-100 hover:bg-rose-500 hover:text-white"
                            }`}
                            aria-label="পরিশোধ হিসেবে চিহ্নিত করুন"
                          >
                            <Square className="w-5 h-5" />
                          </m.button>

                          <div className="flex min-w-0 flex-col gap-1">
                            <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
                              <span
                                className={`text-xl sm:text-2xl font-semibold font-mono tracking-tight tabular-nums break-all ${transaction.amount >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-indigo-700 dark:text-indigo-400"}`}
                              >
                                {formatCurrency(Math.abs(transaction.amount))}
                              </span>
                              <span
                                className={`text-xs font-medium px-2 py-1 rounded-full ${transaction.amount >= 0 ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300" : "bg-indigo-50 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-300"}`}
                              >
                                {transaction.amount >= 0 ? "পাওনা" : "জমা"}
                              </span>
                              {isLastJoma(transaction) && (
                                <span className="text-xs font-medium px-2 py-1 rounded-full bg-indigo-700 text-white">
                                  শেষ জমা
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                              <span className="flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5" />
                                {formatDateTime(transaction.date)}
                              </span>
                              {transaction.notes && (
                                <span className="flex items-center gap-1.5 opacity-80">
                                  <FileText className="w-3.5 h-3.5" />
                                  {transaction.notes}
                                </span>
                              )}
                            </div>
                            {runningBalances?.[transaction.id] !== undefined && (
                              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-1">
                                <Receipt className="w-3.5 h-3.5" />
                                <span className="tabular-nums">
                                  এরপর ব্যালেন্স:{" "}
                                  {formatCurrency(
                                    Math.abs(runningBalances[transaction.id])
                                  )}
                                  {runningBalances[transaction.id] < 0
                                    ? " (জমা)"
                                    : ""}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </>
                    )}

                    {editingId !== transaction.id && (
                      <div className="flex shrink-0 items-center gap-1 ml-auto sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-300 sm:transform sm:translate-x-2 sm:group-hover:translate-x-0">
                        <m.button
                          whileHover={{
                            scale: 1.1,
                            backgroundColor: "rgba(59, 130, 246, 0.08)",
                          }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => startEditing(transaction)}
                          className="min-w-[44px] min-h-[44px] p-1.5 sm:p-2.5 flex items-center justify-center text-slate-400 hover:text-primary-500 rounded-xl transition-colors"
                          aria-label="লেনদেন সংশোধন করুন"
                        >
                          <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
                        </m.button>
                        <m.button
                          whileHover={{
                            scale: 1.1,
                            backgroundColor: "rgba(239, 68, 68, 0.08)",
                          }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => onDeleteTransaction(transaction.id)}
                          className="min-w-[44px] min-h-[44px] p-1.5 sm:p-2.5 flex items-center justify-center text-slate-400 hover:text-red-500 rounded-xl transition-colors"
                          aria-label="লেনদেন মুছুন"
                        >
                          <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                        </m.button>
                      </div>
                    )}
                  </m.div>
                  );
                })}
              </AnimatePresence>
              {hasCheckpoint && showOlder && olderBills.length > 0 && (
                <button
                  onClick={() => setShowOlder(false)}
                  className="w-full bg-white/80 dark:bg-slate-900/40 backdrop-blur-xl rounded-[2rem] p-4 border border-slate-200/60 dark:border-white/5 text-xs font-black uppercase tracking-widest text-slate-500 dark:text-slate-400 hover:text-primary-500 transition-all flex items-center justify-center gap-2"
                >
                  <ChevronDown className="w-4 h-4 rotate-180" />
                  আগের লেনদেন লুকান
                </button>
              )}
            </div>
          </section>

          {/* Resolved Transactions */}
          {allPaid.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-4 px-1">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-slate-400" />
                  <h3 className="text-base font-semibold text-slate-700 dark:text-slate-300">
                    নিষ্পন্ন লেনদেন ({allPaid.length})
                  </h3>
                </div>
                <button
                  onClick={onDeleteAllPaid}
                  className="min-h-[44px] px-3 text-sm font-medium text-slate-500 hover:text-red-600 transition-colors"
                >
                  সব মুছুন
                </button>
              </div>

              <div className="space-y-3">
                {allPaid.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-white/10 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => onTogglePaid(transaction.id)}
                        className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-emerald-700 text-white"
                        aria-label="পরিশোধ বাতিল করুন"
                      >
                        <CheckCircle2 className="w-6 h-6" />
                      </button>
                      <div>
                        <p className="text-lg font-black font-mono tracking-tighter text-slate-500 line-through decoration-2">
                          {formatCurrency(Math.abs(transaction.amount))}
                        </p>
                        <p className="text-[10px] font-bold text-slate-400 flex items-center gap-1.5 mt-0.5">
                          <CheckCircle2 className="w-3 h-3" />
                          পরিশোধিত {formatDateTime(transaction.date)}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => onDeleteTransaction(transaction.id)}
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center p-2 text-slate-300 hover:text-red-500 transition-colors"
                      aria-label="লেনদেন মুছুন"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </m.div>
      </div>

      {/* Floating Action Button (FAB) */}


      {/* Add Transaction Modal & Bottom Sheet */}
      <AnimatePresence>
        {showAddForm && (
          <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4">
            {/* Backdrop */}
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
              onClick={() => setShowAddForm(false)}
            />

            {/* Modal Content */}
            <m.div
              initial={{ opacity: 0, scale: 0.95, y: 100 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 100 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-t-2xl sm:rounded-2xl p-5 sm:p-6 pb-24 sm:pb-6 border-t sm:border border-slate-200 dark:border-white/10 shadow-2xl relative overflow-visible z-10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-primary-500/10 flex items-center justify-center">
                    <Plus className="w-7 h-7 text-primary-500" />
                  </div>
                  নতুন লেনদেন
                </h2>
                <m.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowAddForm(false)}
                  className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500"
                  aria-label="বন্ধ করুন"
                >
                  <X className="w-5 h-5" />
                </m.button>
              </div>

              <div className="flex p-1.5 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200/50 dark:border-white/5 shadow-inner mb-5">
                <button
                  type="button"
                  onClick={() => setFormData({ type: "lend" })}
                  className={`flex-1 flex items-center justify-center gap-2 px-6 py-3.5 text-xs font-black rounded-xl transition-all duration-300 ${
                    formData.type === "lend"
                      ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/30"
                      : "text-slate-500 hover:text-emerald-500"
                  }`}
                >
                  <TrendingUp className="w-4 h-4" />
                  পাওনা
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ type: "borrow" })}
                  className={`flex-1 flex items-center justify-center gap-2 px-6 py-2.5 text-xs font-black rounded-xl transition-all duration-300 ${
                    formData.type === "borrow"
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                      : "text-slate-500 hover:text-indigo-600"
                  }`}
                >
                  <TrendingDown className="w-4 h-4" />
                  জমা
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  onSubmit(e);
                  setShowAddForm(false);
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">
                    টাকার পরিমাণ
                  </label>
                  <div className="relative group">
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-black text-slate-300 group-focus-within:text-primary-500 transition-colors">
                      ৳
                    </span>
                    <input
                      type="number"
                      autoFocus
                      value={formData.amount}
                      onChange={(e) =>
                        setFormData({ ...formData, amount: e.target.value })
                      }
                      placeholder="0.00"
                      className="w-full pl-14 pr-8 py-3 rounded-2xl border-2 border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 focus:border-primary-500/50 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all font-mono text-2xl font-black tracking-tighter"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-1">
                    বিবরণ (ঐচ্ছিক)
                  </label>
                  <div className="relative group">
                    <FileText className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-300 group-focus-within:text-primary-500 transition-colors" />
                    <input
                      type="text"
                      value={formData.notes}
                      onChange={(e) =>
                        setFormData({ ...formData, notes: e.target.value })
                      }
                      placeholder="নোট লিখুন..."
                      className="w-full pl-16 pr-8 py-5 rounded-[1.5rem] border-2 border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 focus:border-primary-500/50 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all text-sm font-bold"
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <m.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className={`w-full py-5 rounded-[1.5rem] font-black text-white text-base shadow-2xl transition-all duration-300 flex items-center justify-center gap-3 ${
                      formData.type === "lend"
                        ? "bg-emerald-500 shadow-emerald-500/40 hover:bg-emerald-600"
                        : "bg-indigo-600 shadow-indigo-600/40 hover:bg-indigo-700"
                    }`}
                  >
                    <Plus className="w-6 h-6" />
                    যোগ করুন
                  </m.button>
                </div>
              </form>
            </m.div>
          </div>
        )}
      </AnimatePresence>
    </m.div>
  );
};
