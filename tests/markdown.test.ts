import { describe, expect, it } from "vitest";
import { approveMarkdown, MarkdownApprovalError } from "../src/features/markdown/approval";
import { calculateMarkdown } from "../src/features/markdown/calculateMarkdown";
import { calculateDiscountedPrice } from "../src/lib/price";

describe("calculateMarkdown", () => {
  it("AC-1: 当日期限は50%引きで税込199円を提案する", () => {
    expect(calculateMarkdown({ category: "青果", priceInYen: 398, daysUntilExpiration: 0, stockQuantity: 5 })).toEqual({
      discountPercent: 50,
      discountedPriceInYen: 199,
    });
  });

  it("AC-2: 前日かつ在庫10点以上は25%引きし、1円未満を切り捨てる", () => {
    expect(calculateMarkdown({ category: "青果", priceInYen: 298, daysUntilExpiration: 1, stockQuantity: 12 })).toEqual({
      discountPercent: 25,
      discountedPriceInYen: 223,
    });
  });

  it("AC-3: 値引き率は60%を上限とする", () => {
    expect(calculateMarkdown({ category: "青果", priceInYen: 1000, daysUntilExpiration: 0, stockQuantity: 15 })).toEqual({
      discountPercent: 60,
      discountedPriceInYen: 400,
    });
  });

  it("生鮮4カテゴリのみ提案する", () => {
    for (const category of ["青果", "鮮魚", "精肉", "惣菜"] as const) {
      expect(calculateMarkdown({ category, priceInYen: 100, daysUntilExpiration: 0, stockQuantity: 1 })).not.toBeNull();
    }

    for (const category of ["日配", "グロサリー"] as const) {
      expect(calculateMarkdown({ category, priceInYen: 100, daysUntilExpiration: 0, stockQuantity: 1 })).toBeNull();
    }
  });

  it("期限当日・前日以外の商品には提案しない", () => {
    for (const daysUntilExpiration of [-1, 2]) {
      expect(calculateMarkdown({ category: "青果", priceInYen: 100, daysUntilExpiration, stockQuantity: 20 })).toBeNull();
    }
  });

  it("不正な価格・在庫数は拒否する", () => {
    expect(() => calculateMarkdown({ category: "青果", priceInYen: -1, daysUntilExpiration: 0, stockQuantity: 1 })).toThrow(RangeError);
    expect(() => calculateMarkdown({ category: "青果", priceInYen: 100, daysUntilExpiration: 0, stockQuantity: -1 })).toThrow(RangeError);
  });
});

describe("calculateDiscountedPrice", () => {
  it("大きな金額の25%引きでも正確に1円未満を切り捨てる", () => {
    expect(calculateDiscountedPrice(9_007_199_254_740_989, 25)).toBe(
      6_755_399_441_055_741,
    );
  });

  it("小数の値引き率も1円未満を正確に切り捨てる", () => {
    expect(calculateDiscountedPrice(101, 12.5)).toBe(88);
  });
});

describe("approveMarkdown", () => {
  it("AC-4: 売場担当者の承認を拒否する", () => {
    expect(() => approveMarkdown("staff")).toThrow(MarkdownApprovalError);
  });

  it("売場リーダーの承認を受け付ける", () => {
    expect(approveMarkdown("leader")).toEqual({ approved: true, approvedBy: "leader" });
  });
});
