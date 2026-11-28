"use client";

import { useTransactionsContext } from "@/context/TransactionsContext";
import { BentoStats } from "@/components/dashboard/BentoStats";
import { RecentTransactions } from "@/components/RecentTransactions";
import { FullPageLoader } from "@/components/ui/LoadingSpinner";
import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { toast } from "sonner";
import { BarChart3 } from "lucide-react";
import {
  format,
  subDays,
  isSameDay,
  startOfDay,
  eachHourOfInterval,
  endOfDay,
  isSameHour,
} from "date-fns";
import { bn } from "date-fns/locale";
import { formatCurrency } from "@/lib/utils";

// Dynamic import for performance
const AnalyticsChart = dynamic(
  () =>
    import("@/components/dashboard/AnalyticsChart").then(
      (mod) => mod.AnalyticsChart,
    ),
  {
    loading: () => (
      <div
        role="status"
        className="flex h-[320px] w-full items-center justify-center rounded-xl bg-slate-50 text-slate-500"
      >
        <div className="flex flex-col items-center gap-2">
          <BarChart3 aria-hidden="true" className="h-7 w-7 text-slate-400" />
          <span className="text-sm">
            চার্ট লোড হচ্ছে...
          </span>
        </div>
      </div>
    ),
    ssr: false,
  },
);

type Granularity = "day" | "week" | "month";

