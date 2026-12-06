"use client";
import Link from "next/link";
import { ArrowRight, Wallet, ShoppingBag, Users, Boxes } from "lucide-react";
import { ENDPOINTS, getJSON, toList, imageUrl } from "../Apiconfig";
import { useNow } from "../../hooks/useNow";
import { mock } from "@/lib/data";
import { Avatar, Badge, Btn, Card, Notice, PageHeader, StatCard, egp, useApi } from "@/components/ui";

const COLORS = ["#14532d", "#c9962b", "#7aa88b", "#94a3b8"];

export default function Overview() {
  const me = useApi(() => getJSON(ENDPOINTS.me), { fullName: "Sara" }, []);
  const k = useApi(() => getJSON(ENDPOINTS.kpis), mock.kpis, []);
  const rev = useApi(() => getJSON(ENDPOINTS.revenueOverview), mock.revenue, []);
  const cat = useApi(() => getJSON(ENDPOINTS.salesByCategory), mock.categories, []);
  const rec = useApi(() => getJSON(ENDPOINTS.recentOrders), mock.orders, []);
  const best = useApi(() => getJSON(ENDPOINTS.bestSellers), mock.products, []);
  const kp = k.data, pts = rev.data?.points || [], max = Math.max(1, ...pts.map((p) => p.amount));
  const cats = cat.list, total = cats.reduce((s, c) => s + c.finalPrice, 0) || 1;
  let acc = 0;
  const grad = cats.map((c, i) => { const s = acc; acc += (c.finalPrice / total) * 100; return `${COLORS[i % 4]} ${s}% ${acc}%`; }).join(",");
  const low = mock.products.filter((p) => p.stockQuantity <= 10);
  const name = me.data?.fullName || me.data?.name || "Sara";
  const hour = useNow()?.getHours();

  return (<>
    <Notice offline={k.offline} />
    <PageHeader title={`${hour < 12 ? "Good morning" : "Hello" }, ${name}`}
      subtitle="Here’s what’s happening with your store today." action={<Link href="/Orders">
      <Btn variant="ghost">All orders
        <ArrowRight size={14} />
      </Btn>
      </Link>} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Wallet} label="Total sales" value={egp(kp.totalSales)} hint={`+${kp.salesGrowth}% vs last
          month`} />
        <StatCard icon={ShoppingBag} label="Total orders" value={kp.totalOrders?.toLocaleString()} hint={`Orders today:
          ${kp.ordersToday}`} />
        <StatCard icon={Users} label="Total customers" value={kp.totalCustomers?.toLocaleString()}
          hint={`+${kp.newCustomers} new customers`} />
        <StatCard icon={Boxes} label="Low stock alerts" value={String(kp.lowStockCount).padStart(2, "0" )}
          hint="Products below 10 units" />
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <h3 className="font-semibold">Revenue overview</h3>
          <p className="text-xs text-gray-500">This month · <span
              className="text-emerald-700">+{rev.data?.growth}%</span></p>
          <div className="mt-3 text-2xl font-semibold">{egp(rev.data?.grossSales)} <span
              className="text-xs font-normal text-gray-500">Gross sales</span></div>
          <div className="mt-4 flex h-40 items-end gap-3">
            {pts.map((p) => (<div key={p.date} className="flex flex-1 flex-col items-center gap-1">
              <div title={egp(p.amount)} className="w-full rounded-t bg-[#14532d]/80"
                style={{ height: `${(p.amount / max) * 100}%` }} />
              <span className="text-[10px] text-gray-500">{p.day}</span></div>))}
          </div>
        </Card>
        <Card className="p-6">
          <h3 className="font-semibold">Sales by category</h3>
          <div className="mx-auto mt-4 grid h-40 w-40 place-items-center rounded-full"
            style={{ background: `conic-gradient(${grad})` }}>
            <div className="grid h-28 w-28 place-items-center rounded-full bg-white text-center text-sm font-semibold">
              {egp(total)}<br /><span className="text-xs font-normal text-gray-500">This month</span></div>
          </div>
          <ul className="mt-4 space-y-1 text-sm">{cats.map((c, i) => <li key={c.id}
              className="flex justify-between"><span><i className="me-2 inline-block h-2 w-2 rounded-full"
                  style={{ background: COLORS[i % 4] }} />{c.id}</span><span>{Math.round((c.finalPrice /
                total) * 100)}%</span></li>)}</ul>
        </Card>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex justify-between p-5">
            <h3 className="font-semibold">Recent orders</h3>
            <Link href="/Orders" className="text-sm">View all →</Link>
          </div>
          <table className="w-full text-sm">
            <tbody className="divide-y">{rec.list.slice(0, 5).map((o) => (
              <tr key={o.orderNumber}>
                <td className="px-5 py-3 font-medium text-[#14532d]">{o.orderNumber}</td>
                <td className="flex items-center gap-2 py-3">
                  <Avatar name={o.customerName} />{o.customerName}</td>
                <td className="py-3 font-medium">{egp(o.amount)}</td>
                <td className="py-3">
                  <Badge>{o.status}</Badge>
                </td>
              </tr>))}</tbody>
          </table>
        </Card>
        <Card className="p-5">
          <h3 className="font-semibold">Stock needs attention</h3>
          <p className="mb-3 text-xs text-gray-500">Products with 10 or fewer items left</p>
          {low.map((p) => <div key={p.id} className="flex justify-between border-b py-2 text-sm last:border-0">
            <span>{p.name}</span><span className="text-rose-700">{p.stockQuantity} units left</span></div>)}
        </Card>
      </div>
      <Card className="mt-4 p-5">
        <h3 className="mb-3 font-semibold">Best sellers</h3>
        <div className="grid gap-4 md:grid-cols-3">{best.list.slice(0, 3).map((p, i) => (
          <div key={p.id ?? i} className="flex items-center gap-3 text-sm"><span className="text-gray-400">0{i +
              1}</span>
            {imageUrl(p.mainImage) ? <img src={imageUrl(p.mainImage)} alt=""
              className="h-12 w-12 rounded-lg object-cover" /> :
            <div className="h-12 w-12 rounded-lg bg-gray-100" />}
            <div className="flex-1">
              <div className="font-medium">{p.productname ?? p.name}</div>
              <div className="text-xs text-gray-500">★ {p.averageRating} ({p.reviewsCount}) · {p.stockQuantity} in stock
              </div>
            </div><b>{egp(p.price)}</b></div>))}</div>
      </Card>
  </>);
}