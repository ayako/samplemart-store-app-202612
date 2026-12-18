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

  const [discountNumerator, discountScale] = decimalToFraction(discountPercent);
  const price = BigInt(priceInYen);

  return Number(
    (price * (100n * discountScale - discountNumerator)) /
      (100n * discountScale),
  );
}

function decimalToFraction(value: number): [bigint, bigint] {
  const [coefficient, exponentText] = value.toString().split("e");
  const exponent = Number(exponentText ?? 0);
  const [integerPart, fractionalPart = ""] = coefficient.split(".");
  let numerator = BigInt(`${integerPart}${fractionalPart}`);
  let scale = 10n ** BigInt(fractionalPart.length);

  if (exponent > 0) {
    numerator *= 10n ** BigInt(exponent);
  } else if (exponent < 0) {
    scale *= 10n ** BigInt(-exponent);
  }

  return [numerator, scale];
}