export default function DashboardPage() {
  const [granularity, setGranularity] = useState<Granularity>("week");

  const {
    transactions,
    loading,
    deleteTransaction,
    clearRecent,
    openAddModal,
  } = useTransactionsContext();

  // Process chart data based on granularity (always relative to 'today')
  const { chartData, periodStats } = useMemo(() => {
    let daySequence: {
      date: Date | string;
      label: string;
      receivable: number;
      payable: number;
      paid: number;
    }[] = [];
    let periodReceivable = 0;
    let periodPayable = 0;
    let periodPaid = 0;
    const today = new Date();

    if (granularity === "day") {
      const start = startOfDay(today);
      const end = endOfDay(today);
      daySequence = eachHourOfInterval({ start, end }).map((hour) => ({
        date: hour,
        label: format(hour, "HH:mm"),
        receivable: 0,
        payable: 0,
        paid: 0,
      }));

      transactions.forEach((t) => {
        const tDate = new Date(t.date);
        const hourData = daySequence.find(
          (d) =>
            typeof d.date !== "string" &&
            isSameHour(d.date, tDate) &&
            isSameDay(d.date, tDate),
        );
        if (hourData) {
          if (t.isPaid) {
            const amnt = Math.abs(t.amount);
            hourData.paid += amnt;
            periodPaid += amnt;
          } else if (t.amount > 0) {
            hourData.receivable += t.amount;
            periodReceivable += t.amount;
          } else {
            const amnt = Math.abs(t.amount);
            hourData.payable += amnt;
            periodPayable += amnt;
          }
        }
      });
    } else {
      const daysCount = granularity === "week" ? 7 : 30;
      daySequence = Array.from({ length: daysCount }).map((_, i) => {
        const date = subDays(today, daysCount - 1 - i);
        return {
          date: startOfDay(date),
          label: format(date, "d MMM", { locale: bn }),
          receivable: 0,
          payable: 0,
          paid: 0,
        };
      });

      transactions.forEach((t) => {
        const tDate = startOfDay(new Date(t.date));
        const dayData = daySequence.find(
          (d) => typeof d.date !== "string" && isSameDay(d.date, tDate),
        );
        if (dayData) {
          if (t.isPaid) {
            const amnt = Math.abs(t.amount);
            dayData.paid += amnt;
            periodPaid += amnt;
          } else if (t.amount > 0) {
            dayData.receivable += t.amount;
            periodReceivable += t.amount;
          } else {
            const amnt = Math.abs(t.amount);
            dayData.payable += amnt;
            periodPayable += amnt;
          }
        }
      });
    }

    return {
      chartData: daySequence.map(({ label, receivable, payable, paid }) => ({
        date: label,
        receivable,
        payable,
        paid,
      })),
      periodStats: {
        receivable: periodReceivable,
        payable: periodPayable,
        paid: periodPaid,
      },
    };
  }, [transactions, granularity]);

  const stats = useMemo(() => {
    const today = startOfDay(new Date());
    let baki = 0;
    let dena = 0;
    let tBaki = 0;
    let tJoma = 0;
    let tPaid = 0;

    transactions.forEach((t) => {
      const isToday = isSameDay(new Date(t.date), today);
      const amount = Number(t.amount || 0);

      // Overall Unpaid Stats
      if (!t.isPaid) {
        if (amount > 0) baki += amount;
        else dena += amount;
      }

      // Today's Stats
      if (isToday) {
        if (t.isPaid && amount > 0) {
          // tPaid logic removed
        } else if (amount > 0) {
          tBaki += amount;
        } else {
          tJoma += Math.abs(amount);
        }
      }
    });

    return {
      totalBaki: baki,
      totalDena: dena,
      todayBaki: tBaki,
      todayJoma: tJoma,
    };
  }, [transactions]);

  const { totalBaki, totalDena, todayBaki, todayJoma } = stats;

  const customerSummaries = useMemo(() => {
    const customerMap = new Map<string, any[]>();
    transactions.forEach((transaction) => {
      const name = transaction.customerName.toLowerCase().trim();
      if (!customerMap.has(name)) customerMap.set(name, []);
      customerMap.get(name)!.push(transaction);
    });
    return customerMap.size;
  }, [transactions]);

  const recentTransactions = useMemo(() => {
    return transactions
      .filter((t) => !t.isHiddenFromRecent)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [transactions]);

  const handleDeleteTransaction = (id: string) => {
    toast("আপনি কি নিশ্চিত যে এই লেনদেন মুছে ফেলতে চান?", {
      action: {
        label: "মুছুন",
        onClick: async () => {
          const res = await deleteTransaction(id);
          if (res.error) {
            toast.error("মুছতে সমস্যা হয়েছে");
          } else {
            toast.success("লেনদেন মুছে ফেলা হয়েছে");
          }
        },
      },
    });
  };

  const handleClearRecent = () => {
    toast("সাম্প্রতিক তালিকা পরিষ্কার করতে চান?", {
      description: "মূল হিসাব ঠিক থাকবে, শুধু তালিকা পরিষ্কার হবে।",
      action: {
        label: "পরিষ্কার করুন",
        onClick: async () => {
          const recentIds = recentTransactions.map((t) => t.id);
          const res = await clearRecent(recentIds);
          if (res.error) {
            toast.error("সমস্যা হয়েছে");
          } else {
            toast.success("সাম্প্রতিক তালিকা পরিষ্কার করা হয়েছে");
          }
        },
      },
    });
  };

  if (loading && transactions.length === 0) {
    return <FullPageLoader />;
  }

  const dashboardDate = new Date();

  return (
    <div className="space-y-6 pb-24">
      <header className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            ব্যবসার সারাংশ
          </h1>
          <p className="mt-1 hidden text-sm text-slate-500 sm:block">
            পাওনা, জমা ও সাম্প্রতিক লেনদেন এক নজরে
          </p>
        </div>
        <time className="shrink-0 text-right text-xs text-slate-500 sm:text-sm">
          <span className="sm:hidden">
            {format(dashboardDate, "d MMMM", { locale: bn })}
          </span>
          <span className="hidden sm:inline">
            {format(dashboardDate, "EEEE, d MMMM yyyy", { locale: bn })}
          </span>
        </time>
      </header>

      <BentoStats
        totalBaki={totalBaki}
        totalDena={totalDena}
        todayBaki={todayBaki}
        todayJoma={todayJoma}
        transactionCount={transactions.length}
        customerCount={customerSummaries}
      />

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <div className="min-w-0 xl:col-span-3">
          <RecentTransactions
            transactions={recentTransactions}
            onClearRecent={handleClearRecent}
            onDeleteTransaction={handleDeleteTransaction}
          />
        </div>

        <section
          aria-labelledby="dashboard-trends-title"
          className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 xl:col-span-2"
        >
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2
                  id="dashboard-trends-title"
                  className="text-lg font-semibold text-slate-900"
                >
                  লেনদেনের প্রবণতা
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {granularity === "day"
                    ? "আজকের হিসাব"
                    : `গত ${granularity === "week" ? "৭" : "৩০"} দিনের হিসাব`}
                </p>
              </div>

              <div
                role="group"
                aria-label="চার্টের সময়সীমা"
                className="flex w-fit items-center gap-1 rounded-xl bg-slate-100 p-1"
              >
                {(["day", "week", "month"] as Granularity[]).map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={granularity === item}
                    onClick={() => setGranularity(item)}
                    className={`min-h-11 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2 ${
                      granularity === item
                        ? "bg-white text-primary-800 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {item === "day" ? "দিন" : item === "week" ? "সপ্তাহ" : "মাস"}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid min-w-0 grid-cols-3 gap-2 border-y border-slate-100 py-4">
              <div className="min-w-0">
                <p className="text-xs text-slate-500 sm:text-sm">পাওনা</p>
                <p className="mt-1 whitespace-nowrap text-sm font-semibold text-emerald-700 sm:text-base">
                  {formatCurrency(periodStats.receivable)}
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-xs text-slate-500 sm:text-sm">জমা</p>
                <p className="mt-1 whitespace-nowrap text-sm font-semibold text-indigo-700 sm:text-base">
                  {formatCurrency(periodStats.payable)}
                </p>
              </div>
              <div className="min-w-0 border-l border-slate-100 pl-2 sm:pl-3">
                <p className="text-xs text-slate-500 sm:text-sm">আদায়</p>
                <p className="mt-1 whitespace-nowrap text-sm font-semibold text-slate-800 sm:text-base">
                  {formatCurrency(periodStats.paid)}
                </p>
              </div>
            </div>

            <div className="min-h-[320px] w-full min-w-0">
              <AnalyticsChart data={chartData} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
