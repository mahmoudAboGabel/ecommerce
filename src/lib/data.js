// Mock data — used ONLY when the live API is unreachable (local UI preview).
export const mock = {
  kpis: { totalSales: 128640, salesGrowth: 12.8, totalOrders: 1284, ordersGrowth: 8.2, ordersToday: 24, totalCustomers: 3842, customersGrowth: 6.4, newCustomers: 5, lowStockCount: 3 },
  revenue: { grossSales: 128640, growth: 12.8, points: [18, 22, 19, 26, 24, 29, 27].map((k, i) => ({ date: `2026-11-0${i + 1}`, day: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i], amount: k * 1000 })) },
  categories: [{ categoryName: "Clothing", finalPrice: 81000 }, { categoryName: "Footwear", finalPrice: 38000 }, { categoryName: "Accessories", finalPrice: 9640 }],
  orders: [
    { id: 3908, orderNumber: "ORD-3908", customerName: "Lina Hassan", date: "2026-11-11T10:42:00", paymentMethod: "Card", paymentStatus: "Paid", amount: 4340, status: "New order" },
    { id: 3907, orderNumber: "ORD-3907", customerName: "Omar Khaled", date: "2026-11-11T09:18:00", paymentMethod: "Cash on delivery", paymentStatus: "Pending", amount: 2150, status: "Processing" },
    { id: 3906, orderNumber: "ORD-3906", customerName: "Mariam Adel", date: "2026-11-10T18:32:00", paymentMethod: "Card", paymentStatus: "Paid", amount: 4340, status: "Shipped" },
    { id: 3905, orderNumber: "ORD-3905", customerName: "Youssef Nabil", date: "2026-11-10T14:14:00", paymentMethod: "Cash on delivery", paymentStatus: "Pending", amount: 1990, status: "Delivered" },
    { id: 3904, orderNumber: "ORD-3904", customerName: "Nour Samir", date: "2026-11-08T11:05:00", paymentMethod: "Card", paymentStatus: "Refunded", amount: 2450, status: "Cancelled" },
  ],
  products: [
    { id: 1, name: "Court Classic Leather Sneaker", sku: "SH-CL-042-WH", slug: "court-classic-leather-sneaker", categoryName: "Footwear", brandName: "Northline", price: 2450, stockQuantity: 8, averageRating: 4.8, reviewsCount: 42, isActive: true, mainImage: null },
    { id: 2, name: "Merino Blend Crewneck", sku: "KN-MR-018-FG", slug: "merino-blend-crewneck", categoryName: "Clothing", brandName: "Forma Studio", price: 1890, stockQuantity: 24, averageRating: 4.9, reviewsCount: 28, isActive: true, mainImage: null },
    { id: 3, name: "Indigo Straight Denim", sku: "DN-ST-031-IN", slug: "indigo-straight-denim", categoryName: "Clothing", brandName: "Dayform", price: 2150, stockQuantity: 3, averageRating: 4.6, reviewsCount: 19, isActive: true, mainImage: null },
  ],
  customers: [
    { id: 1, fullName: "Lina Hassan", email: "lina.hassan@example.com", city: "Cairo", role: "Customer", ordersCount: 8, lifetimeSpend: 12840, joinedAt: "2025-03-12", isActive: true },
    { id: 2, fullName: "Omar Khaled", email: "omar.k@example.com", city: "Alexandria", role: "Customer", ordersCount: 5, lifetimeSpend: 9720, joinedAt: "2025-06-02", isActive: true },
    { id: 3, fullName: "Mariam Adel", email: "mariam.adel@example.com", city: "Giza", role: "Customer", ordersCount: 12, lifetimeSpend: 21650, joinedAt: "2025-01-18", isActive: true },
  ],
  coupons: [
    { id: 1, code: "WELCOME15", discountValue: 15, isPercentage: true, userUsed: 128, maxUsage: 500, expiryDate: "2026-11-30", isActive: true },
    { id: 2, code: "STYLE200", discountValue: 200, isPercentage: false, userUsed: 84, maxUsage: 250, expiryDate: "2026-11-20", isActive: true },
    { id: 3, code: "WEEKEND10", discountValue: 10, isPercentage: true, userUsed: 212, maxUsage: 250, expiryDate: "2026-11-15", isActive: false },
  ],
  payments: [
    { id: "PAY-7821", orderNumber: "ORD-3908", customerName: "Lina Hassan", paymentMethod: "Credit Card", amount: 4340, status: "Succeeded", date: "2026-11-11T10:42:00" },
    { id: "PAY-7820", orderNumber: "ORD-3907", customerName: "Omar Khaled", paymentMethod: "Cash on Delivery", amount: 2150, status: "Pending", date: "2026-11-11T09:18:00" },
    { id: "PAY-7817", orderNumber: "ORD-3904", customerName: "Nour Samir", paymentMethod: "Credit Card", amount: 2450, status: "Refunded", date: "2026-11-08T11:05:00" },
  ],
  brands: [{ id: 1, name: "Northline", slug: "northline", isActive: true }],
  categories: [{ id: 1, name: "Clothing", slug: "clothing", isActive: true }, { id: 2, name: "Footwear", slug: "footwear", isActive: true }],
  subCategories: [], sizes: [{ id: 1, name: "M" }], colors: [{ id: 1, name: "Green" }], cities: [{ id: 1, name: "Cairo" }],
};