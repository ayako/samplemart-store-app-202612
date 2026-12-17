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
  const baseDiscount =
    daysUntilExpiration <= 1 ? 15 : null;
  if (baseDiscount === null) {
    return null;
  }

  const discountPercent = Math.min(60, baseDiscount + (stockQuantity >= 10 ? 10 : 0));

  return {
    discountPercent,
    discountedPriceInYen: Math.round(priceInYen * (1 - discountPercent / 100)),
  };
}
