import { isSameDay } from "date-fns";
import type { Transaction } from "@/types";

export interface DailyCreditSummary {
  count: number;
  total: number;
}

export function getDailyCreditSummary(
  transactions: readonly Transaction[],
  day: Date = new Date(),
): DailyCreditSummary {
  return transactions.reduce(
    (summary, transaction) => {
      const transactionDate = new Date(transaction.date);
      if (
        transaction.amount > 0 &&
        Number.isFinite(transactionDate.getTime()) &&
        isSameDay(transactionDate, day)
      ) {
        summary.count += 1;
        summary.total += transaction.amount;
      }

      return summary;
    },
    { count: 0, total: 0 },
  );
}
