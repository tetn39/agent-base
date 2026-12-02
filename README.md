# agent-base

AIと人が、同じページのデザイン候補を切り替えて比較する開発用テンプレート。
比較UIはそのまま、ページと候補を設定で差し替えられます。

## 起動

Node.js 20.19+ または 22.12+。

```sh
npm ci
npm run dev
```

`npm run build` で型検査とビルド、`npm run preview` でビルド結果を確認します。
`dist/` 全体をドメインのルートへ静的配信できます。サーバー・DBは不要です。

## 他サイトへの応用

### 新しいサイトをこのテンプレートから作る

1. このプロジェクトをコピーする。`node_modules/` と `dist/` は含めない。
2. `src/playground.config.ts` の `pages` に比較対象のページを登録する。
3. 各ページで `connectPreview` を呼び、候補に対応するCSSまたはコンポーネントを実装する。
4. 同じ内容・状態で比較し、採用候補の共有URLを残す。

サンプルのダッシュボードは `preview.html`、LPは `landing.html`。
別のHTMLエントリーを追加する場合は `vite.config.ts` の `build.rollupOptions.input` にも登録します。
サンプルが不要になったら、そのページ・エントリー・設定を削除できます。比較UIを作り直す必要はありません。

### 既存のサイトに接続する

比較アプリと本体は別アプリを推奨します。同じワークスペースで管理し、**本体のUI部品・トークンを再利用**してください。
UIを別リポジトリへ複製して比較すると、本体と見た目がずれます。

例：`apps/agent-base` がこのアプリ、`apps/web` が本体、両方を別ポートで起動。

`src/playground.config.ts` の `pages` を本体の比較用ルートに変更します：

```ts
pages: [
  {
    id: 'home',
    label: 'トップページ',
    url: 'http://localhost:3000/design-preview?example=home#hero',
  },
],
```

本体の `apps/web/src/main.ts` から接続する例：

```ts
import { connectPreview } from '../../agent-base/src/bridge';
import { playground } from '../../agent-base/src/playground.config';

const disconnect = connectPreview({
  groups: playground.groups,
  parentOrigin: 'http://localhost:5173',
});
// 比較用ルートをアンマウントするときに disconnect() を呼ぶ。
```

パスは配置に合わせて調整します。ワークスペース外なら `bridge.ts`、`design.ts` と同じ候補定義を本体に持ち込みます。
候補定義を頻繁に変更する場合は共有モジュールとして管理し、両アプリで同じ定義を参照してください。

`parentOrigin` は**比較アプリの正確なorigin**。`localhost` と `127.0.0.1`、ポート番号の違いも別originです。
本番サイトではなく、開発用・プレビュー用ルートでのみ接続する構成を推奨します。

#### Reactなどで候補に応じてコンポーネントを変える

CSSだけでなく、`onChange` で状態を受け取れます。既存ページを再読み込みせずに適用します。

```tsx
useEffect(() => connectPreview({
  groups: playground.groups,
  parentOrigin: 'http://localhost:5173',
  onChange: setDesign,
}), []);

// 例：候補に応じて既存コンポーネントのpropsを切り替える。
return <Button variant={design.button}>申し込む</Button>;
```

上記は連携部分の例です。`connectPreview`・`playground` とReactのhookをimportし、
`design` は `getDefaults(playground.groups)` で初期化します。`setDesign` はそのstate setter。
コンポーネント側のprops型に合わせて候補IDを検証・変換してください。
返される関数がイベントリスナーを解除するため、Reactのeffect cleanupにもそのまま利用できます。

### 接続できるサイトの条件

- 自分で変更でき、接続コードと候補デザインを実装できるサイト。
- `pages[].url` はHTTP(S)。既存のquery・hashを保ちつつ、比較項目の値だけをURLに追加・上書きします。
- 対象サイトがiframe埋め込みを許可していること。CSP `frame-ancestors` / `X-Frame-Options` は対象サイト側で設定します。本ツールは制限を回避しません。
- クロスオリジンのcookie認証・ブラウザーのthird-party cookie制限は対象サイトに依存します。
- 任意の公開サイトを登録しただけで、デザインを自動変更することはできません。

