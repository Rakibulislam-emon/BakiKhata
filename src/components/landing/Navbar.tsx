"use client";

import { useAuth } from "@/hooks/useAuth";
import { BookOpen, Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function Navbar() {
  const { session } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white">
            <BookOpen className="h-5 w-5" />
          </span>
          <span className="text-lg font-semibold text-foreground">বাকি খাতা</span>
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          <a href="#features" className="text-sm text-muted-foreground hover:text-emerald-700">
            ফিচার
          </a>
          <a href="#how-it-works" className="text-sm text-muted-foreground hover:text-emerald-700">
            ব্যবহার পদ্ধতি
          </a>
          <Link href="/login" className="text-sm text-muted-foreground hover:text-emerald-700">
            লগ ইন
          </Link>
          <Link
            href={session ? "/dashboard" : "/login"}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-medium text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            {session ? "ড্যাশবোর্ড" : "শুরু করুন"}
          </Link>
          <ThemeToggle />
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-border text-foreground"
            aria-label={mobileMenuOpen ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-border bg-card px-4 py-3 md:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-1">
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-sm text-foreground hover:bg-accent"
            >
              ফিচার
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center rounded-lg px-3 text-sm text-foreground hover:bg-accent"
            >
              ব্যবহার পদ্ধতি
            </a>
            <Link
              href={session ? "/dashboard" : "/login"}
              className="mt-1 flex min-h-[44px] items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-medium text-white hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              {session ? "ড্যাশবোর্ড" : "লগ ইন / সাইন আপ"}
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
