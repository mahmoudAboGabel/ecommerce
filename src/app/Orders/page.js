"use client";

import { useMemo, useState } from "react";
import { Eye, Sparkles, Clock, Truck, CheckCircle2, Package, RefreshCw } from "lucide-react";
import { ENDPOINTS, getJSON, putJSON, postJSON, qs } from "../Apiconfig";
import { mock } from "@/lib/data";
import {
  Avatar, Badge, Btn, Card, Input, Modal, Notice, PageHeader, Select,
  StatCard, Table, egp, fmtDate, useApi
} from "@/components/ui";
<<<<<<< HEAD
=======

>>>>>>> cf564e4009d08e863ba3d682a644e73539798022
const STATUS_FALLBACK = [
  { id: 1, name: "Pending" },
  { id: 2, name: "Paid" },
  { id: 3, name: "Shipped" },
  { id: 4, name: "Delivered" },
  { id: 5, name: "Cancelled" },
  { id: 6, name: "Confirmed" },
];
<<<<<<< HEAD
=======

const orderCode = (id) => `ORD-${id}`;
>>>>>>> cf564e4009d08e863ba3d682a644e73539798022

const orderCode = (id) => `ORD-${id}`;
export default function Orders() {
  const { list, offline, reload } = useApi(() => getJSON(ENDPOINTS.orders), mock.orders, []);
  const st = useApi(() => getJSON(ENDPOINTS.orderStatuses), [], []);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [sel, setSel] = useState(null);
  const [err, setErr] = useState("");
  const [success, setSuccess] = useState("");
  const [note, setNote] = useState("");
  const [selectedStatusId, setSelectedStatusId] = useState("");
  const [saving, setSaving] = useState(false);

  const statuses = st.list?.length ? st.list : STATUS_FALLBACK;

  const rows = useMemo(() => list.filter((o) => {
    const code = orderCode(o.id);
    const matchesStatus = !status || o.orderStatus === status;
    const matchesSearch = `${code} ${o.id} ${o.customerName || ""} ${o.orderNumber || ""}`
      .toLowerCase()
      .includes(q.trim().toLowerCase());
    return matchesStatus && matchesSearch;
  }), [list, q, status]);

  const count = (s) => String(list.filter((o) => o.orderStatus === s).length).padStart(2, "0");

  async function details(order) {
    const data = await getJSON(
      ENDPOINTS.orderDetails + qs({ orderNumber: order.orderNumber })
    );
    const orderDto = data?.orderDto ?? order;
    return {
      ...data,
      orderDto,
      realId: orderDto.id ?? order.id,
      orderitemsdtos: data?.orderitemsdtos ?? [],
      orderstatusHistorydto: data?.orderstatusHistorydto ?? [],
    };
  }

  async function open(order) {
    setErr("");
    setSuccess("");
    setNote("");
    setSelectedStatusId("");
    try {
      const detail = await details(order);
      setSel(detail);
      const currentStatus = statuses.find((s) => s.name === detail.orderDto?.orderStatus);
      setSelectedStatusId(currentStatus ? String(currentStatus.id) : "");
    } catch (e) {
      setSel({
        orderDto: order,
        realId: order.id,
        orderitemsdtos: [],
        orderstatusHistorydto: [],
      });
      setErr(e.message || "Could not load order details.");
    }
  }

  async function refreshSelectedOrder() {
    if (!sel?.orderDto?.orderNumber) return;
    const updated = await details(sel.orderDto);
    setSel(updated);
    const currentStatus = statuses.find((s) => s.name === updated.orderDto?.orderStatus);
    setSelectedStatusId(currentStatus ? String(currentStatus.id) : "");
  }

  async function setOrderStatus() {
    const statusId = Number(selectedStatusId);
    if (!sel?.realId || !statusId) {
      setErr("Please select an order status.");
      return;
    }

    setSaving(true);
    setErr("");
    setSuccess("");

    try {
      // Update the current order status.
      await putJSON(
        ENDPOINTS.updateOrderStatus + qs({ Id: sel.realId, orderstatusId: statusId }),
        null
      );

      // Add a history record using the exact DTO property names.
      await postJSON(ENDPOINTS.addStatusHistory, {
        OrderStutsId: statusId,
        OrderId: sel.realId,
        Notes: note.trim(),
      });

      setSuccess("Order status updated and history saved successfully.");
      setNote("");
      await reload();
      await refreshSelectedOrder();
    } catch (e) {
      setErr(e.message || "Could not update order status.");
    } finally {
      setSaving(false);
    }
  }

  const history = (sel?.orderstatusHistorydto || [])
    .slice()
    .sort((a, b) => new Date(a.changedAt) - new Date(b.changedAt));

  return (
    <>
      <PageHeader
        title="Order management"
        subtitle="Track every order from placement to delivery."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Sparkles} label="New orders" value={count("Pending")} />
        <StatCard icon={Clock} label="Confirmed" value={count("Confirmed")} />
        <StatCard icon={Truck} label="Shipped" value={count("Shipped")} />
        <StatCard icon={CheckCircle2} label="Delivered" value={count("Delivered")} />
      </div>

      <Card className="mt-4">
        <div className="flex items-center justify-between p-5">
          <h3 className="font-semibold">All orders</h3>
          <span className="rounded border px-2 py-0.5 text-xs text-gray-500">
            <i className="me-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-600" />
            Live updates
          </span>
        </div>

        <div className="flex flex-wrap gap-3 px-5 pb-4">
          <Input
            className="min-w-60 flex-1"
            placeholder="Search by order ID or customer..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {statuses.map((s) => (
              <option key={s.id} value={s.name}>{s.name}</option>
            ))}
          </Select>
          <Btn variant="ghost" onClick={reload}>
            <RefreshCw size={15} /> Refresh
          </Btn>
        </div>

        <Notice offline={offline} error={err} />

        <Table cols={["Order ID", "Customer", "Date", "Payment", "Amount", "Status", "Actions"]}>
          {rows.map((o) => (
            <tr key={o.id}>
              <td className="px-4 py-3 font-semibold">{orderCode(o.id)}</td>
              <td className="px-4">
                <span className="flex items-center gap-2">
                  <Avatar name={o.customerName} />
                  {o.customerName}
                </span>
              </td>
              <td className="px-4 text-xs text-gray-500">{fmtDate(o.orderDate)}</td>
              <td className="px-4 text-xs">{o.payment}</td>
              <td className="px-4 font-medium">{egp(o.totalAmount)}</td>
              <td className="px-4"><Badge>{o.orderStatus}</Badge></td>
              <td className="px-4">
                <button
                  type="button"
                  aria-label={`View ${orderCode(o.id)} details`}
                  onClick={() => open(o)}
                  className="rounded p-2 hover:bg-gray-100"
                >
                  <Eye size={16} />
                </button>
              </td>
            </tr>
          ))}
        </Table>

        <p className="p-4 text-xs text-gray-500">
          Showing {rows.length} of {list.length}
        </p>
      </Card>

      {sel && (
        <Modal
          title={`Order ${orderCode(sel.realId)}`}
          onClose={() => {
            setSel(null);
            setErr("");
            setSuccess("");
          }}
        >
          <div className="space-y-5">
            <Notice error={err} />
            {success && (
              <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                {success}
              </p>
            )}

            <section>
              <h3 className="mb-3 flex items-center gap-2 font-semibold">
                <Package size={17} /> Order information
              </h3>
              <div className="grid grid-cols-2 gap-3 rounded-lg bg-gray-50 p-3 text-sm">
                <div>
                  <p className="text-xs text-gray-500">Order ID</p>
                  <p className="font-semibold">{orderCode(sel.realId)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Customer</p>
                  <p className="font-medium">{sel.orderDto?.customerName || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Payment</p>
                  <p>{sel.orderDto?.payment || "—"}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Order date</p>
                  <p>{fmtDate(sel.orderDto?.orderDate)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Subtotal</p>
                  <p>{egp(sel.orderDto?.subTotal)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Discount</p>
                  <p>{egp(sel.orderDto?.discountAmount)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Shipping</p>
                  <p>{egp(sel.orderDto?.shippingCost)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Total</p>
                  <p className="font-bold">{egp(sel.orderDto?.totalAmount)}</p>
                </div>
              </div>
              {sel.orderDto?.couponCode && (
                <p className="mt-2 text-sm">Coupon: <strong>{sel.orderDto.couponCode}</strong></p>
              )}
              {sel.orderDto?.notes && (
                <p className="mt-2 text-sm text-gray-600">Customer note: {sel.orderDto.notes}</p>
              )}
            </section>

            <section>
              <h3 className="mb-3 font-semibold">Order items</h3>
              {sel.orderitemsdtos.length ? (
                <div className="overflow-x-auto rounded-lg border">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-xs text-gray-500">
                      <tr>
                        <th className="px-3 py-2">Product</th>
                        <th className="px-3 py-2">Unit price</th>
                        <th className="px-3 py-2">Qty</th>
                        <th className="px-3 py-2">Discount</th>
                        <th className="px-3 py-2">Final price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sel.orderitemsdtos.map((item, index) => (
                        <tr key={`${item.productName}-${index}`} className="border-t">
                          <td className="px-3 py-2 font-medium">{item.productName}</td>
                          <td className="px-3 py-2">{egp(item.unitPrice)}</td>
                          <td className="px-3 py-2">{item.quantity}</td>
                          <td className="px-3 py-2">{egp(item.discountAmount)}</td>
                          <td className="px-3 py-2 font-semibold">{egp(item.finalPrice)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-500">
                  No order items were returned.
                </p>
              )}
            </section>

            <section>
              <h3 className="mb-3 font-semibold">Status history</h3>
              <ol className="space-y-3 border-s-2 border-emerald-200 ps-4 text-sm">
                {history.map((entry, index) => (
                  <li key={`${entry.changedAt}-${index}`}>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge>{entry.orderStatus}</Badge>
                      <span className="text-xs text-gray-500">{fmtDate(entry.changedAt)}</span>
                    </div>
                    {entry.notes && <p className="mt-1 text-gray-600">{entry.notes}</p>}
                  </li>
                ))}
                {!history.length && (
                  <li className="text-gray-500">No status history is available.</li>
                )}
              </ol>
            </section>

            <section className="border-t pt-4">
              <h3 className="mb-3 font-semibold">Update order status</h3>
              <Select
                value={selectedStatusId}
                onChange={(e) => setSelectedStatusId(e.target.value)}
              >
                <option value="">Select status</option>
                {statuses.map((s) => (
                  <option key={s.id} value={String(s.id)}>{s.name}</option>
                ))}
              </Select>
              <Input
                className="mt-3"
                placeholder="Status note (optional)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <Btn className="mt-3" disabled={saving || !selectedStatusId} onClick={setOrderStatus}>
                {saving ? "Saving..." : "Save status"}
              </Btn>
            </section>
          </div>
        </Modal>
      )}
    </>
  );
<<<<<<< HEAD
}
=======
}
>>>>>>> cf564e4009d08e863ba3d682a644e73539798022
