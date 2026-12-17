# サンプルマート 店舗業務アプリ

React + TypeScriptで作成した店舗向け在庫・発注アプリです。在庫一覧、発注管理を利用できます。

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

## 値引き提案の仕様策定

値引き提案・承認機能と、その受け入れ条件のテストはまだ追加していません。
[`docs/requirements/markdown-memo.md`](docs/requirements/markdown-memo.md) をもとに、まず `docs/specs/markdown-proposal.md` を作成して内容を確定します。
仕様書・計画・Issueの作成段階では、アプリのコードやテストを作成・変更せず、テストも実行しません。
実装の依頼後に、既存の共通価格関数 [`src/lib/price.ts`](src/lib/price.ts) を再利用し、確定した受け入れ条件のテストと実装を追加します。

`tests/App.test.ts` は既存画面の開始状態を確認するテストで、値引き計算・承認のAC-1〜AC-4を実装するものではありません。
