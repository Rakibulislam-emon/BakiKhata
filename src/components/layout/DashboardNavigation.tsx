"use client";

import { Home, Settings, TrendingDown, TrendingUp } from "lucide-react";
import Link from "next/link";

const navItems = [
  { icon: Home, label: "ড্যাশবোর্ড", href: "/dashboard" },
  { icon: TrendingUp, label: "পাওনা তালিকা", href: "/dashboard/receivables" },
  { icon: TrendingDown, label: "জমা তালিকা", href: "/dashboard/payables" },
  { icon: Settings, label: "সেটিংস", href: "/dashboard/settings" },
];

interface DashboardNavigationProps {
  pathname: string;
  onNavigate?: () => void;
}

export function DashboardNavigation({
  pathname,
  onNavigate,
}: DashboardNavigationProps) {
  return (
    <nav aria-label="প্রধান নেভিগেশন" className="space-y-1 px-3">
      {navItems.map((item) => {
        const isActive =
          item.href === "/dashboard"
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={isActive ? "page" : undefined}
            className={`group relative flex min-h-11 items-center gap-3 rounded-xl px-3 py-1.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 ${
              isActive
                ? "bg-primary-50 text-primary-800 dark:bg-primary-900/30 dark:text-primary-300"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
          >
            {isActive && (
              <span
                aria-hidden="true"
                className="absolute bottom-2 left-0 top-2 w-0.5 rounded-r-full bg-primary-600"
              />
            )}
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                isActive
                  ? "bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-300"
                  : "text-muted-foreground group-hover:text-foreground"
              }`}
            >
              <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
            </span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
