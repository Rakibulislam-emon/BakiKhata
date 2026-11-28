"use client";

import { useTransactionsContext } from "@/context/TransactionsContext";
import { CustomerDetail } from "@/components/CustomerDetail";
import { useMemo, useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { toast } from "sonner";
import { getDailyCreditSummary } from "@/lib/dailyCreditSummary";

interface CustomerTransactionsViewProps {
  backPath: string; // Dynamic back navigation
}

export const CustomerTransactionsView = ({
  backPath,
}: CustomerTransactionsViewProps) => {
  const params = useParams();
  const router = useRouter();

  // Decode the customer name from the URL
  const customerName = useMemo(() => decodeURIComponent(params.id as string), [params.id]);

  useEffect(() => {
    if (backPath) router.prefetch(backPath);
  }, [backPath, router]);

  const {
    transactions,
    addTransaction,
    togglePaid,
    deleteTransaction,
    updateTransaction,
    deleteAllForCustomer,
    toggleAllPaidForCustomer,
    deleteAllPaidForCustomer,
  } = useTransactionsContext();

  const [formData, setFormData] = useState<{
    name: string;
    amount: string;
    notes: string;
    type: "lend" | "borrow";
  }>({
    name: customerName,
    amount: "",
    notes: "",
    type: "lend",
  });
  const [showAddForm, setShowAddForm] = useState(false);

  // Derived Data
  const selectedCustomerData = useMemo(() => {
    const txns = transactions.filter(
      (t) => t.customerName.localeCompare(customerName, undefined, { sensitivity: 'accent' }) === 0
    );

    return {
      name: txns[0]?.customerName || customerName,
      transactions: txns.sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
    };
  }, [customerName, transactions]);

  const customerTotals = useMemo(() => {
    const unpaid = selectedCustomerData.transactions.filter((t) => !t.isPaid);
    const paid = selectedCustomerData.transactions.filter((t) => t.isPaid);

    // Chronological (oldest-first) order for ledger math. Display stays newest-first.
    const chronological = [...unpaid].sort(
      (a, b) =>
        new Date(a.date).getTime() - new Date(b.date).getTime() ||
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    // Running balance after each transaction: cumulative sum of unpaid amounts.
    const runningBalances: Record<string, number> = {};
    let running = 0;
    chronological.forEach((t) => {
      running += t.amount;
      runningBalances[t.id] = running;
    });

    // Last joma (payment = negative amount) checkpoint in chronological order.
    let lastJomaIndex = -1;
    for (let i = chronological.length - 1; i >= 0; i--) {
      if (chronological[i].amount < 0) {
        lastJomaIndex = i;
        break;
      }
    }

    let sinceLastPayment: {
      amount: number;
      count: number;
      lastJomaDate: string;
      lastJomaAmount: number;
      lastJomaId: string;
      balanceAtJoma: number;
    } | null = null;

    if (lastJomaIndex >= 0) {
      const after = chronological.slice(lastJomaIndex + 1);
      if (after.length > 0) {
        sinceLastPayment = {
          amount: after.reduce((sum, t) => sum + t.amount, 0),
          count: after.length,
          lastJomaDate: chronological[lastJomaIndex].date,
          lastJomaAmount: chronological[lastJomaIndex].amount,
          lastJomaId: chronological[lastJomaIndex].id,
          balanceAtJoma: runningBalances[chronological[lastJomaIndex].id] ?? 0,
        };
      }
    }

    return {
      totalBaki: unpaid.reduce((sum, t) => sum + t.amount, 0),
      totalPaid: paid.reduce((sum, t) => sum + t.amount, 0),
      unpaidCount: unpaid.length,
      paidCount: paid.length,
      runningBalances,
      sinceLastPayment,
    };
  }, [selectedCustomerData]);
  const todayCreditSummary = useMemo(
    () => getDailyCreditSummary(selectedCustomerData.transactions),
    [selectedCustomerData.transactions],
  );

  // Handlers
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.amount) {
      toast.error("দয়া করে টাকার পরিমাণ লিখুন");
      return;
    }

    const amountValue = parseFloat(formData.amount);

    // Pass raw positive amount - addTransaction will handle the sign based on type
    const res = await addTransaction({
      customerName,
      amount: amountValue,
      type: formData.type,
      notes: formData.notes,
    });

    if (res.error) {
      toast.error("বিল যোগ করতে সমস্যা হয়েছে");
    } else {
      setFormData((prev) => ({ ...prev, amount: "", notes: "" }));
      setShowAddForm(false);
      toast.success("লেনদেন যোগ হয়েছে");
    }
  };

  const handleDeleteTransaction = (id: string) => {
    toast("আপনি কি নিশ্চিত যে এই লেনদেন মুছে ফেলতে চান?", {
      action: {
        label: "মুছুন",
        onClick: async () => {
          const res = await deleteTransaction(id);
          if (res.error) {
            toast.error("মুছতে সমস্যা হয়েছে");
          } else {
            toast.success("লেনদেন মুছে ফেলা হয়েছে");
          }
        },
      },
      cancel: { label: "বাতিল", onClick: () => {} },
    });
  };

  const handleDeleteAllTransactions = () => {
    toast(`আপনি কি নিশ্চিত যে ${customerName}-এর সব লেনদেন মুছে ফেলতে চান?`, {
      action: {
        label: "সব মুছুন",
        onClick: async () => {
          const res = await deleteAllForCustomer(customerName);
          if (res.error) {
            toast.error("মুছতে সমস্যা হয়েছে");
          } else {
            toast.success("সব লেনদেন মুছে ফেলা হয়েছে");
            router.push(backPath); // Use dynamic back path
          }
        },
      },
      cancel: { label: "বাতিল", onClick: () => {} },
    });
  };

  const handleDeleteAllPaid = () => {
    toast(
      `আপনি কি নিশ্চিত যে ${customerName}-এর সব নিষ্পন্ন লেনদেন মুছে ফেলতে চান?`,
      {
        action: {
          label: "মুছুন",
          onClick: async () => {
            const res = await deleteAllPaidForCustomer(customerName);
            if (res.error) {
              toast.error("মুছতে সমস্যা হয়েছে");
            } else {
              toast.success("সব নিষ্পন্ন লেনদেন মুছে ফেলা হয়েছে");
            }
          },
        },
        cancel: { label: "বাতিল", onClick: () => {} },
      }
    );
  };

  const handleToggleAllPaid = () => {
    const customerData = selectedCustomerData;
    if (customerData.transactions.length === 0) return;
    const allUnpaid = customerData.transactions.filter((t) => !t.isPaid);
    const shouldBePaid = allUnpaid.length > 0;

    const message = shouldBePaid
      ? `সব ${allUnpaid.length}টি লেনদেন পরিশোধিত করা হবে? মোট হিসাব শূন্য দেখাবে।`
      : "সব লেনদেন আবার চালু (অপরিশোধিত) করা হবে?";

    toast(message, {
      action: {
        label: shouldBePaid ? "পরিশোধ করুন" : "চালু করুন",
        onClick: async () => {
          const res = await toggleAllPaidForCustomer(
            customerName,
            shouldBePaid
          );
          if (res.error) {
            toast.error("আপডেট করতে সমস্যা হয়েছে");
          } else {
            toast.success(
              shouldBePaid ? "সব লেনদেন পরিশোধিত" : "সব লেনদেন আবার চালু হয়েছে"
            );
          }
        },
      },
      cancel: { label: "বাতিল", onClick: () => {} },
    });
  };

  const handleUpdateTransaction = async (
    id: string,
    updates: { amount?: number; notes?: string; type?: "lend" | "borrow" }
  ) => {
    let finalAmount = updates.amount;

    if (
      updates.type === "borrow" &&
      finalAmount !== undefined &&
      finalAmount > 0
    ) {
      finalAmount = -finalAmount;
    } else if (
      updates.type === "lend" &&
      finalAmount !== undefined &&
      finalAmount < 0
    ) {
      finalAmount = Math.abs(finalAmount);
    } else if (updates.type === "borrow" && finalAmount === undefined) {
      const existingTx = transactions.find((t) => t.id === id);
      if (existingTx && existingTx.amount > 0) finalAmount = -existingTx.amount;
    } else if (updates.type === "lend" && finalAmount === undefined) {
      const existingTx = transactions.find((t) => t.id === id);
      if (existingTx && existingTx.amount < 0)
        finalAmount = Math.abs(existingTx.amount);
    }

    const dbUpdates: { amount?: number; notes?: string } = {
      amount: finalAmount,
    };
    if (updates.notes !== undefined) dbUpdates.notes = updates.notes;

    const res = await updateTransaction(id, dbUpdates);

    if (res?.error) {
      toast.error("আপডেট করতে সমস্যা হয়েছে");
    } else {
      toast.success("লেনদেন আপডেট করা হয়েছে");
    }
  };

  return (
    <CustomerDetail
      customer={selectedCustomerData}
      totals={customerTotals}
      todayCreditSummary={todayCreditSummary}
      runningBalances={customerTotals.runningBalances}
      onBack={() => router.push(backPath)} // Use dynamic back path
      onDeleteAll={handleDeleteAllTransactions}
      onToggleAllPaid={handleToggleAllPaid}
      onTogglePaid={togglePaid}
      onDeleteTransaction={handleDeleteTransaction}
      onUpdateTransaction={handleUpdateTransaction}
      onDeleteAllPaid={handleDeleteAllPaid}
      showAddForm={showAddForm}
      setShowAddForm={setShowAddForm}
      formData={formData}
      setFormData={(data) => setFormData({ ...formData, ...data })}
      onSubmit={handleSubmit}
    />
  );
};
