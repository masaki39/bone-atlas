# Bone Atlas（日本語）

[English](README.md)

整形外科の疾患・外傷・手術を、動く 3D モデルで見せるライブラリ。解剖学的ランドマーク、計測、three.js のビューアつき。
教材と、動くスライドを作るためのもの。

**[全症例を bone-atlas.masaki39.net で見る](https://bone-atlas.masaki39.net)**

[![椎弓根骨切り術 (PSO) の前後](apps/demo/public/og/pso.jpg)](https://bone-atlas.masaki39.net/cases/pso)

- 骨: 115 個（C1–L5、骨盤、左右の上肢と下肢）
- ランドマーク: 5,000 点以上（終板・脊柱管・椎弓根・関節・スクリューとプレートの位置など。自動推定 + 手動修正）
- 計測: PI / PT / SS / LL / PI−LL / TK / CL / SVA / TPA / 冠状面 Cobb / すべり率 / 椎間板高 / L4–S1 前弯と LDI / L1PA / T4PA / global tilt / SSA / T1S−CL、SRS-Schwab・GAP スコア・年齢調整目標
- シナリオ: 1007 件。種類と部位で分類（[一覧](docs/scenarios.md)）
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
| `case` | シナリオの ID。[全 1007 シナリオの一覧](docs/scenarios.md) |
| `phase` | `before`（前）、`after`（後）、`0`–`100`（途中の百分率）。省くと前から後へ再生する |
| `view` | `left` / `right` / `anterior` / `posterior` / `superior` / `inferior` |
| `lang` | `en` か `ja`（省くとページの `lang`） |
| `loop` | 付けると繰り返し再生する |
| `plain` | 付けると絵だけになる (名前・ラベル・計測値・作図の線を消す。クレジットは残る) |

大きさは CSS で決める（`bone-atlas { height: 600px }`。既定は 480 px）。BodyParts3D のクレジットは画面に出るので、隠さずに使う。

1 ページに何個でも置ける（HTML のスライドに 1 枚 1 個など）。画面の近くに来たものから読み込み、見えたときに再生を始めるので、隠れたスライドの症例は、開いたときに動き出す。横になぞると回り、Ctrl（⌘）+ ホイールとピンチで拡大する。Chrome で印刷するか PDF にすると、段階の画像に置き換わる（ネットワークが要る）。

`@main` は最新版を指す。CDN のキャッシュのため、反映に半日ほどかかることがある。発表用など、変わっては困るページでは `main` をコミットのハッシュに置き換える。

リンクか iframe しか貼れない所（Notion、Google サイト、Moodle など）では、`https://bone-atlas.masaki39.net/embed/pso` を使う。上の属性は引数で渡せる: `/embed/pso?phase=after&lang=ja`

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

### 骨とランドマークだけを使う

自分の 3D の画面には、モデルと座標を直接読む（キー不要、どのサイトからも読める）。

- `https://bone-atlas.masaki39.net/atlas/manifest.json`: 骨（`bones[].file`）とランドマーク（`id`・`bone`・`name_en`・`name_ja`・`position`）
- `https://bone-atlas.masaki39.net/atlas/models/femur_L.glb` など: glTF のモデル。1 体の骨格の中の位置に置いてある
- `https://bone-atlas.masaki39.net/atlas/landmarks.manual.json`: 手で直した点（`id` ごと）。manifest より優先する

単位は mm。+X が患者の左、+Y が上、+Z が前で、原点は左右の大腿骨頭の中心の中点。自動で置いた点や、図のために決めた点が多いので、数値を使う前に確かめる。BodyParts3D のクレジットを付ける。

### Claude Code などから使う

このリポジトリの URL を渡して頼む。例:「https://github.com/masaki39/bone-atlas を読んで、`<bone-atlas>` で PSO を見せるスライドを作って」。ID は [docs/scenarios.md](docs/scenarios.md)、関数は [packages/core/README.md](packages/core/README.md) にある。

**Claude のアーティファクトとオフラインのページ**では、この CDN のファイルを読めない。代わりにファイルをページの隣に置く（インストールは要らない）。サーバーがなくても、ファイルをそのまま開けば動く:

```sh
git clone --depth 1 https://github.com/masaki39/bone-atlas
node bone-atlas/tools/cdn.mjs --pack my-page pso plif   # bone-atlas.js（6 MB）と、この症例に要る骨だけの data.js（3 MB）を出す
```

```html
<script src="data.js"></script>
<script src="bone-atlas.js"></script>
<bone-atlas case="pso" lang="ja"></bone-atlas>
```

ページに出す症例の ID をすべて並べる。ID を書かなければ、すべてのモデルが入る（10 MB）。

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

https://bone-atlas.masaki39.net では、症例をそれぞれの URL（`/cases/<id>`）で見られる。ライブラリを直すための場所でもあり、おかしい所を書くと GitHub の Issue になる。AI が開発しているため、誤りがあるかもしれない。AI エージェントには [`/llms.txt`](https://bone-atlas.masaki39.net/llms.txt) を渡せばよい。

```sh
pnpm install
pnpm dev   # http://localhost:3939
```

- `/cases` 全シナリオ。スライダー・手順・視点・計測・推定値を確かめられる。コメント欄に書くと、見えている段階と視点を添えて、GitHub の Issue になる。一覧に症例ごとの未対応の件数が出る。キーボード操作は `?`
- `/editor` ランドマークをクリックで修正し `assets/landmarks.manual.json` に保存。ここにもコメント欄がある

GitHub のアカウントがあれば誰でもコメントできる（症例と視点が入った GitHub のフォームが開く）。それをもとにした修正は、作者が確かめてから入れる。サイトから直接保存するには作者の合言葉が要る。開発サーバーではコメントを `review-comments.json`（git 管理外）に保存する。

`/cases/pso?phase=after&view=posterior&lang=ja` で、症例を決まった状態で開く（`phase` は `before`・`after`・`1`–`99`）。

プログラムや AI は、症例を JSON で引ける（キー不要、どのサイトからも読める）。

- [`/data`](https://bone-atlas.masaki39.net/data) 項目の説明と、症例ごとの JSON へのリンク
- [`/data/search?q=PLIF`](https://bone-atlas.masaki39.net/data/search?q=PLIF) 合う症例だけ。日本語・英語・略語で探せる（`&limit=` は 50 まで）
- [`/data/cases.json`](https://bone-atlas.masaki39.net/data/cases.json) 全症例の `id`・部位・分類・名前・要約（約 750 KB）
- [`/data/cases/<id>.json`](https://bone-atlas.masaki39.net/data/cases/pso.json) 1 症例の要点・図の骨を測った段階ごとの角度や距離 (`measures`)・図の色の意味 (`legend`)・推定値 (`estimates`)・出典と照合の程度 (`references`。論文にはそのまま貼れる `citation` と `doi` が付く。英訳は `en`)・段階ごとの URL・画像・埋め込みコード・関連する症例

画像と動画にも決まった URL がある。PowerPoint やページにそのまま使える（クレジットは入っている）。

- `/media/<id>/<段階>.png` 1 つの段階（1920×1080）。`<段階>-clear.png` は背景が透明。`<段階>` は `before`・`after` か、JSON の `stages` の数（[例](https://bone-atlas.masaki39.net/media/pso/after.ja.png)）
- `/media/<id>/slides.pptx` 文字を直せる PowerPoint（説明・段階ごとの図・要点。文献はノート）。画面から取るなら、[症例の一覧](https://bone-atlas.masaki39.net/cases)の行ごとの「保存」
- `/media/<id>/all.png` すべての段階を名前つきで並べた 1 枚（[例](https://bone-atlas.masaki39.net/media/schatzker-classification/all.ja.png)）
- `/media/<id>/animation.mp4` 前から後までの動画（1280×720、H.264）。段階ごとに止まる
- 拡張子の前に `.ja` を付けると、日本語のラベルになる。症例の JSON に全部の URL がある
- 見せたい所は中央の正方形に収まっているので、そこで切り抜いて並べられる。クレジットが切れるときは、スライドに書く

ID・URL・項目の名前は変えない。変えるときは `schemaVersion` を上げる。

## データ

3D models: BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International

Text of the cases, pictures and videos: Bone Atlas (https://bone-atlas.masaki39.net), CC BY 4.0

コードは MIT、骨のモデル・症例の文章・画像・動画は CC BY 4.0。上の 2 つのクレジットを付ければ、スライド・配布資料・論文などに自由に使える（商用も可）。サイトから保存した画像と動画には、はじめからクレジットが入っている。詳しくは [LICENSE](LICENSE)。症例ページでは、16:9 の大きさや背景を透過した画像の保存と、クレジット文のコピーもできる。分類の全部の型や、手術の全部の手順を、16:9 の 1 枚に並べて保存することもできる。

教育用の模式であり、実際の患者の計測・診断・手術計画には使えない。
