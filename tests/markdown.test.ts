import { describe, expect, it } from "vitest";
import { approveMarkdown, MarkdownApprovalError } from "../src/features/markdown/approval";
import { calculateMarkdown } from "../src/features/markdown/calculateMarkdown";

describe("calculateMarkdown", () => {
  it("AC-1: 当日期限は50%引きで税込199円を提案する", () => {
    expect(calculateMarkdown({ priceInYen: 398, daysUntilExpiration: 0, stockQuantity: 5 })).toEqual({
      discountPercent: 50,
      discountedPriceInYen: 199,
    });
  });

  it("AC-2: 前日かつ在庫10点以上は25%引きし、1円未満を切り捨てる", () => {
    expect(calculateMarkdown({ priceInYen: 298, daysUntilExpiration: 1, stockQuantity: 12 })).toEqual({
      discountPercent: 25,
      discountedPriceInYen: 223,
    });
  });

  it("AC-3: 値引き率は60%を上限とする", () => {
    expect(calculateMarkdown({ priceInYen: 1000, daysUntilExpiration: 0, stockQuantity: 15 })).toEqual({
      discountPercent: 60,
      discountedPriceInYen: 400,
    });
  });

  it("期限まで2日以上ある商品には提案しない", () => {
    expect(calculateMarkdown({ priceInYen: 100, daysUntilExpiration: 2, stockQuantity: 20 })).toBeNull();
  });

  it("不正な価格・期限までの日数・在庫数は拒否する", () => {
    expect(() => calculateMarkdown({ priceInYen: -1, daysUntilExpiration: 0, stockQuantity: 1 })).toThrow(RangeError);
    expect(() => calculateMarkdown({ priceInYen: 100.5, daysUntilExpiration: 0, stockQuantity: 1 })).toThrow(RangeError);
    expect(() => calculateMarkdown({ priceInYen: 100, daysUntilExpiration: -1, stockQuantity: 1 })).toThrow(RangeError);
    expect(() => calculateMarkdown({ priceInYen: 100, daysUntilExpiration: 0.5, stockQuantity: 1 })).toThrow(RangeError);
    expect(() => calculateMarkdown({ priceInYen: 100, daysUntilExpiration: 0, stockQuantity: -1 })).toThrow(RangeError);
    expect(() => calculateMarkdown({ priceInYen: 100, daysUntilExpiration: 0, stockQuantity: 1.5 })).toThrow(RangeError);
  });

  it("提案対象外の日数でも入力値を検証する", () => {
    expect(() => calculateMarkdown({ priceInYen: -1, daysUntilExpiration: 2, stockQuantity: 1 })).toThrow(RangeError);
    expect(() => calculateMarkdown({ priceInYen: 100, daysUntilExpiration: 2, stockQuantity: -1 })).toThrow(RangeError);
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
