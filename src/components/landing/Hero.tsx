"use client";

import { m } from "@/lib/framer";
import { ArrowDown, ArrowRight } from "lucide-react";
import Link from "next/link";
import { DashboardPreview } from "./DashboardPreview";

export function Hero() {
  return (
    <section className="border-b border-slate-200 bg-white">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:py-24">
        <m.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="max-w-xl"
        >
          <p className="mb-4 text-sm font-semibold text-emerald-700">
            পাওনা ও জমার হিসাব, গ্রাহকভিত্তিক
          </p>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl">
            প্রতিদিনের বাকি, <span className="text-emerald-700">এক খাতায়।</span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-slate-600 sm:text-lg">
            গ্রাহকের লেনদেন লিখুন, পাওনা আর জমার অবস্থা দেখুন, আর আজকের হিসাব
            দ্রুত বুঝে নিন।
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/login"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-base font-semibold text-white transition-colors hover:bg-emerald-700"
            >
              খাতা শুরু করুন
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#features"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 text-base font-medium text-slate-800 transition-colors hover:bg-slate-50"
            >
              ফিচার দেখুন
              <ArrowDown className="h-4 w-4" />
            </a>
          </div>
        </m.div>

        <div className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-3">
            <p className="text-sm font-semibold text-slate-800">খাতার নমুনা</p>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
              ডেমো তথ্য
            </span>
          </div>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <DashboardPreview />
          </div>
        </div>
      </div>
    </section>
  );
}
