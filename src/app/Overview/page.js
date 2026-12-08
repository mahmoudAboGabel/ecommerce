"use client";
import Link from "next/link";
import { ArrowRight, Wallet, ShoppingBag, Users, Boxes } from "lucide-react";
import { ENDPOINTS, getJSON, imageUrl } from "../Apiconfig";
import { useNow } from "../../hooks/useNow";
import { mock } from "@/lib/data";
import { Avatar, Badge, Btn, Card, Notice, PageHeader, StatCard, egp, useApi } from "@/components/ui";

const COLORS = ["#14532d", "#c9962b", "#7aa88b", "#94a3b8"];
const catName = (c) => c.categoryName ?? c.name ?? c.id;

export default function Overview() {
  const me = useApi(() => getJSON(ENDPOINTS.me), { fullName: "Sara" }, []);
  const k = useApi(() => getJSON(ENDPOINTS.kpis), mock.kpis, []);
  const rev = useApi(() => getJSON(ENDPOINTS.revenueOverview), mock.revenue, []);
  const cat = useApi(() => getJSON(ENDPOINTS.salesByCategory), mock.categories, []);
  const rec = useApi(() => getJSON(ENDPOINTS.recentOrders), mock.orders, []);
  const best = useApi(() => getJSON(ENDPOINTS.bestSellers), mock.products, []);
const { list: lowData, loading, offline, reload } = useApi(
  async () => {
    const response = await getJSON(ENDPOINTS.GetLowProduct);

    console.log("API Response:", response);

    return response;
  },
  [],
  []
);

const low = Array.isArray(lowData) ? lowData : [];
  const kp = k.data, pts = rev.data?.points || [], max = Math.max(1, ...pts.map((p) => p.amount));
  const cats = cat.list, total = cats.reduce((s, c) => s + c.finalPrice, 0) || 1;
  let acc = 0;
  const grad = cats.map((c, i) => { const s = acc; acc += (c.finalPrice / total) * 100; return `${COLORS[i % 4]} ${s}% ${acc}%`; }).join(",");
  const name = me.data?.fullName || me.data?.name || "Sara";
  const hour = useNow()?.getHours();

  return (<>
    <Notice offline={k.offline} />
    <PageHeader title={`${hour < 12 ? "Good morning" : "Hello"}, ${name}`}
      subtitle="Here’s what’s happening with your store today."
      action={<Link href="/Orders"><Btn variant="ghost">All orders<ArrowRight size={14} /></Btn></Link>} />
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard icon={Wallet} label="Total sales" value={egp(kp.totalSales)} hint={`+${kp.salesGrowth}% vs last month`} />
      <StatCard icon={ShoppingBag} label="Total orders" value={kp.totalOrder?.toLocaleString()} hint={`Orders today: ${kp.ordersToday}`} />
      <StatCard icon={Users} label="Total customers" value={kp.totalCustomer?.toLocaleString()} hint={`+${kp.newCustomers} new customers`} />
      <StatCard icon={Boxes} label="Low stock alerts" value={String(kp.lowStock).padStart(2, "0")} hint="Products below 10 units" />
    </div>
    <div className="mt-4 grid gap-4 lg:grid-cols-3">
      <Card className="p-6 lg:col-span-2">
        <h3 className="font-semibold">Revenue overview</h3>
        <p className="text-xs text-gray-500">This month · <span className="text-emerald-700">+{rev.data?.growth}%</span></p>
        <div className="mt-3 text-2xl font-semibold">{egp(rev.data?.grossSales)} <span className="text-xs font-normal text-gray-500">Gross sales</span></div>
        <div className="mt-4 flex h-40 items-end gap-3">
          {pts.map((p) => (
            <div key={p.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <div title={egp(p.amount)} className="w-full rounded-t bg-[#14532d]/80" style={{ height: `${(p.amount / max) * 100}%` }} />
              <span className="text-[10px] text-gray-500">{p.day}</span>
            </div>))}
        </div>
      </Card>
      <Card className="p-6">
        <h3 className="font-semibold">Sales by category</h3>
        <div className="mx-auto mt-4 grid h-40 w-40 place-items-center rounded-full" style={{ background: `conic-gradient(${grad})` }}>
          <div className="grid h-28 w-28 place-items-center rounded-full bg-white text-center text-sm font-semibold">
            {egp(total)}<span className="text-xs font-normal text-gray-500">This month</span>
          </div>
        </div>
        <ul className="mt-4 space-y-1 text-sm">{cats.map((c, i) => (
          <li key={catName(c) ?? i} className="flex justify-between">
            <span><i className="me-2 inline-block h-2 w-2 rounded-full" style={{ background: COLORS[i % 4] }} />{catName(c)}</span>
            <span>{Math.round((c.finalPrice / total) * 100)}%</span>
          </li>))}
        </ul>
      </Card>
    </div>
    <div className="mt-4 grid gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
<div className="overflow-hidden rounded-xl border border-[#d5e3d8] bg-white">

  {/* Header */}
  <div className="flex items-center justify-between px-5 py-4">
    <h3 className="font-semibold text-gray-900">
      Recent orders
    </h3>

    <button className="flex items-center gap-2 text-sm text-[#14532d] hover:underline">
      View all
      <span>→</span>
    </button>
  </div>

  {/* Table */}
  <div className="overflow-x-auto">
    <table className="w-full text-sm text-left">

      <thead className="bg-[#f8faf9] text-gray-600">
        <tr className="border-y border-[#d5e3d8]">
          <th className="px-3 py-3 font-medium">Order</th>
          <th className="px-3 py-3 font-medium">Customer</th>
          <th className="px-3 py-3 font-medium">Amount</th>
          <th className="px-3 py-3 font-medium">Status</th>
        </tr>
      </thead>

      <tbody className="divide-y divide-[#d5e3d8]">

        {rec.list.slice(0, 5).map((o) => (

          <tr
            key={o.orderNumber}
            className="transition-colors hover:bg-gray-50"
          >

            {/* Order Number */}
            <td className="whitespace-nowrap px-3 py-3 font-medium text-[#14532d]">
              {o.orderNumber}
            </td>

            {/* Customer */}
            <td className="px-3 py-3">
              <div className="flex items-center gap-3 whitespace-nowrap">
                <Avatar name={o.customerName} />
                <span className="text-gray-800">
                  {o.customerName}
                </span>
              </div>
            </td>

            {/* Amount */}
            <td className="whitespace-nowrap px-3 py-3 font-semibold text-gray-900">
              {egp(o.totalAmount)}
            </td>

            {/* Status */}
            <td className="px-3 py-3">
              <span
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-1 text-xs font-medium
                  ${
                    o.orderStatus === "Delivered"
                      ? "border-green-200 bg-green-50 text-green-700"
                      : o.orderStatus === "Shipped"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : o.orderStatus === "Processing"
                      ? "border-amber-200 bg-amber-50 text-amber-700"
                      : o.orderStatus === "New"
                      ? "border-sky-200 bg-sky-50 text-sky-700"
                      : "border-gray-200 bg-gray-100 text-gray-600"
                  }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {o.orderStatus}
              </span>
            </td>

          </tr>
        ))}

      </tbody>
    </table>
  </div>
</div>
      </Card>
      <Card className="p-5">
        <h3 className="font-semibold">Stock needs attention</h3>
        <p className="mb-3 text-xs text-gray-500">Products with 10 or fewer items left</p>
        {low.map((p) => (
          <div key={p.id} className="flex justify-between border-b py-2 text-sm last:border-0">
            <span>{p.productName}</span><span className="text-rose-700">{p.stockQuantity} units left</span>
          </div>))}
        {!low.length && <p className="text-sm text-gray-500">All products are well stocked.</p>}
      </Card>
    </div>
    <Card className="mt-4 p-5">
      <h3 className="mb-3 font-semibold">Best sellers</h3>
      <div className="grid gap-4 md:grid-cols-3">{best.list.slice(0, best.list.length).map((p, i) => (
        <div key={p.id ?? i} className="flex items-center gap-3 text-sm">
          <span className="text-gray-400">0{i + 1}</span>
          {imageUrl(p.mainImage) ? <img src={imageUrl(p.mainImage)} alt="" className="h-12 w-12 rounded-lg object-cover" /> : <div className="h-12 w-12 rounded-lg bg-gray-100" />}
          <div className="flex-1">
            <div className="font-medium">{p.productname ?? p.name}</div>
            <div className="text-xs text-gray-500">★ {p.averageRating} ({p.reviewsCount}) · {p.stockQuantity} in stock</div>
          </div>
          <b>{egp(p.price)}</b>
        </div>))}
      </div>
    </Card>
  </>);
}