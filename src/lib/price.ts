export function calculateDiscountedPrice(
  priceInYen: number,
  discountPercent: number,
): number {
  if (!Number.isSafeInteger(priceInYen) || priceInYen < 0) {
    throw new RangeError("価格は0以上の整数で指定してください。");
  }
  if (!Number.isFinite(discountPercent) || discountPercent < 0 || discountPercent > 100) {
    throw new RangeError("値引き率は0から100の範囲で指定してください。");
  }

  return Math.floor(priceInYen * (1 - discountPercent / 100));
}
