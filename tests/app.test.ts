import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import App from "../src/App";

describe("app initial screen", () => {
  it("ダッシュボードを開始画面として表示する", () => {
    const markup = renderToStaticMarkup(createElement(App));

    expect(markup).toContain("<h1>おはようございます、青山さん</h1>");
    expect(markup).not.toContain("値引き提案一覧");
  });
});
