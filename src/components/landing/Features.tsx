"use client";

import { CalendarDays, CheckCircle2, FileText, Users } from "lucide-react";

const features = [
  {
    title: "গ্রাহকভিত্তিক হিসাব",
    description: "প্রতিটি গ্রাহকের পাওনা, জমা ও লেনদেনের ইতিহাস আলাদা করে দেখুন।",
    icon: Users,
  },
  {
    title: "পাওনা ও জমা আলাদা",
    description: "লেনদেন যোগ করার সময় ধরন বেছে নিন, ব্যালেন্স নিজে থেকে আপডেট হবে।",
    icon: FileText,
  },
  {
    title: "পরিশোধের অবস্থা",
    description: "কোন লেনদেন বাকি আর কোনটি পরিশোধিত—খাতায় স্পষ্ট রাখুন।",
    icon: CheckCircle2,
  },
  {
    title: "আজকের হিসাব",
    description: "আজ কতটি পাওনা যোগ হয়েছে এবং সেগুলোর মোট পরিমাণ দেখুন।",
    icon: CalendarDays,
  },
];

export function Features() {
  return (
    <section id="features" className="scroll-mt-20 bg-slate-50 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-emerald-700">যা কাজে লাগে</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
            দৈনন্দিন হিসাব, এক নজরে।
          </h2>
          <p className="mt-3 leading-7 text-slate-600">
            খাতায় যে তথ্যগুলো দরকার, সেগুলো গ্রাহকভিত্তিকভাবে সাজানো থাকে।
          </p>
        </div>

        <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ title, description, icon: Icon }) => (
            <article
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-5"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
