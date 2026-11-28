import React, { useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  Lock,
  Mail,
  Loader2,
  ArrowRight,
  Eye,
  EyeOff,
  BookOpen,
} from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const getBengaliErrorMessage = (error: string) => {
  const err = error.toLowerCase();
  if (err.includes("invalid login credentials"))
    return "ইমেইল বা পাসওয়ার্ড সঠিক নয়";
  if (
    err.includes("user already registered") ||
    err.includes("already registered") ||
    err.includes("email already exists")
  )
    return "এই ইমেইল দিয়ে ইতিমধ্যে একটি একাউন্ট খোলা আছে";
  if (err.includes("password should be at least 6 characters"))
    return "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে";
  if (err.includes("rate limit") || err.includes("too many requests"))
    return "অতিরিক্ত চেষ্টার কারণে সাময়িকভাবে বন্ধ আছে। কিছুক্ষণ পর আবার চেষ্টা করুন";
  return "একটি সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন";
};

export const Auth = () => {
  const [loading, setLoading] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo:
              typeof window !== "undefined" ? window.location.origin : "",
          },
        });
        if (error) throw error;
        setMessage(
          "রেজিস্ট্রেশন সফল হয়েছে! অনুগ্রহ করে আপনার ইমেইল চেক করুন।"
        );
      }
    } catch (err: unknown) {
      setError(
        getBengaliErrorMessage(err instanceof Error ? err.message : ""),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen bg-background lg:grid lg:grid-cols-2">
      <div className="absolute right-4 top-4 z-10">
        <ThemeToggle />
      </div>
      <section className="hidden lg:flex flex-col justify-between bg-slate-950 px-12 py-10 text-white xl:px-20">
        <Link href="/" className="inline-flex items-center gap-3 w-fit">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500 text-white">
            <BookOpen className="h-5 w-5" />
          </span>
          <span className="text-xl font-semibold">বাকি খাতা</span>
        </Link>
        <div className="max-w-lg py-16">
          <p className="text-sm font-medium text-emerald-300 mb-4">
            গ্রাহকের হিসাব, এক জায়গায়
          </p>
          <h2 className="text-4xl xl:text-5xl font-semibold leading-tight tracking-tight">
            প্রতিদিনের লেনদেন রাখুন পরিষ্কারভাবে।
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-slate-300">
            পাওনা ও জমার হিসাব, পরিশোধের অবস্থা এবং গ্রাহকভিত্তিক লেনদেনের
            ইতিহাস দেখুন একই খাতায়।
          </p>
        </div>
        <p className="text-sm text-slate-400">
          আপনার হিসাব, আপনার নিয়ন্ত্রণে।
        </p>
      </section>

      <section className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="lg:hidden inline-flex items-center gap-2 text-slate-900 dark:text-white mb-10"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <BookOpen className="h-5 w-5" />
            </span>
            <span className="font-semibold">বাকি খাতা</span>
          </Link>

          <div className="mb-7">
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
              {isLogin ? "আবার স্বাগতম" : "নতুন অ্যাকাউন্ট খুলুন"}
            </h1>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              {isLogin
                ? "আপনার হিসাব দেখতে লগ ইন করুন।"
                : "শুরু করতে আপনার ইমেইল ও পাসওয়ার্ড দিন।"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 dark:bg-slate-900 p-1 mb-6">
            <button
              type="button"
              onClick={() => {
                setIsLogin(true);
                setError("");
                setMessage("");
              }}
              aria-pressed={isLogin}
              className={`min-h-[44px] rounded-lg text-sm font-medium transition-colors ${
                isLogin
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              লগ ইন
            </button>
            <button
              type="button"
              onClick={() => {
                setIsLogin(false);
                setError("");
                setMessage("");
              }}
              aria-pressed={!isLogin}
              className={`min-h-[44px] rounded-lg text-sm font-medium transition-colors ${
                !isLogin
                  ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              সাইন আপ
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {error}
            </div>
          )}
          {message && (
            <div
              role="status"
              className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
            >
              {message}
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-5">
            <div>
              <label
                htmlFor="auth-email"
                className="mb-2 block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                ইমেইল
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  disabled={loading}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3 text-base text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  placeholder="name@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-2 block text-sm font-medium text-slate-800 dark:text-slate-200"
              >
                পাসওয়ার্ড
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  value={password}
                  disabled={loading}
                  onChange={(e) => setPassword(e.target.value)}
                  className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white pl-10 pr-14 text-base text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  placeholder="কমপক্ষে ৬ অক্ষর"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-1 top-1/2 flex min-h-[44px] min-w-[44px] -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-600 dark:text-slate-400 dark:hover:text-white"
                  aria-label={showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখান"}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-base font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  <span>{isLogin ? "লগ ইন হচ্ছে..." : "অ্যাকাউন্ট তৈরি হচ্ছে..."}</span>
                </>
              ) : (
                <>
                  {isLogin ? "লগ ইন করুন" : "অ্যাকাউন্ট তৈরি করুন"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
            <Link href="/" className="font-medium text-emerald-700 hover:underline dark:text-emerald-400">
              হোম পেজে ফিরে যান
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
};
