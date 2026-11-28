import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function MegaCTA() {
  return (
    <section className="bg-slate-950 py-14 text-white sm:py-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            আপনার পরের লেনদেনটি লিখে রাখুন।
          </h2>
          <p className="mt-2 leading-7 text-slate-300">
            গ্রাহকের হিসাব যোগ করতে বা দেখতে অ্যাকাউন্টে প্রবেশ করুন।
          </p>
        </div>
        <Link
          href="/login"
          className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
        >
          লগ ইন / সাইন আপ
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
