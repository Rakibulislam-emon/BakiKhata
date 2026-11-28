"use client";

import { BookOpenText, LogOut, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { DashboardNavigation } from "@/components/layout/DashboardNavigation";
import { useEffect, useRef } from "react";

interface MobileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MobileSidebar({ isOpen, onClose }: MobileSidebarProps) {
  const pathname = usePathname();
  const { logout } = useAuth();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    closeButtonRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab") return;
      const focusableElements =
        panelRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]):not([tabindex="-1"])',
        );
      if (!focusableElements?.length) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <>
      {isOpen && (
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="mobile-sidebar-title"
          className="fixed inset-0 z-50 md:hidden"
        >
          <button
            type="button"
            aria-label="মেনু বন্ধ করুন"
            tabIndex={-1}
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-slate-950/30 backdrop-blur-[2px]"
          />

          <aside
            className="absolute bottom-0 left-0 top-0 z-10 flex h-dvh w-[min(18rem,calc(100vw-2rem))] flex-col border-r border-border bg-card shadow-xl shadow-slate-900/10"
          >
            <header className="flex items-center justify-between px-5 pb-6 pt-6">
              <Link
                href="/dashboard"
                onClick={onClose}
                className="group flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-4"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-700 text-white">
                  <BookOpenText
                    aria-hidden="true"
                    className="h-5 w-5"
                    strokeWidth={1.8}
                  />
                </span>
                <span className="min-w-0">
                  <span
                    id="mobile-sidebar-title"
                    className="block text-base font-bold leading-6 text-foreground"
                  >
                    বাকি খাতা
                  </span>
                  <span className="block text-xs leading-5 text-muted-foreground">
                    গ্রাহক হিসাব ব্যবস্থাপনা
                  </span>
                </span>
              </Link>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                className="ml-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                aria-label="মেনু বন্ধ করুন"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </header>

            <div className="px-6 pb-2">
              <p className="text-[11px] font-semibold tracking-wide text-muted-foreground">
                মেনু
              </p>
            </div>
            <DashboardNavigation
              pathname={pathname}
              onNavigate={onClose}
            />

            <div className="mt-auto border-t border-border p-4">
              <button
                onClick={async () => {
                  onClose();
                  await logout();
                }}
                className="group flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors group-hover:text-rose-600">
                  <LogOut
                    aria-hidden="true"
                    className="h-5 w-5"
                    strokeWidth={1.8}
                  />
                </span>
                <span>লগআউট</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
