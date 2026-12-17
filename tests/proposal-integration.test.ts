import { describe, expect, it } from "vitest";
import { approveMarkdown, MarkdownApprovalError } from "../src/features/markdown/approval";
import { initialProducts } from "../src/features/inventory/products";
import { buildMarkdownProposals } from "../src/features/markdown/proposals";

describe("markdown proposal integration", () => {
  const proposals = buildMarkdownProposals(initialProducts);

  it("AC-1からAC-3: 実在庫から受け入れ条件の提案を組み立てる", () => {
    expect(proposals.find(({ product }) => product.id === "P-011")?.proposal).toEqual({
      discountPercent: 50,
      discountedPriceInYen: 199,
    });
    expect(proposals.find(({ product }) => product.id === "P-012")?.proposal).toEqual({
      discountPercent: 25,
      discountedPriceInYen: 223,
    });
    expect(proposals.find(({ product }) => product.id === "P-005")?.proposal.discountPercent).toBe(60);
  });

  it("AC-4: 提案対象の商品でも売場担当者による承認を拒否する", () => {
    expect(proposals.some(({ product }) => product.id === "P-011")).toBe(true);
    expect(() => approveMarkdown("staff")).toThrow(MarkdownApprovalError);
  });

  it("AC-5: 生鮮4カテゴリで期限当日または前日の商品だけを提案する", () => {
    expect(proposals.every(({ product }) =>
      ["青果", "鮮魚", "精肉", "惣菜"].includes(product.category)
      && product.daysUntilExpiration <= 1,
    )).toBe(true);
    expect(proposals.some(({ product }) => product.id === "P-001")).toBe(false);
    expect(proposals.some(({ product }) => product.id === "P-016")).toBe(false);
  });
});
