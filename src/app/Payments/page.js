
"use client";

import { useMemo, useState } from "react";
import { Wallet, CreditCard, ShoppingBag } from "lucide-react";
import { ENDPOINTS, getJSON } from "../Apiconfig";
import { mock } from "@/lib/data";
import {
  Badge,
  Card,
  Input,
  Notice,
  PageHeader,
  Select,
  StatCard,
  Table,
  egp,
  fmtDate,
  useApi
} from "@/components/ui";

const METHODS = [
  "Credit Card",
  "Vodafone Cash",
  "Fawry",
  "Cash on Delivery",
  "PayPal"
];

const STATUS_OPTIONS = [
  "Successful",
  "Failed"
];

// تحديد لون حالة الدفع
function getPaymentStatusColor(status) {
  const normalizedStatus = String(status || "").toLowerCase();

  if (
    normalizedStatus === "successfuly" ||
    normalizedStatus === "success"
  ) {
    return "bg-green-100 text-green-700 border border-green-200";
  }

  if (
    normalizedStatus === "failed" ||
    normalizedStatus === "failure"
  ) {
    return "bg-red-100 text-red-700 border border-red-200";
  }

  return "bg-gray-100 text-gray-700 border border-gray-200";
}

export default function Payments() {

  const { list, offline } = useApi(
    () => getJSON(ENDPOINTS.payments),
    mock.payments,
    []
  );

  const [q, setQ] = useState("");
  const [m, setM] = useState("");
  const [status, setStatus] = useState("");

  // فلترة البيانات
  const rows = useMemo(() => {

    return list.filter((p) => {

    const matchesMethod =
        !m || p.paymentMethod === m;

    const matchesStatus =
        !status ||
        String(p.paymentStatus || "").toLowerCase() ===
        status.toLowerCase();

    const matchesSearch =
        `${p.orderNumber} ${p.customerName} ${p.id} ${p.transactionNumber}`
            .toLowerCase()
            .includes(q.toLowerCase());

      return (
        matchesMethod &&
        matchesStatus &&
        matchesSearch
      );

    });

  }, [list, q, m, status]);

  const cod = list.filter(
    (p) => p.paymentMethod === "Cash on Delivery"
  ).length;
  return (
    <>
      <PageHeader
        title="Payments & transactions"
        subtitle="Track payment status and method."
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
        icon={Wallet}
        label="Gross sales"
        value={egp(
            list
            .filter((p) =>
                ["successfuly"].includes(
                String(p.paymentStatus || "").toLowerCase()
                )
            )
            .reduce((sum, p) => sum + (p.amountPaid || 0), 0)
        )}
        />
        <StatCard
          icon={CreditCard}
          label="Online"
          value={String(list.length - cod).padStart(2, "0")}
        />
        <StatCard
          icon={ShoppingBag}
          label="Cash on delivery"
          value={String(cod).padStart(2, "0")}
        />
      </div>
      <Card className="mt-4">
        <Notice offline={offline} />
        {/* Search and Filters */}
        <div className="flex flex-wrap gap-3 p-5">
          <Input
            className="max-w-xs"
            placeholder="Search orders..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          {/* Payment Method Filter */}
          <Select
            className="flex-1"
            value={m}
            onChange={(e) => setM(e.target.value)}
          >
            <option value="">All Payment Methods</option>
            {METHODS.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </Select>
          {/* Payment Status Filter */}
          <Select
            className="flex-1"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </Select>
        </div>
        {/* Payments Table */}
        <Table
          cols={[
            "Transaction",
            "Order",
            "Customer",
            "Payment method",
            "Amount paid",
            "Payment status",
            "Payment date"
          ]}
        >
          {rows.map((p) => (
            <tr key={p.id}>
              <td className="px-4 py-3 font-semibold">
                {p.transactionNumber}
              </td>
              <td className="px-4">
                {p.orderNumber}
              </td>
              <td className="px-4">
                {p.customerName}
              </td>
              <td className="px-4">
                {p.paymentMethod}
              </td>
              <td className="px-4 font-medium">
                {egp(p.amountPaid)}
              </td>
              <td className="px-4">
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${getPaymentStatusColor(p.paymentStatus)}`}
                >
                  {p.paymentStatus}
                </span>
              </td>
              <td className="px-4 text-xs text-gray-500">
                {fmtDate(p.paymentDate)}
              </td>
            </tr>
          ))}
        </Table>
        {rows.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            No payment transactions found.
          </div>
        )}
      </Card>
    </>
  );
}
