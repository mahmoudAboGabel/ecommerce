"use client";
import { useMemo, useState } from "react";
import { Eye, Sparkles, Clock, Truck, CheckCircle2 } from "lucide-react";
import { ENDPOINTS, getJSON, putJSON, postJSON, qs } from "../Apiconfig";
import { mock } from "@/lib/data";
import { Avatar, Badge, Btn, Card, Input, Modal, Notice, PageHeader, Select, StatCard, Table, egp, fmtDate, useApi } from "@/components/ui";

export default function Orders() {
  const { list, offline, reload } = useApi(() => getJSON(ENDPOINTS.orders), mock.orders, []);
  const st = useApi(() => getJSON(ENDPOINTS.orderStatuses), [], []);
  const [q, setQ] = useState(""), [status, setStatus] = useState(""), [sel, setSel] = useState(null), [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const rows = useMemo(() => list.filter((o) => (!status || o.orderStatus === status) && `${o.orderNumber} ${o.customerName}`.toLowerCase().includes(q.toLowerCase())), [list, q, status]);
  const count = (s) => String(list.filter((o) => o.orderStatus === s).length).padStart(2, "0");

  // list items may have id === 0 -> resolve the real id via GetOrderDetails (orderDto.id)
  async function details(o) {
    const d = await getJSON(ENDPOINTS.orderDetails + qs({ orderNumber: o.orderNumber }));
    return { ...d, realId: o.Id || d?.orderDto?.Id };
  }
  async function open(o) {
    setErr("");
    try { setSel(await details(o)); } catch (e) { setSel({ orderDto: o, realId: o.id, orderstatusHistorydto: [] }); setErr(e.message); }
  }
  async function setOrderStatus(statusId) {
    try { await putJSON(ENDPOINTS.updateOrderStatus + qs({ Id: sel.realId, orderstatusId: statusId }), null); reload(); setSel(null); } catch (e) { setErr(e.message); }
  }
  async function addHistory(statusId) {
    try { await postJSON(ENDPOINTS.addStatusHistory, { orderId: sel.realId, orderStatusId: statusId, note }); setNote(""); open({ orderNumber: sel.orderDto?.orderNumber, id: sel.realId }); } catch (e) { setErr(e.message); }
  }
  const history = (sel?.orderstatusHistorydto || []).slice().sort((a, b) => new Date(a.date || a.createdAt) - new Date(b.date || b.createdAt));

  return (<>
      <PageHeader title="Order management" subtitle="Track every order from placement to delivery." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Sparkles} label="New orders" value={count("New order")} />
          <StatCard icon={Clock} label="Processing" value={count("Processing")} />
          <StatCard icon={Truck} label="Shipped" value={count("Shipped")} />
          <StatCard icon={CheckCircle2} label="Delivered" value={count("Delivered")} />
      </div>
      <Card className="mt-4">
          <div className="flex items-center justify-between p-5">
              <h3 className="font-semibold">All orders</h3><span
                  className="rounded border px-2 py-0.5 text-xs text-gray-500"><i
                      className="me-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-600" />Live updates</span>
          </div>
          <div className="flex flex-wrap gap-3 px-5 pb-4">
            <Input className="min-w-60 flex-1" placeholder="Search orders..." value={q} onChange={(e)=> setQ(e.target.value)} />
                <Select value={status} onChange={(e)=> setStatus(e.target.value)}>
                    <option value="">All statuses</option>
                    {["Pending", "Paid", "Shipped", "Delivered", "Confirmed", "Cancelled"].map((s) => <option key={s}>{s}
                    </option>)}
                </Select>
            <Input type="date" className="w-40" /></div>
          <Notice offline={offline} error={err} />
          <Table cols={["Order", "Customer" , "Date" , "Payment" , "Amount" , "Status" , "Actions" ]}>{rows.map((o) => (
              <tr key={o.orderNumber}>
                <td className="px-4 py-3 font-semibold">{o.orderNumber}</td>
                <td className="px-4">
                    <span className="flex items-center gap-2">
                        <Avatar name={o.customerName} />{o.customerName}
                    </span>
                </td>
                <td className="px-4 text-xs text-gray-500">{fmtDate(o.orderDate)}</td>
                <td className="px-4 text-xs">{o.payment}</td>
                <td className="px-4 font-medium">{egp(o.totalAmount)}</td>
                <td className="px-4">
                    <Badge>{o.orderStatus}</Badge>
                </td>
                <td className="px-4">
                    <button onClick={()=> open(o)}>
                          <Eye size={16} />
                    </button>
                </td>
              </tr>))}
            </Table>
          <p className="p-4 text-xs text-gray-500">Showing {rows.length} of {list.length}</p>
      </Card>
      {sel && <Modal title={`Order ${sel.orderDto?.orderNumber ?? "" }`} onClose={()=> setSel(null)}>
          <Notice error={err} />
          <ol className="mb-4 space-y-2 border-s-2 border-emerald-200 ps-4 text-sm">
            {history.map((h, i) => 
                <li key={i}>
                    <Badge>{h.statusName || h.status}</Badge> <span className="text-xs text-gray-500">{fmtDate(h.date ||
                        h.createdAt)} {h.note}</span>
                </li>)}
            {!history.length && <li className="text-gray-500">Pending → Paid (online) → admin updates appear here.</li>}
            </ol>
          <Input placeholder="Note (optional)" value={note} onChange={(e)=> setNote(e.target.value)} />
          <div className="mt-3 flex flex-wrap gap-2">
            {(st.list.length ? st.list : 
            [
                { id: 1, name: "Pending" },
                { id: 2, name: "Paid" }, 
                { id: 3, name: "Shipped" },
                { id: 4, name: "Delivered" },
                { id: 5, name: "Cancelled" },
                { id: 6, name: "Confirmed" }
            ]).map((s) => (
              <span key={s.id} className="flex">
                  <Btn variant="ghost" onClick={()=> setOrderStatus(s.id)}>Set {s.name}</Btn>
              </span>))}
            </div>
          <Btn className="mt-3" variant="ghost" onClick={()=> addHistory(st.list[0]?.id ?? 1)}>Add history entry</Btn>
      </Modal>}
  </>);
}