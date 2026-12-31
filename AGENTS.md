# 家計ノート

2人で使う家計・カレンダー共有Webアプリ。**このリポジトリは公開する前提。**
説明、Issue、PR、コミットメッセージは日本語で書く。

## 鉄則

<!-- 自分で3つ書く。形式:「〜する / 〜しない。理由: 〜」。書いたらこのコメントを消す -->

1. TODO
2. TODO
3. TODO

## コマンド

| 用途 | コマンド |
|---|---|
| 起動(ローカルDBの準備も行う) | `npm run dev` |
| 全検証(型検査・テスト・ビルド) | `npm run check` |
| `wrangler.jsonc` を変えた後の型生成 | `npm run types` |

`git push` のたびに全検証が自動で動き、失敗するとpushが止まる(`.githooks/pre-push`)。`npm install` で有効になる。

## 必要なときに読む

- 機能を追加・変更する前: `docs/spec/PRODUCT.md`
- 作業でつまずき、ルールを見直すとき: `docs/automation-log.md`

## コードの場所

- `src/` 画面(React) / `worker/` API(Hono) / `migrations/` DB定義 / `test/` APIテスト・フックのテスト
