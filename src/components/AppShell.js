"use client";
// Persistent shell: sidebar + top bar + language toggle (EN/AR, RTL aware).
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell, ChevronDown, Globe, LayoutGrid, Package, Search, Settings, Shirt,
  ShoppingBag, Tag, UserPlus, Users, Wallet, BarChart3, HelpCircle,Database,Info
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import UserMenu from "@/components/UserMenu";
import { isAdmin } from "@/lib/auth";

const NAV = [
  { href: "/Overview", en: "Overview", ar: "نظرة عامة", icon: LayoutGrid },
  { href: "/products", en: "Products", ar: "المنتجات", icon: Package },
  { href: "/Orders", en: "Orders", ar: "الطلبات", icon: ShoppingBag, badge: 2 },
  { href: "/Customers", en: "Customers", ar: "العملاء", icon: Users },
  { href: "/Promotions", en: "Promotions", ar: "العروض", icon: Tag },
  { href: "/Payments", en: "Payments", ar: "المدفوعات", icon: Wallet },
  { href: "/Settings", en: "Settings Products", ar: "أعدادات المنتجات", icon: Database },
  { href: "/team", en: "Team", ar: "الفريق", icon: UserPlus, adminOnly: true },
  { href: "/Info", en: "Information", ar: "المعلومات", icon: Info, adminOnly: true },
];
// const BOTTOM = [
//   { href: "/Overview#reports", en: "Reports", ar: "التقارير", icon: BarChart3 },
//   { href: "/Overview#help", en: "Help center", ar: "مركز المساعدة", icon: HelpCircle },
//   { href: "/Settings", en: "Settings", ar: "الإعدادات", icon: Settings },
// ];

// Defined at module level (not inside AppShell) so it isn't re-created / remounted on every render.
function NavItem({ item, path, lang }) {
  // Hash links (#activity ...) are never "active" — usePathname() has no hash.
  const active = !item.href.includes("#") && path?.toLowerCase() === item.href.toLowerCase();
  return (
    <Link href={item.href} className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${active ? "bg-[#1c4b36] text-[#f5d77a]" : "text-emerald-50/80 hover:bg-white/5"}`}>
      <item.icon size={18} /><span className="flex-1">{item[lang]}</span>
      {item.badge && <span className="rounded bg-black/30 px-1.5 text-xs">{item.badge}</span>}
    </Link>);
}

export default function AppShell({ children }) {
  const path = usePathname();
  const [lang, setLang] = useState("en");
  const [today, setToday] = useState("");
  const { user } = useAuth();
  const items = NAV.filter((i) => !i.adminOnly || isAdmin(user));

  useEffect(() => {
    setToday(new Date().toLocaleDateString(lang === "ar" ? "ar-EG" : "en-GB", { day: "numeric", month: "long", year: "numeric" }));
  }, [lang]);
  useEffect(() => { try { setLang(localStorage.getItem("lang") || "en"); } catch {} }, []);
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"; }, [lang]);
  const toggle = () => { const n = lang === "en" ? "ar" : "en"; setLang(n); try { localStorage.setItem("lang", n); } catch {} };

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-[#082f1e] p-4 text-white md:flex">
        <div className="mb-4 flex items-center gap-3 border-b border-white/10 pb-4">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#d9b95a] text-[#082f1e]"><Shirt size={20} /></span>
          <div><div className="font-semibold leading-tight">threadline</div><div className="text-[10px] tracking-wide text-emerald-100/60">COMMERCE STUDIO</div></div>
        </div>
        <div className="mb-4 flex items-center justify-between rounded-xl bg-[#0b3824] p-3">
          <div><div className="text-sm font-semibold">Threadline Store</div><div className="text-xs text-emerald-100/60">Cairo, Egypt</div></div><ChevronDown size={16} />
        </div>
        <div className="mb-2 px-3 text-[11px] tracking-widest text-emerald-100/40">{lang === "ar" ? "مساحة العمل" : "WORKSPACE"}</div>
        <nav className="space-y-1">{items.map((i) => <NavItem key={i.en} item={i} path={path} lang={lang} />)}</nav>
        {/* <div className="mt-auto space-y-1 border-t border-white/10 pt-4">
          <div className="mb-2 px-3 text-[11px] tracking-widest text-emerald-100/40">{lang === "ar" ? "رؤى المتجر" : "STORE INSIGHTS"}</div>
          {BOTTOM.map((i) => <NavItem key={i.en} item={i} path={path} lang={lang} />)}
        </div> */}
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-[#e5e7eb] bg-[#f8faf9]/95 px-6 py-3 backdrop-blur">
          <div className="relative max-w-md flex-1">
            <Search size={16} className="absolute start-3 top-2.5 text-gray-400" />
            <input placeholder={lang === "ar" ? "ابحث في الطلبات والمنتجات والعملاء..." : "Search orders, products, customers..."}
              className="w-full rounded-lg bg-gray-100 py-2 ps-9 pe-3 text-sm outline-none" />
          </div>
          <div className="ms-auto hidden text-xs text-gray-500 sm:block" suppressHydrationWarning>{today}</div>
          <button className="relative" aria-label="Notifications">
            <Bell size={18} /><span className="absolute -end-0.5 -top-0.5 h-2 w-2 rounded-full bg-amber-500" />
          </button>
          <button onClick={toggle} className="flex items-center gap-2 rounded-lg border border-[#e5e7eb] bg-white px-3 py-1.5 text-sm font-medium">
            <Globe size={15} />{lang === "en" ? "العربية" : "English"}
          </button>
          <UserMenu />
        </header>
        <main className="mx-auto max-w-7xl p-6">{children}</main>
      </div>
    </div>
  );
}