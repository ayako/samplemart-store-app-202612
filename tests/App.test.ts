import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import App from "../src/App";

describe("店舗アプリの開始画面", () => {
  it("在庫・発注の導線を維持し、未追加の値引き・承認機能を表示しない", () => {
    const html = renderToStaticMarkup(createElement(App));

    expect(html).toContain("在庫一覧");
    expect(html).toContain("発注管理");
    expect(html).toContain("期限が近い生鮮品");
    expect(html).not.toContain("値引き提案");
    expect(html).not.toContain("承認");
    expect(html).not.toContain("表示ロール");
  });
});
