"use client";

import { BookOpenText, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { DashboardNavigation } from "@/components/layout/DashboardNavigation";

export function Sidebar() {
  const pathname = usePathname();
  const { logout } = useAuth();

  return (
    <aside
      aria-label="প্রধান সাইডবার"
      className="fixed left-0 top-0 z-50 hidden h-dvh w-64 flex-col border-r border-border bg-card md:flex"
    >
      <header className="px-5 pb-6 pt-6">
        <Link
          href="/dashboard"
          className="group flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-4"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-700 text-white">
            <BookOpenText aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <span className="min-w-0">
            <span className="block text-base font-bold leading-6 text-foreground">
              বাকি খাতা
            </span>
            <span className="block text-xs leading-5 text-muted-foreground">
              গ্রাহক হিসাব ব্যবস্থাপনা
            </span>
          </span>
        </Link>
      </header>

      <div className="px-6 pb-2">
        <p className="text-[11px] font-semibold tracking-wide text-muted-foreground">
          মেনু
        </p>
      </div>
      <DashboardNavigation pathname={pathname} />

      <div className="mt-auto border-t border-border p-4">
        <button
          onClick={logout}
          className="group flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors group-hover:text-rose-600">
            <LogOut aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <span>লগআউট</span>
        </button>
      </div>
    </aside>
  );
}
