
"use client";

import {
  ShoppingBag,
  Package,
  ShoppingCart,
  Users,
  CreditCard,
  Tags,
  BarChart3,
  Settings,
  ShieldCheck,
  TrendingUp,
  Globe,
  Truck,
  UserCog,
  CheckCircle2,
  ArrowUpRight,
  LayoutDashboard,
  Store,
  Clock,
  Target,
  Zap,
} from "lucide-react";

const features = [
  {
    icon: Package,
    title: "إدارة المنتجات",
    description:
      "إدارة جميع منتجات المتجر من مكان واحد، مع إمكانية إضافة منتجات جديدة وتعديل بياناتها وحذف المنتجات غير المتاحة.",
    points: [
      "إضافة منتجات وصور وأسعار جديدة.",
      "تعديل بيانات المنتجات والمخزون.",
      "حذف المنتجات وإدارة التصنيفات.",
      "متابعة الكميات المتاحة.",
    ],
    color: "blue",
  },
  {
    icon: ShoppingCart,
    title: "إدارة الطلبات",
    description:
      "متابعة جميع طلبات العملاء وتنظيم مراحل تنفيذ الطلب بداية من استلامه وحتى تسليمه.",
    points: [
      "عرض جميع الطلبات وتفاصيلها.",
      "متابعة حالة كل طلب.",
      "تحديث حالة الطلبات.",
      "الوصول إلى بيانات العميل والمنتجات المطلوبة.",
    ],
    color: "orange",
  },
  {
    icon: Users,
    title: "إدارة العملاء",
    description:
      "الاحتفاظ ببيانات العملاء وتنظيم معلوماتهم لمساعدتك على فهم جمهور متجرك وتحسين تجربة الشراء.",
    points: [
      "عرض قائمة العملاء.",
      "متابعة بيانات التواصل.",
      "الاطلاع على سجل الطلبات.",
      "تحليل سلوك العملاء.",
    ],
    color: "purple",
  },
  {
    icon: CreditCard,
    title: "إدارة المدفوعات",
    description:
      "متابعة عمليات الدفع ومعرفة حالة المعاملات المالية المرتبطة بطلبات المتجر.",
    points: [
      "متابعة عمليات الدفع.",
      "معرفة حالة المعاملات.",
      "ربط المدفوعات بالطلبات.",
      "مراجعة العمليات الناجحة والفاشلة.",
    ],
    color: "green",
  },
  {
    icon: Tags,
    title: "العروض والخصومات",
    description:
      "إنشاء العروض الترويجية والخصومات لمساعدة المتجر على جذب عملاء جدد وزيادة المبيعات.",
    points: [
      "إنشاء أكواد الخصم.",
      "تحديد نسبة أو قيمة الخصم.",
      "تحديد فترة صلاحية العروض.",
      "متابعة الحملات الترويجية.",
    ],
    color: "pink",
  },
  {
    icon: UserCog,
    title: "إدارة فريق العمل",
    description:
      "تنظيم حسابات فريق العمل وتوزيع المسؤوليات والصلاحيات حسب طبيعة كل وظيفة.",
    points: [
      "إضافة أعضاء فريق العمل.",
      "تنظيم حسابات المستخدمين.",
      "تحديد الصلاحيات.",
      "التحكم في الوصول إلى أقسام النظام.",
    ],
    color: "indigo",
  },
  {
    icon: BarChart3,
    title: "الإحصائيات والتقارير",
    description:
      "تحويل بيانات المتجر إلى معلومات واضحة تساعدك على تقييم الأداء واتخاذ قرارات تجارية أفضل.",
    points: [
      "متابعة إجمالي المبيعات.",
      "معرفة عدد الطلبات.",
      "متابعة أداء المنتجات.",
      "تحليل نمو المتجر.",
    ],
    color: "cyan",
  },
  {
    icon: Settings,
    title: "إعدادات النظام",
    description:
      "التحكم في إعدادات المتجر والبيانات الأساسية وتجهيز النظام بما يتناسب مع طبيعة نشاطك التجاري.",
    points: [
      "إدارة بيانات المتجر.",
      "تعديل الإعدادات العامة.",
      "إدارة تفضيلات النظام.",
      "ضبط إعدادات الحساب.",
    ],
    color: "gray",
  },
];

