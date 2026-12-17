# サンプルマート 店舗業務アプリ

React + TypeScriptで作成した店舗向け在庫・発注アプリです。在庫一覧、発注管理、生鮮品の値引き提案と承認を利用できます。

## 必要な環境

- Node.js 20以上
- npm

## 起動

```powershell
npm ci
npm run dev
```

ターミナルに表示されたローカルURLをブラウザーで開きます。

## 品質チェック

```powershell
npm run lint
npm test
npm run build
```

## 値引き提案のルール

仕様は [`docs/specs/markdown-proposal.md`](docs/specs/markdown-proposal.md) を参照してください。受け入れ条件の計算と承認権限は `tests/markdown.test.ts` および `tests/proposal-integration.test.ts` で、開始画面は `tests/app.test.ts` で確認できます。
