import { describe, expect, it } from "vitest";
import { approveMarkdown, MarkdownApprovalError } from "../src/features/markdown/approval";
import { calculateMarkdown } from "../src/features/markdown/calculateMarkdown";
import { calculateDiscountedPrice } from "../src/lib/price";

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

  it("不正な価格・在庫数は拒否する", () => {
    expect(() => calculateMarkdown({ priceInYen: -1, daysUntilExpiration: 0, stockQuantity: 1 })).toThrow(RangeError);
    expect(() => calculateMarkdown({ priceInYen: 100, daysUntilExpiration: 0, stockQuantity: -1 })).toThrow(RangeError);
  });

  it.each([
    [9, 15, 85],
    [10, 25, 75],
    [11, 25, 75],
  ])("前日の在庫%d点に対して%d%%引きとする", (stockQuantity, discountPercent, discountedPriceInYen) => {
    expect(calculateMarkdown({ priceInYen: 100, daysUntilExpiration: 1, stockQuantity })).toEqual({
      discountPercent,
      discountedPriceInYen,
    });
  });

  it("当日かつ在庫10点以上で端数のない60%引きを計算する", () => {
    expect(calculateMarkdown({ priceInYen: 100, daysUntilExpiration: 0, stockQuantity: 10 })).toEqual({
      discountPercent: 60,
      discountedPriceInYen: 40,
    });
  });

  it("大きな金額でも正確に1円未満を切り捨てる", () => {
    expect(calculateMarkdown({ priceInYen: 9_007_199_254_740_989, daysUntilExpiration: 1, stockQuantity: 10 })).toEqual({
      discountPercent: 25,
      discountedPriceInYen: 6_755_399_441_055_741,
    });
  });

  it.each([-1, 0.5, NaN, Infinity, -Infinity, Number.MAX_SAFE_INTEGER + 1])(
    "不正な数値 %s は提案対象外でも各入力で拒否する",
    (invalid) => {
      expect(() => calculateMarkdown({ priceInYen: invalid, daysUntilExpiration: 2, stockQuantity: 1 })).toThrow(RangeError);
      expect(() => calculateMarkdown({ priceInYen: 100, daysUntilExpiration: invalid, stockQuantity: 1 })).toThrow(RangeError);
      expect(() => calculateMarkdown({ priceInYen: 100, daysUntilExpiration: 2, stockQuantity: invalid })).toThrow(RangeError);
    },
  );
});

describe("calculateDiscountedPrice", () => {
  it.each([
    [298, 25, 223],
    [100, 60, 40],
    [100, 0, 100],
    [100, 100, 0],
    [10_000, 0.29, 9_971],
    [10_001, 12.34, 8_766],
    [9_007_199_254_740_989, 25, 6_755_399_441_055_741],
  ])("税込%d円の%d%%引きは%d円", (price, rate, expected) => {
    expect(calculateDiscountedPrice(price, rate)).toBe(expected);
  });

  it.each([-1, 100.01, 0.001, NaN, Infinity, -Infinity, Number.MAX_SAFE_INTEGER + 1])(
    "不正な値引き率 %s は拒否する",
    (rate) => expect(() => calculateDiscountedPrice(100, rate)).toThrow(RangeError),
  );

  it.each([-1, 0.5, NaN, Infinity, -Infinity, Number.MAX_SAFE_INTEGER + 1])(
    "不正な価格 %s は拒否する",
    (price) => expect(() => calculateDiscountedPrice(price, 25)).toThrow(RangeError),
  );
});

describe("approveMarkdown", () => {
  it("AC-4: 売場担当者の承認を拒否する", () => {
    expect(() => approveMarkdown("staff")).toThrow(MarkdownApprovalError);
  });

  it("売場リーダーの承認を受け付ける", () => {
    expect(approveMarkdown("leader")).toEqual({ approved: true, approvedBy: "leader" });
  });
});
