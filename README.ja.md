# bone-atlas（日本語）

[English](README.md)

骨の3Dモデルと解剖学的ランドマークを、角度計測と three.js ビューアつきで扱うライブラリ。
骨盤と脊椎を動かしながら解剖や角度を説明するスライド・教材を作るためのもの。

- 骨: 寛骨・仙骨・大腿骨・C1–L5
- ランドマーク: 470 点（骨盤・大腿骨頭・終板・脊柱管・椎弓根・スクリュー軌道など。自動推定 + 手動修正）
- 計測: PI / PT / SS / LL / PI−LL / TK / CL / SVA / TPA / 冠状面 Cobb / すべり率 / 椎間板高 / L4–S1 前弯と LDI / L1PA / T4PA / global tilt / SSA / T1S−CL、SRS-Schwab・GAP スコア・年齢調整目標
- 疾患・術式: 77 シナリオ（すべり症・ヘルニア・狭窄・OPLL・骨折・側弯・ASD、開窓・MED・FESS・PLIF・TLIF・LLIF・OLIF・ALIF・PSO・VCR・BKP・ACDF・TDR・ACCF・椎弓形成など）

npm パッケージとしての説明は [packages/core/README.md](packages/core/README.md)。

## 使い方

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

## デモ

```sh
pnpm install
pnpm dev   # http://localhost:3939
```

- `/viewer` 骨・ランドマーク・計測値
- `/pelvic-tilt` 骨盤傾斜で PI が一定のまま PT と SS が入れ替わるスライド（`?tilt=20` で初期角度）
- `/spine` 矢状面アライメントの実験: 腰椎・胸椎・頸椎の弯曲と骨盤のスライダー、椎間板または PSO の矯正、骨盤後傾による代償。SRS-Schwab と GAP の区分がその場で変わり、姿勢は URL に残る (`?ll=-25&tk=-15&comp=1`)
- `/editor` ランドマークをクリックで修正し `assets/landmarks.manual.json` に保存
- `/cases` 疾患・術式のシナリオ（前 → 後のアニメーションと途中で止められるスライダー、要点、計測）。検索、発表モード（`F`）、キーボード操作（`?` で一覧）、リンク・埋め込みコードのコピー、PNG の保存

### `/cases` の URL

`/cases?id=pso&phase=after&view=posterior&embed=1&loop=1&lang=ja`

| パラメータ | 値 |
|---|---|
| `id` | シナリオの ID |
| `phase` | `before`（前）、`after`（後）、`1`–`99`（途中の百分率）。省くと開いたときに再生する（OS で視差効果を減らす設定なら再生しない） |
| `view` | `left` / `right` / `anterior` / `posterior` / `superior` / `inferior`。省くとシナリオの既定の視点 |
| `loop` | `1` で繰り返し再生 |
| `embed` | `1` でサイトの見出しと一覧を隠す（iframe 用） |
| `lang` | `en` か `ja` |

選んだ内容はアドレスバーに反映され、症例の切り替えはブラウザの「戻る」でたどれる。手で回した向きは残らない。BodyParts3D のクレジットは埋め込み・発表モード・保存した PNG にも出るので、消さずに使う。

## データ

3D models: BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International

教育用の模式であり、実際の患者の計測・診断・手術計画には使えない。
