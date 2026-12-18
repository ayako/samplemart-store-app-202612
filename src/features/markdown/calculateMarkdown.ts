import { calculateDiscountedPrice } from "../../lib/price";
import { isMarkdownCategory, type ProductCategory } from "../inventory/types";

export interface MarkdownInput {
  category: ProductCategory;
  priceInYen: number;
  daysUntilExpiration: number;
  stockQuantity: number;
}

export interface MarkdownProposal {
  discountPercent: number;
  discountedPriceInYen: number;
}

export function calculateMarkdown({
  category,
  priceInYen,
  daysUntilExpiration,
  stockQuantity,
}: MarkdownInput): MarkdownProposal | null {
  if (!Number.isSafeInteger(daysUntilExpiration)) {
    throw new RangeError("期限までの日数は整数で指定してください。");
  }
  if (!Number.isSafeInteger(stockQuantity) || stockQuantity < 0) {
    throw new RangeError("在庫数は0以上の整数で指定してください。");
  }
  if (!isMarkdownCategory(category)) {
    return null;
  }

  const baseDiscount =
    daysUntilExpiration === 0 ? 50 : daysUntilExpiration === 1 ? 15 : null;
  if (baseDiscount === null) {
    return null;
  }

  const discountPercent = Math.min(
    60,
    baseDiscount + (stockQuantity >= 10 ? 10 : 0),
  );

  return {
    discountPercent,
    discountedPriceInYen: calculateDiscountedPrice(priceInYen, discountPercent),
  };
}
