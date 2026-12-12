// Discount / rule helpers. Kept outside page.js (App Router pages may only export the default component).
// Validation mirrors the backend (DiscountService.AddDiscount / UpdateAddDiscount) so users get the error before the round-trip.
export const PERCENT = 11, FIXED = 12, BOGO = 14, BULK = 15;

export const TYPE_FALLBACK = [
  { id: PERCENT, name: "Percentage" },
  { id: FIXED, name: "Fixed amount" },
  { id: BOGO, name: "Buy one get one" },
  { id: BULK, name: "Bulk / quantity" },
];
export const typeLabel = (id) => TYPE_FALLBACK.find((t) => t.id === Number(id))?.name ?? "Discount";

export const productName = (p) => p?.productName ?? p?.name ?? "";

// Short human text for a rule, based on its discount's type.
export function ruleText(typeId, r) {
  const t = Number(typeId), v = r.discountValue;
  if (t === BOGO) return `Buy ${r.buyQuantity} get ${r.giftQuantity}${r.giftProductName ? ` · ${r.giftProductName}` : ""}`;
  if (t === PERCENT) return `${v}%`;
  if (t === FIXED) return `${v} EGP`;
  return `${v} off · ${r.buyQuantity}+ items`;
}

// Clean coupon body (the list item also carries userInfoDtos, remainig, createdAt ... which the API doesn't need back).
export const couponPayload = (c, over = {}) => ({
  code: c.code, slug: c.slug, description: c.description, discountValue: c.discountValue,
  maxUsage: c.maxUsage, expiryDate: c.expiryDate, isActive: c.isActive, isPercentage: c.isPercentage, ...over,
});

// f = form state, ctx = { typeId, products, discountName, rule } (rule is set when editing).
export function validateRule(f, { typeId, products, discountName, rule }) {
  const n = Number, t = n(typeId);
  const buy = products.find((p) => String(p.id) === String(f.buyProductId));
  if (!buy) return "Choose the product the customer buys.";
  if (!(n(f.buyQuantity) > 0)) return "Buy quantity must be greater than zero.";
  // A product can belong to one discount only (editing: its own discount is fine).
  const clash = buy.discountName && (rule ? buy.id !== rule.buyProductId && buy.discountName !== discountName : true);
  if (clash) return `“${productName(buy)}” is already assigned to “${buy.discountName}”.`;

  if (t === BOGO) {
    const gift = products.find((p) => String(p.id) === String(f.giftProductId));
    if (!gift) return "Please select a gift product for this offer.";
    if (gift.id === buy.id) return "Buy product and gift product must be different.";
    if (!(n(f.giftQuantity) > 0)) return "Gift quantity must be greater than zero.";
    if (gift.stockQuantity < n(f.giftQuantity)) return `Insufficient stock for the gift product (only ${gift.stockQuantity} left).`;
  } else {
    if (!(n(f.discountValue) > 0)) return "Discount value must be greater than zero.";
    if (t === PERCENT && n(f.discountValue) > 100) return "A percentage discount can't exceed 100.";
  }
  if (buy.stockQuantity < n(f.buyQuantity)) return `Insufficient stock for the buy product (only ${buy.stockQuantity} left).`;
  return null;
}

// Body for POST /Discount/Rules and PUT /Discount/Rules/{id}.
export function rulePayload(f, typeId, discountId) {
  const bogo = Number(typeId) === BOGO;
  return {
    DiscountId: Number(discountId),
    BuyProductId: Number(f.buyProductId),
    BuyQuantity: Number(f.buyQuantity),
    GiftProductId: bogo ? Number(f.giftProductId) : 0,
    GiftQuantity: bogo ? Number(f.giftQuantity) : 0,
    DiscountValue: bogo ? 0 : Number(f.discountValue),
    Description: f.description?.trim() ?? "",
    IsActive: !!f.isActive,
  };
}