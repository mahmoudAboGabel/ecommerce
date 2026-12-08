// Discount-rule helpers. Kept outside page.js because Next.js App Router
// pages may only export the default component (plus a few reserved names).
export const BOGO = 14;

// Validates a discount rule per the BOGO / regular rules.
export function validateRule(r) {
  if (Number(r.discountTypeId) === BOGO) {
    if (!(r.giftProductId > 0 && r.giftQuantity > 0)) return "BOGO needs a gift product and quantity > 0";
    if (r.giftProductId === r.buyProductId) return "Gift product must differ from the buy product";
    return null;
  }
  return r.discountValue > 0 ? null : "Discount value must be greater than 0";
}

export const normalizeRule = (r) =>
  Number(r.discountTypeId) === BOGO ? { ...r, discountValue: 0 } : { ...r, giftProductId: 0, giftQuantity: 0 };