import { ArrowDownLeft, ArrowUpRight, CalendarDays, Users } from "lucide-react";

const sampleCustomers = [
  { name: "করিম মিয়া", count: "আজ ৩ বার", total: "৳ ১,২০০", balance: "৳ ৪,৫০০" },
  { name: "রহিম স্টোর", count: "আজ ১ বার", total: "৳ ৫০০", balance: "৳ ২,৩০০" },
];

export const DashboardPreview = () => (
  <div className="select-none bg-slate-50 p-4 sm:p-6">
    <div className="mb-4 flex items-center justify-between gap-3">
      <div>
        <p className="text-sm font-semibold text-slate-900">আজকের খাতা</p>
        <p className="mt-1 text-xs text-slate-500">নমুনা গ্রাহক ও লেনদেন</p>
      </div>
      <div className="rounded-xl bg-white p-2.5 text-slate-600 ring-1 ring-slate-200">
        <Users className="h-4 w-4" />
      </div>
    </div>

    <div className="mb-4 grid grid-cols-2 gap-3">
      <div className="rounded-xl border border-emerald-200 bg-white p-3 sm:p-4">
        <div className="flex items-center gap-2 text-xs font-medium text-emerald-800">
          <ArrowUpRight className="h-4 w-4" />
          মোট পাওনা
        </div>
        <p className="mt-2 text-xl font-semibold tabular-nums text-slate-900 sm:text-2xl">
          ৳ ৬,৮০০
        </p>
      </div>
      <div className="rounded-xl border border-indigo-200 bg-white p-3 sm:p-4">
        <div className="flex items-center gap-2 text-xs font-medium text-indigo-800">
          <ArrowDownLeft className="h-4 w-4" />
          মোট জমা
        </div>
        <p className="mt-2 text-xl font-semibold tabular-nums text-slate-900 sm:text-2xl">
          ৳ ২,১০০
        </p>
      </div>
    </div>

    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center gap-2 border-b border-slate-200 px-3 py-3 text-sm font-semibold text-slate-800 sm:px-4">
        <CalendarDays className="h-4 w-4 text-emerald-700" />
        আজকের গ্রাহক লেনদেন
      </div>
      <div className="divide-y divide-slate-100">
        {sampleCustomers.map((customer) => (
          <div
            key={customer.name}
            className="flex items-center justify-between gap-3 px-3 py-3 sm:px-4"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">
                {customer.name}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {customer.count} · {customer.total} পাওনা
              </p>
            </div>
            <p className="shrink-0 text-sm font-semibold tabular-nums text-emerald-800">
              {customer.balance}
            </p>
          </div>
        ))}
      </div>
    </div>
  </div>
);
