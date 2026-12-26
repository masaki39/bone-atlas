# bone-atlas（日本語）

[English](README.md)

整形外科の疾患・外傷・手術を、動く 3D モデルで見せるライブラリ。解剖学的ランドマーク、計測、three.js のビューアつき。
教材と、動くスライドを作るためのもの。

**[全症例を bone-atlas.masaki39.net で見る](https://bone-atlas.masaki39.net)**

[![椎弓根骨切り術 (PSO) の前後](apps/demo/public/og/pso.jpg)](https://bone-atlas.masaki39.net/cases/pso)

- 骨: 115 個（C1–L5、骨盤、左右の上肢と下肢）
- ランドマーク: 5,000 点以上（終板・脊柱管・椎弓根・関節・スクリューとプレートの位置など。自動推定 + 手動修正）
- 計測: PI / PT / SS / LL / PI−LL / TK / CL / SVA / TPA / 冠状面 Cobb / すべり率 / 椎間板高 / L4–S1 前弯と LDI / L1PA / T4PA / global tilt / SSA / T1S−CL、SRS-Schwab・GAP スコア・年齢調整目標
- シナリオ: 916 件。種類と部位で分類（[一覧](docs/scenarios.md)）
  - 疾患: 変性・ヘルニア・すべり / 靱帯骨化・炎症性疾患 / 変形 / 感染・腫瘍・血腫
  - 外傷: 骨折・脱臼
  - 術式: 除圧 / 固定・再建 / 人工関節・人工椎間板 / 変形矯正・骨切り / 骨折・骨欠損の固定 / スクリューの軌道
  - 部位: 頸椎 / 胸椎・胸腰椎 / 腰椎 / 全脊柱 / 骨盤 / 股関節・大腿骨 / 膝・下腿 / 足関節・足 / 肩・上腕 / 肘 / 前腕・手

ライブラリとしての説明は [packages/core/README.md](packages/core/README.md)。

## ページに置く

インストールもビルドも要らない。これだけで動く:

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/masaki39/bone-atlas@main/cdn/bone-atlas.js"></script>
<bone-atlas case="pso" lang="ja"></bone-atlas>
```

| 属性 | 値 |
|---|---|
| `case` | シナリオの ID。[全 916 シナリオの一覧](docs/scenarios.md) |
| `phase` | `before`（前）、`after`（後）、`0`–`100`（途中の百分率）。省くと前から後へ再生する |
| `view` | `left` / `right` / `anterior` / `posterior` / `superior` / `inferior` |
| `lang` | `en` か `ja`（省くとページの `lang`） |
| `loop` | 付けると繰り返し再生する |

大きさは CSS で決める（`bone-atlas { height: 600px }`。既定は 480 px）。BodyParts3D のクレジットは画面に出るので、隠さずに使う。

`@main` は最新版を指す。CDN のキャッシュのため、反映に半日ほどかかることがある。発表用など、変わっては困るページでは `main` をコミットのハッシュに置き換える。

細かく操作するときは、同じファイルをモジュールとして読む。three.js とライブラリの全機能が入っている:

```html
<div id="view" style="height: 600px"></div>
<script type="module">
  import { AtlasViewer, loadAtlas, SCENARIO_BY_ID, pelvicIncidence } from "https://cdn.jsdelivr.net/gh/masaki39/bone-atlas@main/cdn/bone-atlas.js";
  const viewer = new AtlasViewer(document.getElementById("view"), { locale: "ja" });
  await viewer.load(await loadAtlas());
  const { before, after, view, focus } = SCENARIO_BY_ID["plif"];
  viewer.setView(view);
  viewer.frameScenes([before, after], focus);
  await viewer.animateScene(before, after);
  console.log(pelvicIncidence(viewer.lookup));
</script>
```

### Claude Code などから使う

このリポジトリの URL を渡して頼む。例:「https://github.com/masaki39/bone-atlas を読んで、`<bone-atlas>` で PSO を見せるスライドを作って」。ID は [docs/scenarios.md](docs/scenarios.md)、関数は [packages/core/README.md](packages/core/README.md) にある。

**Claude のアーティファクトとオフラインのページ**では、この CDN のファイルを読めない。代わりにファイルをページの隣に置く（インストールは要らない）:

```sh
git clone https://github.com/masaki39/bone-atlas
node bone-atlas/tools/cdn.mjs --pack my-page   # bone-atlas.js と data.js を出す（約 15 MB、圧縮時 5 MB）
```

```html
<script src="data.js"></script>
<script type="module" src="bone-atlas.js"></script>
<bone-atlas case="pso" lang="ja"></bone-atlas>
```

## コードから使う

```ts
import { loadAtlas, pelvicIncidence, SCENARIO_BY_ID } from "bone-atlas";
import { AtlasViewer, addPelvicParameterOverlays } from "bone-atlas/three";

const atlas = await loadAtlas("/atlas");
const viewer = new AtlasViewer(document.getElementById("view")!);
await viewer.load(atlas, { groups: ["pelvis", "femur", "lumbar"] });

viewer.showLandmarks(["ASIS_R", "ASIS_L", "S1_sup_ant"]);
addPelvicParameterOverlays(viewer);   // PI / PT / SS の作図
viewer.setView("right");
viewer.setPelvicTilt(15);             // 股関節軸まわりに 15° 前傾

pelvicIncidence(viewer.lookup);       // 現在の姿勢での PI

// 疾患・術式: 前 → 後を動かす。seekScene は間の好きな位置 (0–1) で止める
const { before, after } = SCENARIO_BY_ID["plif"];
await viewer.animateScene(before, after);
viewer.seekScene(before, after, 0.4);
```

## 確認用サイト

https://bone-atlas.masaki39.net では、症例をそれぞれの URL（`/cases/<id>`）で見られる。ライブラリを直すための場所でもあり、おかしい所を書くと GitHub の Issue になる。AI が開発しているため、誤りがあるかもしれない。AI エージェントには [`/llms.txt`](https://bone-atlas.vercel.app/llms.txt) を渡せばよい。

```sh
pnpm install
pnpm dev   # http://localhost:3939
```

- `/cases` 全シナリオ。スライダー・手順・視点・計測・推定値を確かめられる。コメント欄に書くと、見えている段階と視点を添えて、GitHub の Issue になる。一覧に症例ごとの未対応の件数が出る。キーボード操作は `?`
- `/editor` ランドマークをクリックで修正し `assets/landmarks.manual.json` に保存。ここにもコメント欄がある

GitHub のアカウントがあれば誰でもコメントできる（症例と視点が入った GitHub のフォームが開く）。それをもとにした修正は、作者が確かめてから入れる。サイトから直接保存するには作者の合言葉が要る。開発サーバーではコメントを `review-comments.json`（git 管理外）に保存する。

`/cases/pso?phase=after&view=posterior&lang=ja` で、症例を決まった状態で開く（`phase` は `before`・`after`・`1`–`99`）。

プログラムや AI は、症例を JSON で引ける（キー不要、どのサイトからも読める）。

- [`/data/cases.json`](https://bone-atlas.masaki39.net/data/cases.json) 全症例の `id`・部位・分類・名前・要約
- [`/data/cases/<id>.json`](https://bone-atlas.masaki39.net/data/cases/pso.json) 1 症例の要点・推定値 (`estimates`)・出典と照合の程度 (`references`)・段階ごとの URL・画像・埋め込みコード・関連する症例

ID・URL・項目の名前は変えない。変えるときは `schemaVersion` を上げる。

## データ

3D models: BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International

Text of the cases, pictures and videos: bone-atlas (https://bone-atlas.masaki39.net), CC BY 4.0

コードは MIT、骨のモデル・症例の文章・画像・動画は CC BY 4.0。上の 2 つのクレジットを付ければ、スライド・配布資料・論文などに自由に使える（商用も可）。サイトから保存した画像と動画には、はじめからクレジットが入っている。詳しくは [LICENSE](LICENSE)。症例ページでは、16:9 の大きさや背景を透過した画像の保存と、クレジット文のコピーもできる。分類の全部の型や、手術の全部の手順を、16:9 の 1 枚に並べて保存することもできる。

教育用の模式であり、実際の患者の計測・診断・手術計画には使えない。