const benefits = [
  {
    icon: Globe,
    title: "التواجد على الإنترنت",
    description:
      "الوصول إلى العملاء عبر الإنترنت وإتاحة المنتجات أمام جمهور أكبر دون التقيد بموقع جغرافي محدد.",
  },
  {
    icon: TrendingUp,
    title: "زيادة فرص المبيعات",
    description:
      "تسهيل وصول العملاء إلى المنتجات وإتمام عمليات الشراء في أي وقت.",
  },
  {
    icon: Clock,
    title: "توفير الوقت والجهد",
    description:
      "إدارة المنتجات والطلبات والعملاء من لوحة تحكم واحدة بدلاً من الاعتماد على العمليات اليدوية.",
  },
  {
    icon: ShieldCheck,
    title: "تنظيم وإدارة أفضل",
    description:
      "تجميع بيانات المتجر في نظام منظم يساعد على تقليل الأخطاء وتحسين متابعة العمليات.",
  },
  {
    icon: Target,
    title: "قرارات مبنية على البيانات",
    description:
      "الاعتماد على الإحصائيات والتقارير لفهم أداء المتجر وتحديد فرص التطوير.",
  },
  {
    icon: Zap,
    title: "سرعة تنفيذ العمليات",
    description:
      "الوصول السريع إلى المعلومات وتنفيذ المهام اليومية من خلال واجهة موحدة.",
  },
];

const colorClasses = {
  blue: "bg-blue-500/10 text-blue-500",
  orange: "bg-orange-500/10 text-orange-500",
  purple: "bg-purple-500/10 text-purple-500",
  green: "bg-green-500/10 text-green-500",
  pink: "bg-pink-500/10 text-pink-500",
  indigo: "bg-indigo-500/10 text-indigo-500",
  cyan: "bg-cyan-500/10 text-cyan-500",
  gray: "bg-gray-500/10 text-gray-500",
};

