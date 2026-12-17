import { calculateMarkdown, type MarkdownProposal } from "./calculateMarkdown";
import { isMarkdownCategory, type Product } from "../inventory/types";

export interface MarkdownProposalRow {
  product: Product;
  proposal: MarkdownProposal;
}

export function buildMarkdownProposals(
  products: readonly Product[],
): MarkdownProposalRow[] {
  return products.flatMap((product) => {
    if (!isMarkdownCategory(product.category)) {
      return [];
    }

    const proposal = calculateMarkdown(product);
    return proposal ? [{ product, proposal }] : [];
  });
}
