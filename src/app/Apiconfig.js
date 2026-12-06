// Central API config: endpoints, auth tokens, fetch helpers.
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://localhost:7227").replace(/\/$/, "");
export const PAYMENT_API_BASE_URL = (process.env.NEXT_PUBLIC_PAYMENT_API_BASE_URL || "https://manhole-blimp-glisten.ngrok-free.dev").replace(/\/$/, "") || API_BASE_URL;

const A = `${API_BASE_URL}/api`;
export const ENDPOINTS = {
  // Auth (each key unique)
  register: `${A}/admin/auth/register`,
  verifyEmail: `${A}/admin/auth/verify-email`,
  refreshToken: `${A}/admin/auth/refresh-token`,
  createUserByAdmin: `${A}/admin/auth/create-user-by-admin`,
  logout: `${A}/admin/auth/logout`,
  login: `${A}/admin/auth/login`,
  me: `${A}/admin/auth/me`,
  testAuth: `${A}/admin/auth/test-auth`,
  // Overview
  kpis: `${A}/admin/OverView/Kpis`,
  revenueOverview: `${A}/admin/OverView/revenue/overview`,
  salesByCategory: `${A}/admin/OverView/sales-by-category`,
  recentOrders: `${A}/admin/OverView/Recentorders`,
  bestSellers: `${A}/admin/OverView/Bestsellers`,
  // Resources
  products: `${A}/Product`,
  productState: `${A}/Product/State`,
  productMedia: `${A}/Product/UpdateProductMedia`,
  orders: `${A}/OrderAdmin`,
  orderStatuses: `${A}/OrderAdmin/OrderStuts`,
  orderDetails: `${A}/OrderAdmin/GetOrderDetails`,
  updateOrderStatus: `${A}/OrderAdmin/UpdateStatus`,
  addStatusHistory: `${A}/OrderAdmin/AddStatusHistory`,
  users: `${A}/Useres/GetUserAll`,
  userDetail: `${A}/Useres/GetUserDetail`,
  userState: `${A}/Useres/StateUser`,
  userDelete: `${A}/Useres/Delete`,
  coupons: `${A}/Coupon`,
  discounts: `${A}/Discount`,
  discountRules: `${A}/Discount/Rules`,
  discountTypes: `${A}/Discount/GetDiscountType`,
  payments: `${A}/Payment/GetPaymentAll`,
  paymentMethods: `${A}/Payment/GetAllmethods`,
  createPayment: `${PAYMENT_API_BASE_URL}/api/Payment`, // Paymob via public URL
  brands: `${A}/Brands`,
  categories: `${A}/Categories`,
  subCategories: `${A}/SubCategories`,
  subCategoryActive: `${A}/SubCategories/active`,
  sizes: `${A}/Sizes`,
  colors: `${A}/Colors`,
  cities: `${A}/cities`,
  reviewsAdmin: `${A}/ProductReview/Admin`,
};

// ---- Tokens ----
const AT = "accessToken", RT = "refreshToken";
const ls = () => (typeof window === "undefined" ? null : window.localStorage);
export const getAuthToken = () => { try { return ls()?.getItem(AT) ?? null; } catch { return null; } };
export const getRefreshToken = () => { try { return ls()?.getItem(RT) ?? null; } catch { return null; } };
export function saveAuthTokens(a, r) { try { if (a) ls()?.setItem(AT, a); if (r) ls()?.setItem(RT, r); } catch {} }
export function clearAuthTokens() { try { ls()?.removeItem(AT); ls()?.removeItem(RT); } catch {} }
export const getAuthHeaders = (extra = {}) => ({ ...extra, ...(getAuthToken() ? { Authorization: `Bearer ${getAuthToken()}` } : {}) });

// ---- Errors ----
export function describeStatus(s) {
  return (
    { 
      400: "البيانات المدخلة غير صحيحة",
      401: "انتهت الجلسة، سجّل الدخول مرة أخرى",
      403: "ليس لديك صلاحية لهذا الإجراء",
      404: "الخدمة المطلوبة غير موجودة",
      500: "حدث خطأ في الخادم" 
    }
)[s] || `Unexpected error (${s})`;
}
async function errorDetail(res) {
  try { const d = await res.clone().json(); return d?.message || d?.Message || d?.title || d?.errorMessage || d?.error || null; } catch { return null; }
}

// ---- Core request with 401 -> refresh-token retry ----
let refreshing = null;
async function tryRefresh() {
  const rt = getRefreshToken();
  if (!rt) return false;
  refreshing ??= fetch(ENDPOINTS.refreshToken, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refreshToken: rt }) })
    .then(async (r) => { if (!r.ok) return false; const d = await r.json(); saveAuthTokens(d.accessToken ?? d.token, d.refreshToken); return true; })
    .catch(() => false).finally(() => { refreshing = null; });
  return refreshing;
}
async function request(url, { method = "GET", json, form, auth = true } = {}, retry = true) {
  const headers = auth ? getAuthHeaders() : {};
  if (json !== undefined) headers["Content-Type"] = "application/json";
  let res;
  try {
    res = await fetch(url, { method, headers, cache: "no-store", body: form ?? (json !== undefined ? JSON.stringify(json) : undefined) });
  } catch { throw new Error("تعذر الاتصال بالخادم / Cannot reach the API"); }
  if (res.status === 401 && auth && retry && (await tryRefresh())) return request(url, { method, json, form, auth }, false);
  if (!res.ok) { const e = new Error((await errorDetail(res)) || describeStatus(res.status)); e.status = res.status; throw e; }
  try { return await res.json(); } catch { return null; }
}
export const getJSON = (url, auth = true) => request(url, { auth });
export const postJSON = (url, json, auth = true) => request(url, { method: "POST", json, auth });
export const putJSON = (url, json) => request(url, { method: "PUT", json });
export const postFormData = (url, form) => request(url, { method: "POST", form });
export const putFormData = (url, form) => request(url, { method: "PUT", form });
export const deleteRequest = (url) => request(url, { method: "DELETE" });

// ---- Helpers ----
export const qs = (o) => "?" + new URLSearchParams(Object.entries(o).map(([k, v]) => [k, String(v)])).toString();
export const toList = (d) => (Array.isArray(d) ? d : d?.data ?? d?.items ?? []);
export function imageUrl(p) {
  if (!p || p === "null" || /^image\/procut$/i.test(p)) return "";
  if (/^(https?:|data:|blob:)/i.test(p)) return p;
  return `${API_BASE_URL}${p.startsWith("/") ? "" : "/"}${p}`;
}
export const slugify = (s = "") => s.toLowerCase().trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");