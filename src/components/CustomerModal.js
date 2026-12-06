"use client";
import { useState } from "react";
import { ENDPOINTS, getJSON, putJSON, deleteRequest, qs } from "@/app/Apiconfig";
import { Badge, Btn, Modal, Notice, Switch, egp, fmtDate, useApi } from "./ui";

// Shows a user's details/orders; toggles active state; deletes the user.
export default function CustomerModal({ customer, onClose, onChanged }) {
  const { data, offline } = useApi(() => getJSON(ENDPOINTS.userDetail + qs({ USerId: customer.id })), customer, [customer.id]);
  const [active, setActive] = useState(customer.isActive !== false), [err, setErr] = useState("");
  const orders = data?.orders || [];
  async function toggle(v) { try { await putJSON(ENDPOINTS.userState + qs({ USerId: customer.id, Active: v }), null); setActive(v); onChanged?.(); } catch (e) { setErr(e.message); } }
  async function remove() { if (!confirm("Delete this user?")) return; try { await deleteRequest(ENDPOINTS.userDelete + qs({ USerId: customer.id })); onChanged?.(); onClose(); } catch (e) { setErr(e.message); } }
  return (
    <Modal title={customer.fullName} onClose={onClose}>
      <Notice offline={offline} error={err} />
      <p className="text-sm text-gray-500">{customer.email} · {customer.city}</p>
      <div className="my-4 flex items-center justify-between rounded-lg bg-gray-50 p-3 text-sm"><span>Account active</span><Switch checked={active} onChange={toggle} /></div>
      <h4 className="mb-2 text-sm font-semibold">Orders</h4>
      {orders.length ? orders.map((o) => <div key={o.orderNumber} className="flex justify-between border-b py-2 text-sm"><span>{o.orderNumber} · {fmtDate(o.date)}</span><span>{egp(o.amount)} <Badge>{o.status}</Badge></span></div>) : <p className="text-sm text-gray-500">No orders to show.</p>}
      <Btn variant="danger" className="mt-4" onClick={remove}>Delete user</Btn>
    </Modal>);
}