import { BookOpen } from "lucide-react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Link href="/" className="inline-flex items-center gap-2 text-slate-900">
          <BookOpen className="h-4 w-4 text-emerald-700" />
          <span className="font-semibold">বাকি খাতা</span>
        </Link>
        <nav aria-label="ফুটার নেভিগেশন" className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
          <a href="#features" className="hover:text-emerald-700">
            ফিচার
          </a>
          <a href="#how-it-works" className="hover:text-emerald-700">
            ব্যবহার পদ্ধতি
          </a>
          <Link href="/login" className="hover:text-emerald-700">
            লগ ইন
          </Link>
        </nav>
        <p className="text-sm text-slate-500">© বাকি খাতা</p>
      </div>
    </footer>
  );
}
