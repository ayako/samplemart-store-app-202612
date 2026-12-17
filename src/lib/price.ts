export function validatePriceInYen(priceInYen: number): void {
  if (!Number.isSafeInteger(priceInYen) || priceInYen < 0) {
    throw new RangeError("価格は0以上の整数で指定してください。");
  }
}

export function calculateDiscountedPrice(
  priceInYen: number,
  discountPercent: number,
): number {
  validatePriceInYen(priceInYen);
  const rate = String(discountPercent).match(/^(\d+)(?:\.(\d{1,2}))?$/);
  if (!Number.isFinite(discountPercent) || discountPercent < 0 || discountPercent > 100 || !rate) {
    throw new RangeError("値引き率は0から100の範囲で小数第2位まで指定してください。");
  }

  const hundredthsOfPercent = BigInt(rate[1]) * 100n + BigInt((rate[2] ?? "").padEnd(2, "0"));
  return Number(BigInt(priceInYen) * (10000n - hundredthsOfPercent) / 10000n);
}
