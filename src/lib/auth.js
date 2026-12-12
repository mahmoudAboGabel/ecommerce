// طبقة الـ API الخاصة بالمصادقة + إدارة التوكنات + تجديد الجلسة تلقائياً

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://localhost:7227").replace(/\/$/, "");
const AUTH = `${API_BASE}/api/admin/auth`;
const STORAGE_KEY = "tl-auth";

// الموظف الجديد بيتعمل بصلاحيات Administrator (تقدر تغيّره من NEXT_PUBLIC_EMPLOYEE_ROLE)
const DEFAULT_ROLE_NAME = process.env.NEXT_PUBLIC_EMPLOYEE_ROLE || "Administrator";

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

/* ───────── التوكنات ───────── */
export function getTokens() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null;
  } catch {
    return null;
  }
}
export function saveTokens({ accessToken, refreshToken }) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ accessToken, refreshToken }));
  } catch {}
}
export function clearTokens() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {}
}

/* ───────── أدوات مساعدة ───────── */
const unwrap = (d) => (d && typeof d === "object" && "value" in d && d.value ? d.value : d);

async function parse(res) {
  if (res.status === 204) return null;
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

function messageFrom(data, status) {
  if (data?.errorMessage) return data.errorMessage;
  if (data?.errors && typeof data.errors === "object") {
    const first = Object.values(data.errors).flat()[0];
    if (first) return String(first);
  }
  if (data?.message) return data.message;
  if (data?.title) return data.title;
  if (status === 401) return "Invalid credentials or session expired.";
  if (status === 403) return "You don't have permission to do this.";
  return "Something went wrong. Please try again.";
}

async function request(url, options) {
  let res;
  try {
    res = await fetch(url, options);
  } catch {
    throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
  }
  const data = await parse(res);
  if (!res.ok || data?.isSuccess === false) {
    throw new ApiError(messageFrom(data, res.status), res.status, data);
  }
  return data;
}

const json = (body) => ({
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

/* ───────── تجديد الجلسة (طلب واحد فقط حتى لو فيه طلبات كتير فشلت) ───────── */
let refreshing = null;

export function refreshSession() {
  if (!refreshing) {
    refreshing = (async () => {
      const t = getTokens();
      if (!t?.refreshToken) throw new ApiError("No session.", 401);
      const data = unwrap(await request(`${AUTH}/refresh-token`, json({ RefreshToken: t.refreshToken })));
      saveTokens(data);
      return data;
    })().finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}

/**
 * fetch مع Bearer token. لو رجع 401 يجدد التوكن مرة واحدة ويعيد الطلب.
 * استخدمه في كل طلبات الـ API المحمية (المنتجات، العملاء، ...).
 */
export async function authFetch(url, options = {}) {
  const send = (token) =>
    fetch(url, {
      ...options,
      headers: { ...(options.headers || {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    });

  let res = await send(getTokens()?.accessToken);

  if (res.status === 401 && getTokens()?.refreshToken) {
    try {
      const fresh = await refreshSession();
      res = await send(fresh.accessToken);
    } catch {
      clearTokens();
      window.dispatchEvent(new Event("auth:expired"));
    }
  }
  return res;
}

async function authRequest(url, options) {
  let res;
  try {
    res = await authFetch(url, options);
  } catch {
    throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
  }
  const data = await parse(res);
  if (!res.ok || data?.isSuccess === false) throw new ApiError(messageFrom(data, res.status), res.status, data);
  return data;
}

/* ───────── Endpoints ───────── */
export async function login(email, password) {
  const data = unwrap(await request(`${AUTH}/login`, json({ Email: email, Password: password })));
  saveTokens(data);
  return data; // { accessToken, refreshToken, expiresIn, user }
}

export function fetchMe() {
  return authRequest(`${AUTH}/me`).then(unwrap);
}

export async function logout() {
  const t = getTokens();
  clearTokens();
  if (!t?.refreshToken) return;
  try {
    await fetch(`${AUTH}/logout`, json({ RefreshToken: t.refreshToken }));
  } catch {} // best effort
}

// إضافة موظف بصلاحيات أدمن (للأدمن المسجل دخوله فقط)

export function createUserByAdmin(values, imageFile) {
  const fd = new FormData();

  fd.append("FullName", values.fullName.trim());
  fd.append("Email", values.email.trim());
  fd.append("PhoneNumber", values.phoneNumber.trim());
  fd.append("Password", values.password);
  fd.append("ConfirmPassword", values.confirmPassword);

  // إرسال CityId كرقم صحيح
  const cityId = Number(values.CityId);

  if (!Number.isInteger(cityId) || cityId < 1) {
    throw new Error("Please select a valid city.");
  }

  fd.append("CityId", String(cityId));

  fd.append("Area", values.area.trim());
  fd.append("Address", values.address.trim());

  fd.append("EmailConfirmed", "true");

  if (DEFAULT_ROLE_NAME) {
    fd.append("RoleName", DEFAULT_ROLE_NAME);
  }

  if (imageFile) {
    fd.append("FormFile", imageFile);
  }

  // لا تضف Content-Type يدوياً مع FormData
  return authRequest(
    `${AUTH}/CreateUserByAdmin`,
    {
      method: "POST",
      body: fd
    }
  ).then(unwrap);
}


// تحقق من الدور القادم من استجابة الـ API فقط؛ لا نعتمد على قيمة يحددها المتصفح.
export function isAdmin(user) {
  if (!user || typeof user !== "object") return false;

  const roleValues = [
    user.role,
    user.roleName,
    user.Role,
    user.RoleName,
    user.roles,
    user.Roles,
    user["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"],
    user.user?.role,
    user.user?.roleName,
    user.user?.roles,
  ];

  const names = roleValues.flatMap((value) => {
    if (Array.isArray(value)) return value;
    return value == null ? [] : [value];
  }).map((value) => {
    if (typeof value === "string") return value;
    if (value && typeof value === "object") {
      return value.name ?? value.roleName ?? value.Name ?? value.RoleName ?? "";
    }
    return "";
  });

  return names.some((name) => ["administrator", "admin"].includes(String(name).trim().toLowerCase()));
}
