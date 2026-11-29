"use client";

import React, { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { m } from "@/lib/framer";
import { formatCurrency } from "@/lib/utils";

interface AnalyticsData {
  date: string; // This is the label (e.g., "14:00" or "15 Feb")
  receivable: number;
  payable: number;
  paid: number;
}

interface AnalyticsChartProps {
  data: AnalyticsData[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <m.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="space-y-3 rounded-xl border border-slate-200 bg-white p-3 shadow-lg"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 dark:border-white/5 pb-2">
          <p className="text-xs font-medium text-slate-500">
            {label}
          </p>
        </div>
        <div className="space-y-2">
          {payload.map((entry: any, index: number) => (
            <div
              key={index}
              className="flex items-center justify-between gap-8"
            >
              <span className="flex items-center gap-2">
                <div
                  className="w-2.5 h-2.5 rounded-full shadow-sm"
                  style={{ backgroundColor: entry.color }}
                />
                <span className="text-sm font-medium text-slate-700">
                  {entry.name === "receivable" ? "পাওনা" : "জমা"}:
                </span>
              </span>
              <span
                className="text-xs font-black font-mono"
                style={{ color: entry.color }}
              >
                {formatCurrency(entry.value)}
              </span>
            </div>
          ))}
        </div>
      </m.div>
    );
  }
  return null;
};

export function AnalyticsChart({ data }: AnalyticsChartProps) {
  const [activeSeries, setActiveSeries] = useState({
    receivable: true,
    payable: true,
  });

  if (data.length === 0) {
    return (
      <div className="w-full h-full min-h-[300px] flex items-center justify-center bg-slate-50/50 dark:bg-slate-800/20 rounded-[2rem] border-2 border-dashed border-slate-200 dark:border-slate-800 text-slate-400 font-bold italic text-xs">
        তথ্য পাওয়া যায়নি
      </div>
    );
  }

  const toggleSeries = (series: "receivable" | "payable") => {
    setActiveSeries((prev) => ({
      ...prev,
      [series]: !prev[series],
    }));
  };

  const xInterval = data.length > 20 ? 3 : 0;

  return (
    <div className="w-full min-w-0 space-y-3">
      {/* Interactive Legend */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={activeSeries.receivable}
          onClick={() => toggleSeries("receivable")}
          className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2 ${
            activeSeries.receivable
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-slate-200 bg-white text-slate-500"
          }`}
        >
          <div
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${activeSeries.receivable ? "bg-emerald-600" : "bg-slate-300"}`}
          />
          <span>পাওনা</span>
        </button>
        <button
          type="button"
          aria-pressed={activeSeries.payable}
          onClick={() => toggleSeries("payable")}
          className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2 ${
            activeSeries.payable
              ? "border-indigo-200 bg-indigo-50 text-indigo-800"
              : "border-slate-200 bg-white text-slate-500"
          }`}
        >
          <div
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${activeSeries.payable ? "bg-indigo-600" : "bg-slate-300"}`}
          />
          <span>জমা</span>
        </button>
      </div>

      <div className="h-[280px] w-full min-w-0 sm:h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorReceivable" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorPayable" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 6"
              vertical={false}
              stroke="currentColor"
              className="text-slate-200"
              strokeWidth={1}
            />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => typeof value === 'string' ? value.split(' ')[0] : value}
              tick={{ fill: "currentColor", fontSize: 11, fontWeight: 500 }}
              className="text-slate-500"
              dy={10}
              interval={xInterval}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) =>
                value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value
              }
              tick={{ fill: "currentColor", fontSize: 11, fontWeight: 500 }}
              className="text-slate-400"
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{
                stroke: "rgba(100, 116, 139, 0.2)",
                strokeWidth: 1,
                strokeDasharray: "4 4",
              }}
            />

            <Area
              type="monotone"
              dataKey="receivable"
              name="receivable"
              stroke="hsl(var(--chart-1))"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorReceivable)"
              animationDuration={300}
              hide={!activeSeries.receivable}
              activeDot={{
                r: 6,
                stroke: "hsl(var(--chart-1))",
                strokeWidth: 2,
                fill: "#fff",
              }}
            />
            <Area
              type="monotone"
              dataKey="payable"
              name="payable"
              stroke="hsl(var(--chart-2))"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorPayable)"
              animationDuration={300}
              hide={!activeSeries.payable}
              activeDot={{
                r: 6,
                stroke: "hsl(var(--chart-2))",
                strokeWidth: 2,
                fill: "#fff",
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
