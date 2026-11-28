"use client";
import React from "react";
import { useAuth } from "@/hooks/useAuth";
import { useTransactionsContext } from "@/context/TransactionsContext";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { LogOut, Trash2, Shield, Mail } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function SettingsPage() {
  const { session, logout } = useAuth();
  const { deleteAllTransactions } = useTransactionsContext();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace("/");
    toast.success("সফলভাবে লগআউট হয়েছে");
  };

  const handleDeleteAccount = async () => {
    toast.promise(
      async () => {
        // 1. Delete all transactions data (Database)
        const res = await deleteAllTransactions();
        if (res.error) throw new Error("ডেটা ডিলিট করা সম্ভব হয়নি");

        // 2. Delete Auth Account (Server-side)
        if (session?.access_token) {
          const apiRes = await fetch("/api/delete-account", {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
          });

          if (!apiRes.ok) {
            const data = await apiRes.json();
            console.warn("Account deletion failed:", data.error);
            toast.error(
              "অ্যাকাউন্ট সার্ভার থেকে ডিলিট করা যায়নি (API Key missing?)"
            );
          }
        }

        // 3. Logout
        await logout();
        router.replace("/");
      },
      {
        loading: "অ্যাকাউন্ট ডিলিট করা হচ্ছে...",
        success: "অ্যাকাউন্ট এবং সমস্ত ডেটা মুছে ফেলা হয়েছে",
        error: "কোথাও সমস্যা হয়েছে (ডেটা মুছেছে, কিন্তু অ্যাকাউন্ট থাকতে পারে)",
      }
    );
  };

  const userInitial = session?.user?.email?.[0]?.toUpperCase() || "U";

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-28">
      <header>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">
          অ্যাকাউন্ট
        </p>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">
          সেটিংস
        </h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">
          প্রোফাইল এবং অ্যাকাউন্টের কার্যক্রম পরিচালনা করুন।
        </p>
      </header>

      <Card className="rounded-2xl border-slate-200 dark:border-white/10 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">প্রোফাইল</CardTitle>
          <CardDescription>আপনার লগইন অ্যাকাউন্টের তথ্য</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <Avatar className="h-14 w-14 border border-slate-200 dark:border-white/10">
              <AvatarFallback className="text-xl bg-primary-100 text-primary-700">
                {userInitial}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-1 min-w-0">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white truncate">
                {session?.user?.email?.split("@")[0] || "ব্যবহারকারী"}
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-sm flex items-center gap-2 min-w-0">
                <Mail className="w-4 h-4 shrink-0" />
                <span className="truncate">{session?.user?.email}</span>
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            অ্যাকাউন্টের কাজ
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            সেশন শেষ করুন অথবা অ্যাকাউন্ট স্থায়ীভাবে মুছুন।
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <Card className="rounded-2xl border-slate-200 dark:border-white/10 shadow-sm">
            <CardContent className="p-5 flex flex-col items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300">
                <LogOut className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  লগ আউট
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  বর্তমান সেশন থেকে বের হয়ে যান।
                </p>
              </div>
              <Button
                variant="outline"
                onClick={handleLogout}
                className="mt-auto min-h-[44px] rounded-xl"
              >
                <LogOut className="w-4 h-4 mr-2" />
                লগ আউট করুন
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-red-200 dark:border-red-900/60 shadow-sm">
            <CardContent className="p-5 flex flex-col items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/40 flex items-center justify-center text-red-700 dark:text-red-400">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  অ্যাকাউন্ট মুছুন
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  অ্যাকাউন্টের সঙ্গে সব লেনদেনও স্থায়ীভাবে মুছে যাবে।
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="destructive"
                    className="mt-auto min-h-[44px] rounded-xl bg-red-600 hover:bg-red-700"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    অ্যাকাউন্ট মুছুন
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>আপনি কি নিশ্চিত?</AlertDialogTitle>
                    <AlertDialogDescription>
                      এই কাজটি আর ফিরিয়ে আনা যাবে না। এটি স্থায়ীভাবে আপনার
                      অ্যাকাউন্ট এবং সমস্ত ডেটা মুছে ফেলবে। আপনি কি চালিয়ে যেতে
                      চান?
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>বাতিল</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleDeleteAccount}
                      className="bg-red-600 hover:bg-red-700 text-white"
                    >
                      হ্যাঁ, ডিলিট করুন
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