プレビューの点が緑なら接続済み。グレーのままなら、接続コード・origin・iframe許可設定を確認してください。
Google Fontsが利用できない環境ではシステムフォントにフォールバックします。

## 比較項目を変える

設定は `src/playground.config.ts` に集約しています。

- `pages`：ページの `id` / `label` / `url`。
- `groups`：比較項目の `id` / `label` / `default` / `options`。
- `options`：候補の `id` / `label`、必要なら配色見本の `swatch`。
- `presentation`：任意。`button` / `color` / `type` / `layout` の見本表示。省略すると文字だけの候補になります。

例：既存の4項目に「余白」を追加する場合。比較UI自体の変更は不要です。

```ts
{
  id: 'content-density',
  label: '余白',
  default: 'relaxed',
  options: [
    { id: 'relaxed', label: 'ゆったり' },
    { id: 'compact', label: 'コンパクト' },
  ],
}
```

対象サイト側に対応するスタイルを追加します：

```css
:root[data-content-density="relaxed"] { --section-gap: 48px; }
:root[data-content-density="compact"] { --section-gap: 24px; }
.page-section + .page-section { margin-top: var(--section-gap); }
```

接続コードは検証済みの候補を `<html data-項目ID="候補ID">` として反映します。
項目IDは英小文字で始まる英小文字・数字・ハイフン。`page` / `device` は共有URL用の予約語です。
項目・ページ・同一項目内の候補のIDは重複不可、既定値は候補に含めます。
不明な候補や不正な受信値は既定値へ戻し、不明な項目は適用しません。

`button` / `type` / `layout` の見本スタイルを増やす場合は `src/style.css` にその候補IDのクラスを追加します。
見本は比較UI用であり、実際のページのデザインは対象サイト側で実装します。

## 操作

- ヘッダーで比較するページを選択。
- 左側で候補を切り替え、同じコンテンツの見た目を比較。
- PC / モバイル幅（最大390px）を切り替え。
- 「共有」でページ・候補・表示幅を含むURLをコピー。localhostまたはHTTPSが必要です。
- リセットは現在のページを維持し、候補と表示幅だけを初期化。
- 別タブのアイコンから、同じ候補の単独プレビューを開く。

候補の変更はiframeを再読み込みしないため入力・ダイアログなどを維持します。
**ページの切り替えと再読み込みでは、対象ページのメモリー上の状態は失われます。**
共有URLに含まれるのは比較設定のみで、入力内容や作成データは含みません。
サンプルの作成・問い合わせは永続化や送信を行いません。統計・制作事例は例示用です。

## ファイル構成

| ファイル | 役割 |
| --- | --- |
| `src/playground.config.ts` | ページ・項目・候補の設定 |
| `src/design.ts` | 共通型、既定値、候補・設定の検証 |
| `src/bridge.ts` | フレームワーク非依存の接続・初期値・変更通知・解除 |
| `src/main.ts` / `src/style.css` | 再利用する比較UI |
| `src/preview.ts` / `src/preview.css` | ダッシュボードの実装例 |
| `src/landing.ts` / `src/landing.css` | LPの実装例 |
| `vite.config.ts` | 静的HTMLのビルド対象 |
| `AGENTS.md` | AIが他サイトへ応用するときの作業規約 |

AIによる自動採点や、本体サイトの自動検出はありません。
AIが候補を実装し、この比較UIで同条件の画面を確認するための土台です。

## 検証

- `npm run build`：型検査と比較UI・ダッシュボード・LPのビルド。
- Chromium：両ページで全候補の反映、ページ切替、URL復元、モバイル表示、リセット、単独リンク。
- デザイン変更時の検索入力・ダイアログ状態の維持。
- 別origin（127.0.0.1 → localhost）で接続、独自のハイフン付き項目、入力保持、callbackと解除。
- 不正な候補・受信値、未登録項目、誤った送信元window・originの拒否。
