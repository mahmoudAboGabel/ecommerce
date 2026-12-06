"use client";
import { useMemo, useState } from "react";
import { Wallet, CreditCard, ShoppingBag } from "lucide-react";
import { ENDPOINTS, getJSON } from "../Apiconfig";
import { mock } from "@/lib/data";
import { Badge, Card, Input, Notice, PageHeader, Select, StatCard, Table, egp, fmtDate, useApi } from "@/components/ui";

const METHODS = ["Credit Card", "Vodafone Cash", "Fawry", "Cash on Delivery", "PayPal"];
export default function Payments() {
  const { list, offline } = useApi(() => getJSON(ENDPOINTS.payments), mock.payments, []);
  const [q, setQ] = useState(""), [m, setM] = useState("");
  const rows = useMemo(() => list.filter((p) => (!m || p.paymentMethod === m) && `${p.orderNumber} ${p.customerName} ${p.id}`.toLowerCase().includes(q.toLowerCase())), [list, q, m]);
  const cod = list.filter((p) => p.paymentMethod === "Cash on Delivery").length;
  return (<>
    <PageHeader title="Payments & transactions" subtitle="Track payment status and method." />
    <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Wallet} label="Gross sales" value={egp(list.reduce((s, p)=> s + (p.amount || 0), 0))} />
        <StatCard icon={CreditCard} label="Online" value={String(list.length - cod).padStart(2, "0" )} />
        <StatCard icon={ShoppingBag} label="Cash on delivery" value={String(cod).padStart(2, "0" )} />
    </div>
    <Card className="mt-4">
        <Notice offline={offline} />
        <div className="flex gap-3 p-5"><Input className="max-w-xs" placeholder="Search orders..." value={q}
                onChange={(e)=> setQ(e.target.value)} />
            <Select className="flex-1" value={m} onChange={(e)=> setM(e.target.value)}>
                <option value="">Payment method</option>{METHODS.map((x) => <option key={x}>{x}</option>)}
            </Select>
        </div>
        <Table cols={["Transaction", "Order" , "Customer" , "Payment method" , "Amount paid" , "Payment status"
            , "Payment date" ]}>{rows.map((p) => (
            <tr key={p.id}>
                <td className="px-4 py-3 font-semibold">{p.id}</td>
                <td className="px-4">{p.orderNumber}</td>
                <td className="px-4">{p.customerName}</td>
                <td className="px-4">{p.paymentMethod}</td>
                <td className="px-4 font-medium">{egp(p.amount)}</td>
                <td className="px-4">
                    <Badge>{p.status}</Badge>
                </td>
                <td className="px-4 text-xs text-gray-500">{fmtDate(p.date)}</td>
            </tr>))}
        </Table>
    </Card>
</>);
}