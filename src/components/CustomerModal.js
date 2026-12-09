"use client";

import { ENDPOINTS, getJSON, qs } from "@/app/Apiconfig";
import { Modal, Notice, egp, fmtDate, useApi } from "./ui";

export default function CustomerModal({ customer, onClose }) {
  const { data, offline } = useApi(
    () => getJSON(ENDPOINTS.userDetail + qs({ UserId: customer.id })),
    customer,
    [customer.id]
  );

  const orders = data?.details || [];
  const fullName = data?.name || customer.fullName || "Customer";
  const email = data?.email || customer.email || "";
  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const joinedDate =
    data?.joined && !data.joined.startsWith("0001-01-01")
      ? fmtDate(data.joined)
      : "—";

  const lifetimeSpend =
    data?.lifetimespend == null ? "—" : egp(data.lifetimespend);

  return (
    <Modal title="Customer details" onClose={onClose}>
      <Notice offline={offline} />

      <div className="space-y-5 text-[#202820]">
        <div className="flex items-center justify-between gap-3 rounded-xl bg-[#f3f5ed] p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e5f1e5] text-sm font-semibold text-[#244b38]">
              {initials || "CU"}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{fullName}</p>
              <p className="mt-1 truncate text-xs text-gray-500">{email}</p>
            </div>
          </div>
          <span className="shrink-0 rounded-md border border-[#dce2d8] bg-white/60 px-3 py-1 text-[11px]">
            {data?.roleName || "Customer"}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <InfoCard label="City" value={data?.cityName || customer.city || "—"} />
          <InfoCard label="Customer since" value={joinedDate} />
          <InfoCard label="Orders" value={data?.countOrders ?? orders.length} />
          <InfoCard label="Lifetime spend" value={lifetimeSpend} />
        </div>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Order history</h3>
            <span className="text-xs text-gray-500">{orders.length} orders</span>
          </div>

          {orders.length ? (
            <div className="space-y-2">
              {orders.map((order, index) => (
                <div
                  key={order.orderNumber || index}
                  className="flex flex-col gap-3 rounded-lg border border-[#dce3d9] px-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#28533e]">
                      {order.orderNumber}
                    </p>
                    <p className="mt-1 text-[11px] text-gray-500">
                      {fmtDate(order.orderDate)}
                    </p>
                    {order.notes && (
                      <p className="mt-1 text-xs text-gray-500">{order.notes}</p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-1">
                    <span className="text-sm font-semibold">{egp(order.price)}</span>
                    <StatusBadge status={order.ordersatus} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-[#dce3d9] px-4 py-8 text-center text-sm text-gray-500">
              No orders to show.
            </div>
          )}
        </section>

        <div className="flex justify-end border-t border-[#edf0e9] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#d9e0d6] bg-[#fafbf7] px-5 py-2 text-sm font-medium shadow-sm transition hover:bg-[#f0f3eb]"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}

function InfoCard({ label, value }) {
  return (
    <div className="rounded-lg border border-[#dce3d9] px-3 py-3">
      <p className="text-[11px] text-gray-500">{label}</p>
      <p className="mt-1 text-sm font-medium text-[#202820]">{value}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const normalized = (status || "").toLowerCase();
  const styles = {
    processing: "border-amber-300 bg-amber-50 text-amber-700",
    pending: "border-amber-300 bg-amber-50 text-amber-700",
    delivered: "border-green-300 bg-green-50 text-green-700",
    confirmed: "border-blue-300 bg-blue-50 text-blue-700",
    shipped: "border-indigo-300 bg-indigo-50 text-indigo-700",
    cancelled: "border-red-300 bg-red-50 text-red-700",
  };

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-1 text-[11px] font-medium ${
        styles[normalized] || "border-gray-300 bg-gray-50 text-gray-600"
      }`}
    >
      {status || "Unknown"}
    </span>
  );
}