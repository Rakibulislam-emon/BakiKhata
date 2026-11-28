"use client";

import { ArrowDownLeft, CircleUserRound, ReceiptText } from "lucide-react";

const steps = [
  {
    number: "১",
    title: "অ্যাকাউন্ট খুলুন",
    description: "ইমেইল ও পাসওয়ার্ড দিয়ে লগ ইন করুন বা নতুন অ্যাকাউন্ট তৈরি করুন।",
    icon: CircleUserRound,
  },
  {
    number: "২",
    title: "লেনদেন লিখুন",
    description: "গ্রাহকের নাম, পরিমাণ এবং পাওনা বা জমার ধরন যোগ করুন।",
    icon: ReceiptText,
  },
  {
    number: "৩",
    title: "হিসাব মিলিয়ে নিন",
    description: "ব্যালেন্স, পরিশোধের অবস্থা ও আজকের পাওনা লেনদেন দেখুন।",
    icon: ArrowDownLeft,
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-y border-slate-200 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-emerald-700">শুরু করা সহজ</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
            তিন ধাপে হিসাব রাখুন।
          </h2>
        </div>

        <ol className="mt-9 grid gap-3 md:grid-cols-3">
          {steps.map(({ number, title, description, icon: Icon }) => (
            <li
              key={number}
              className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-emerald-800">
                  ধাপ {number}
                </span>
                <Icon className="h-5 w-5 text-slate-500" aria-hidden="true" />
              </div>
              <h3 className="mt-5 font-semibold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