export default function InformationPage() {
  return (
    <main
      dir="rtl"
      className="min-h-screen bg-slate-50 text-slate-800"
    >
      <div className="mx-auto max-w-7xl px-5 py-10 md:px-8">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-blue-600">
              <LayoutDashboard size={17} />
              <span>لوحة التحكم / Information</span>
            </div>

            <h1 className="text-3xl font-bold text-slate-900">
              معلومات عن النظام
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              تعرف على إمكانيات النظام وكيفية استخدامه لإدارة متجرك.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <Store className="text-blue-600" size={21} />
            <span className="font-semibold">Store Management</span>
          </div>
        </div>

        {/* Hero */}
        <section className="relative mb-12 overflow-hidden rounded-3xl bg-gradient-to-l from-slate-950 via-blue-950 to-blue-800 px-7 py-12 text-white md:px-12 md:py-16">
          <div className="relative z-10 max-w-3xl">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm">
              <ShoppingBag size={16} />
              نظام متكامل لإدارة المتاجر الإلكترونية
            </span>

            <h2 className="mb-5 text-3xl font-extrabold leading-relaxed md:text-5xl">
              أدِر متجرك بالكامل
              <br />
              من مكان واحد
            </h2>

            <p className="max-w-2xl text-base leading-8 text-blue-100 md:text-lg">
              منصة إدارية متكاملة تمنحك القدرة على التحكم في منتجاتك،
              ومتابعة طلبات العملاء، وإدارة المدفوعات، وتنظيم فريق العمل،
              ومراقبة أداء متجرك من خلال لوحة تحكم سهلة ومنظمة.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3">
                <CheckCircle2 size={18} className="text-green-400" />
                إدارة مركزية
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3">
                <CheckCircle2 size={18} className="text-green-400" />
                متابعة مستمرة
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3">
                <CheckCircle2 size={18} className="text-green-400" />
                تقارير وتحليلات
              </div>
            </div>
          </div>

          <div className="pointer-events-none absolute -left-12 -top-16 h-72 w-72 rounded-full bg-blue-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 right-1/3 h-72 w-72 rounded-full bg-cyan-400/10 blur-3xl" />
        </section>

        {/* Importance */}
        <section className="mb-14">
          <div className="mb-8">
            <span className="text-sm font-bold text-blue-600">
              WHY ONLINE STORE?
            </span>

            <h2 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
              لماذا تحتاج إلى موقع إلكتروني؟
            </h2>

            <p className="mt-3 max-w-3xl leading-8 text-slate-500">
              أصبح الموقع الإلكتروني أحد الأدوات المهمة لأي نشاط تجاري
              يريد التوسع والوصول إلى عملاء جدد. فهو لا يقتصر على عرض
              المنتجات فقط، بل يساعد على تنظيم عمليات البيع وإدارة
              العلاقة مع العملاء وتحسين كفاءة العمل.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {benefits.map((item, index) => {
              const Icon = item.icon;

              return (
                <div
                  key={index}
                  className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon size={25} />
                  </div>

                  <h3 className="mb-3 text-lg font-bold">
                    {item.title}
                  </h3>

                  <p className="text-sm leading-7 text-slate-500">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Dashboard Features */}
        <section className="mb-14">
          <div className="mb-8">
            <span className="text-sm font-bold text-blue-600">
              SYSTEM FEATURES
            </span>

            <h2 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
              ماذا يمكنك أن تفعل من خلال لوحة التحكم؟
            </h2>

            <p className="mt-3 max-w-3xl leading-8 text-slate-500">
              تحتوي لوحة التحكم على مجموعة من الأقسام التي تساعدك
              على إدارة جميع العمليات اليومية لمتجرك بسهولة.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <article
                  key={index}
                  className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:shadow-md"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl ${colorClasses[feature.color]}`}
                      >
                        <Icon size={25} />
                      </div>

                      <h3 className="text-lg font-bold text-slate-900">
                        {feature.title}
                      </h3>
                    </div>

                    <span className="text-sm font-semibold text-slate-300">
                      0{index + 1}
                    </span>
                  </div>

                  <p className="mb-5 text-sm leading-7 text-slate-500">
                    {feature.description}
                  </p>

                  <div className="space-y-3 border-t border-slate-100 pt-5">
                    {feature.points.map((point, pointIndex) => (
                      <div
                        key={pointIndex}
                        className="flex items-start gap-2 text-sm text-slate-600"
                      >
                        <CheckCircle2
                          size={17}
                          className="mt-0.5 shrink-0 text-green-500"
                        />
                        <span>{point}</span>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Workflow */}
        <section className="mb-14 rounded-3xl border border-slate-200 bg-white p-7 md:p-10">
          <div className="mb-8">
            <span className="text-sm font-bold text-blue-600">
              HOW IT WORKS
            </span>

            <h2 className="mt-2 text-2xl font-bold text-slate-900">
              كيف تتم إدارة المتجر؟
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-500">
              تبدأ رحلة العميل من تصفح المنتجات وحتى استلام الطلب،
              بينما تتابع أنت جميع مراحل العملية من لوحة التحكم.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Store,
                title: "عرض المنتجات",
                desc: "يقوم العميل بتصفح المنتجات واختيار ما يناسبه.",
              },
              {
                icon: ShoppingCart,
                title: "إنشاء الطلب",
                desc: "يضيف العميل المنتجات إلى السلة ويؤكد طلب الشراء.",
              },
              {
                icon: CreditCard,
                title: "إتمام الدفع",
                desc: "يختار العميل طريقة الدفع المناسبة له.",
              },
              {
                icon: Truck,
                title: "تجهيز الطلب",
                desc: "تتابع الإدارة الطلب وتعمل على تجهيزه وتسليمه.",
              },
            ].map((step, index) => {
              const Icon = step.icon;

              return (
                <div key={index} className="relative">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <Icon size={27} />
                  </div>

                  <span className="mb-2 block text-xs font-bold text-blue-600">
                    STEP 0{index + 1}
                  </span>

                  <h3 className="mb-2 font-bold">{step.title}</h3>

                  <p className="text-sm leading-7 text-slate-500">
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Final Section */}
        <section className="rounded-3xl border border-blue-100 bg-blue-50 p-7 md:p-10">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white">
                <LayoutDashboard size={25} />
              </div>

              <h2 className="mb-3 text-2xl font-bold text-slate-900">
                كل أدوات إدارة متجرك في مكان واحد
              </h2>

              <p className="text-sm leading-8 text-slate-600">
                الهدف من هذا النظام هو تسهيل إدارة النشاط التجاري
                من خلال توفير بيئة موحدة لإدارة المنتجات والطلبات
                والعملاء والمدفوعات والتقارير. بدلاً من التعامل مع
                كل عملية بشكل منفصل، يمكنك متابعة أعمالك واتخاذ
                قراراتك من خلال لوحة تحكم واحدة.
              </p>
            </div>

            <div className="shrink-0 rounded-2xl bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center gap-2 text-blue-600">
                <ShieldCheck size={22} />
                <span className="font-bold">إدارة أكثر تنظيماً</span>
              </div>

              <p className="text-sm text-slate-500">
                تحكم، متابعة، وتحليل
                <br />
                من مكان واحد.
              </p>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-10 border-t border-slate-200 pt-6 text-center">
          <p className="text-sm text-slate-400">
            Store Management System © {new Date().getFullYear()}
            {" "} - جميع الحقوق محفوظة
          </p>
        </footer>

      </div>
    </main>
  );
}
