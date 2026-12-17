import { calculateDiscountedPrice } from "../../lib/price";

export interface MarkdownInput {
  priceInYen: number;
  daysUntilExpiration: number;
  stockQuantity: number;
}

export interface MarkdownProposal {
  discountPercent: number;
  discountedPriceInYen: number;
}

export function calculateMarkdown({
  priceInYen,
  daysUntilExpiration,
  stockQuantity,
}: MarkdownInput): MarkdownProposal | null {
  if (!Number.isSafeInteger(daysUntilExpiration) || daysUntilExpiration < 0) {
    throw new RangeError("期限までの日数は0以上の整数で指定してください。");
  }
  if (!Number.isSafeInteger(stockQuantity) || stockQuantity < 0) {
    throw new RangeError("在庫数は0以上の整数で指定してください。");
  }

  let baseDiscount: number;
  if (daysUntilExpiration === 0) {
    baseDiscount = 50;
  } else if (daysUntilExpiration === 1) {
    baseDiscount = 15;
  } else {
    return null;
  }

  const discountPercent = Math.min(60, baseDiscount + (stockQuantity >= 10 ? 10 : 0));

  return {
    discountPercent,
    discountedPriceInYen: calculateDiscountedPrice(priceInYen, discountPercent),
  };
}
