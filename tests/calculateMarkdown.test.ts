import { describe, expect, it } from "vitest";
import { calculateMarkdown } from "../src/features/markdown/calculateMarkdown";

describe("calculateMarkdown", () => {
  it("期限当日・在庫5点では50%引き398円を199円とする", () => {
    expect(
      calculateMarkdown({
        priceInYen: 398,
        daysUntilExpiration: 0,
        stockQuantity: 5,
      }),
    ).toEqual({
      discountPercent: 50,
      discountedPriceInYen: 199,
    });
  });

  it("期限前日・在庫12点では25%引き298円を223円とする", () => {
    expect(
      calculateMarkdown({
        priceInYen: 298,
        daysUntilExpiration: 1,
        stockQuantity: 12,
      }),
    ).toEqual({
      discountPercent: 25,
      discountedPriceInYen: 223,
    });
  });

  it("在庫10点以上かつ期限当日は値引き率を60%に制限する", () => {
    expect(
      calculateMarkdown({
        priceInYen: 1000,
        daysUntilExpiration: 0,
        stockQuantity: 15,
      }),
    ).toEqual({
      discountPercent: 60,
      discountedPriceInYen: 400,
    });
  });

  it("期限まで2日以上は提案しない", () => {
    expect(
      calculateMarkdown({
        priceInYen: 398,
        daysUntilExpiration: 2,
        stockQuantity: 15,
      }),
    ).toBeNull();
  });

  it("値引き後価格は1円未満を切り捨てる", () => {
    expect(
      calculateMarkdown({
        priceInYen: 299,
        daysUntilExpiration: 1,
        stockQuantity: 12,
      }),
    ).toEqual({
      discountPercent: 25,
      discountedPriceInYen: 224,
    });
  });
});
