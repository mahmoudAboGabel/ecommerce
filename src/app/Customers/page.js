"use client";
import { useMemo, useState } from "react";
import { Eye, Users, Sparkles, Wallet, Search } from "lucide-react";
import { ENDPOINTS, getJSON } from "../Apiconfig";
import { mock } from "@/lib/data";
import CustomerModal from "@/components/CustomerModal";
import { Avatar, Badge, Card, Input, Notice, PageHeader, StatCard, Table, egp, fmtDate, useApi } from "@/components/ui";

export default function Customers() {
  const { list, offline, reload } = useApi(() => getJSON(ENDPOINTS.users), mock.customers, []);
  const [q, setQ] = useState(""), [sel, setSel] = useState(null);
  const rows = useMemo(() => list.filter((c) => `${c.fullName} ${c.email}`.toLowerCase().includes(q.toLowerCase())), [list, q]);
  const spend = list.reduce((s, c) => s + (c.lifetimeSpend || 0), 0);
  return (<>
    <PageHeader title="Customer directory" subtitle="Know your customers and their purchase history." />
    <div className="grid gap-4 sm:grid-cols-3">
      <StatCard icon={Users} label="registered customers" value={list.length.toLocaleString()} />
      <StatCard icon={Sparkles} label="New customers" value={list.filter((c)=> Date.now() - new Date(c.joinedAt)
        < 30 * 864e5).length} />
        <StatCard icon={Wallet} label="Lifetime spend" value={egp(spend)} />
    </div>
    <Card className="mt-4">
      <Notice offline={offline} />
      <div className="relative p-5">
        <Search size={15} className="absolute start-8 top-8 text-gray-400" /><Input className="ps-9"
          placeholder="Search customers..." value={q} onChange={(e)=> setQ(e.target.value)} /></div>
      <Table cols={["Customer", "City" , "Role" , "Orders" , "Lifetime spend" , "Joined" , "Actions" ]}>{rows.map((c) =>
        (
        <tr key={c.id}>
          <td className="px-4 py-3">
            <div className="flex items-center gap-3">
              <Avatar name={c.fullName} />
              <div>
                <div className="font-medium">{c.fullName}</div>
                <div className="text-xs text-gray-400">{c.email}</div>
              </div>
            </div>
          </td>
          <td className="px-4">{c.city}</td>
          <td className="px-4">
            <Badge tone="gray">{c.role || "Customer"}</Badge>
          </td>
          <td className="px-4">{c.ordersCount}</td>
          <td className="px-4 font-medium">{egp(c.lifetimeSpend)}</td>
          <td className="px-4 text-xs text-gray-500">{fmtDate(c.joinedAt)}</td>
          <td className="px-4"><button onClick={()=> setSel(c)}>
              <Eye size={16} /></button></td>
        </tr>))}</Table>
      <p className="p-4 text-xs text-gray-500">Showing {rows.length} of {list.length}</p>
    </Card>
    {sel && <CustomerModal customer={sel} onClose={()=> setSel(null)} onChanged={reload} />}
  </>);
}