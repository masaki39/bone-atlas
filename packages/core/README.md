# bone-atlas

3D bone models with anatomical landmarks, spinopelvic measurements and a three.js viewer, for teaching orthopaedic disease, trauma and surgery.

- **Bones**: 115 — C1–L5, pelvis, and both upper and lower limbs (BodyParts3D, glTF, 3.3 MB in total). Skull, ribs, large vessels and some muscles (another 3.1 MB) load only when a scenario draws them
- **Landmarks**: more than 5,000 points — ASIS, femoral head centers, endplate corners, canal, pedicles, joint surfaces, ligament attachments, screw and plate positions, …
- **Measurements**: PI / PT / SS / LL / PI−LL / TK / CL / SVA / TPA / coronal Cobb / slip % / Meyerding / LDI / L1PA / T4PA / global tilt / SSA / T1S−CL. `schwabModifiers`, `gapScore(get, age)`, `cervicalModifiers` and `ageAdjustedTargets(age)` grade them; cut-offs come from standing radiographs, so on this skeleton they only illustrate the systems
- **Poses and scenes**: move every joint, collapse vertebrae, break and cut bones, add discs, cord, nerves, ligaments and tendons, screws, plates, nails, cages and joint replacements
- **English and Japanese**: every scenario, measurement label and viewer label (`locale: "ja"`)
- **1003 scenarios**: diseases, injuries, operations and classifications of the spine, pelvis and limbs, from disc herniation, PLIF and PSO to hip fractures, ACL reconstruction and carpal tunnel release ([full list](https://github.com/masaki39/bone-atlas/blob/main/docs/scenarios.md))

> **For education only.** The shapes are one standard skeleton deformed by simple rules. Do not use for diagnosis, measurement of real patients or surgical planning.

To put a scenario on a page without installing anything, use the `<bone-atlas>` element: see the [repository README](https://github.com/masaki39/bone-atlas#put-it-on-a-page).

## Install

```sh
npm install bone-atlas three
```

## Use

```ts
import { loadAtlas, pelvicIncidence, SCENARIO_BY_ID, spondylolisthesis } from "bone-atlas";
import { AtlasViewer, addPelvicParameterOverlays } from "bone-atlas/three";

const atlas = await loadAtlas(); // models from the CDN (jsDelivr), same version as the package
const viewer = new AtlasViewer(document.getElementById("view")!);
await viewer.load(atlas, { groups: ["pelvis", "femur", "lumbar"] });

viewer.setView("right");
addPelvicParameterOverlays(viewer); // PI / PT / SS drawn, and updated with the pose
viewer.setPelvicTilt(-15);          // retroversion about the hip axis
pelvicIncidence(viewer.lookup);     // PI in the current pose

// a disease, then an operation, as declarative scenes
viewer.applyScene({ pose: spondylolisthesis("L4", 20), soft: { degenerated: ["L4"] } });
const plif = SCENARIO_BY_ID["plif"];
await viewer.animateScene(plif.before, plif.after, 2000);
viewer.seekScene(plif.before, plif.after, 0.4);
```

Operations with `steps` play stage by stage:

```ts
import { scenarioStages } from "bone-atlas";

const acdf = SCENARIO_BY_ID["acdf"];
const stages = scenarioStages(acdf); // before, disc removed, distracted, cage, after
for (let i = 1; i < stages.length; i++) await viewer.animateScene(stages[i - 1], stages[i], 1500); // acdf.text.en.steps[i - 1]
```

`seekScene(from, to, t)` stops at any point between two scenes, for a slider or your own timeline. `t` is the fraction of the time (0–1; the easing is built in, so move it linearly); 0 and 1 are the same as `applyScene(from)` and `applyScene(to)`. Pass the same `from` and `to` objects on every call: almost nothing is rebuilt between steps while they stay the same.

Text is in English by default. For Japanese, pass `{ locale: "ja" }` to `AtlasViewer` and read scenario text with `scenarioText(scenario, "ja")`; measurement labels come from `measureLabel(m, "ja")`.

Serve the models yourself by copying `node_modules/bone-atlas/assets` and calling `loadAtlas("/your/path")`.

### Without a bundler

```html
<div id="view" style="height: 600px"></div>
<script src="https://cdn.jsdelivr.net/npm/bone-atlas/dist/bone-atlas.standalone.js"></script>
<script>
  (async () => {
    const atlas = await BoneAtlas.loadAtlas();
    const viewer = new BoneAtlas.AtlasViewer(document.getElementById("view"));
    await viewer.load(atlas);
    viewer.applyScene(BoneAtlas.SCENARIO_BY_ID["ais-lenke1"].after);
  })();
</script>
```

### Colors

`caseLegend(scenario)` lists what each color in a scenario stands for, in English and Japanese: `[{ colors: ["#8fc1e0"], name: { en: "Disc", ja: "椎間板" } }, …]`. Metal implants and plain bone are not listed.

### Rendering

The viewer draws a frame only when something changed. Its own methods and the mouse take care of this. After changing three.js objects yourself (`viewer.scene`, `viewer.camera`, `viewer.controls`, materials), call `viewer.requestRender()`; to draw every frame, pass `{ continuous: true }` or subscribe with `viewer.onFrame(cb)`.

```ts
viewer.scene.add(myObject);
viewer.requestRender();

viewer.frameScenes([plif.before, plif.after], plif.focus); // camera that fits both states
viewer.setSection({ landmark: "L5_sup_post", toward: "L5_sup_ant", offset: 3, fill: true }); // axial cut along the L5 endplate
```

`viewer.capture()` returns a canvas with the current picture, labels included (`snapshot()` leaves the labels out). Pass a canvas of your own to draw into it again and again, for example to record a video with `captureStream()` and `MediaRecorder`. With `{ size: [w, h], square: true }` a framed subject fills a panel of another shape, and `viewer.loading` tells whether models of extra structures are still on their way. `viewer.setPixelRatio(3)` makes the picture sharper, `setPixelRatio(null)` follows the screen again. `viewer.setAnnotations(false)` hides the labels and the measurement lines, on screen and in the picture.

`viewer.exportGlb(name)` returns what is on screen as a GLB file (`Uint8Array`), to turn around in PowerPoint (*Insert > 3D Models*) or open in other 3D software. Bones that run off the screen are cut at its edge and closed, and sections stay cut. Labels and measurement lines are left out. The credit is written into the file; show it next to the model too.

### Without a screen

```ts
import { loadAtlas, maxCoronalCobb, scoliosis } from "bone-atlas";
import { posedLookup } from "bone-atlas/three";

const get = posedLookup(atlas, scoliosis([{ upper: "T5", lower: "T12", cobb: 45, convex: "R" }]));
maxCoronalCobb(get); // { upper: "T6", lower: "T11", angle: 41.9 }
```

## Coordinates

Right-handed, millimeters. +X = patient's left, +Y = superior, +Z = anterior. Origin = midpoint of the two femoral head centers. Landmarks are stored in each bone's own frame (= the rest pose), and `viewer.lookup` returns them in the current pose.

## Credit

The models must be credited when shown:

> BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International

Case text, pictures and videos also need this credit:

> bone-atlas (https://bone-atlas.masaki39.net), CC BY 4.0

Code: MIT. Models, landmark data, case text, pictures and videos: CC BY 4.0. See `LICENSE`.

---

## 日本語

骨の 3D モデル (脊椎・骨盤・左右の上肢と下肢の 115 個)・解剖学的ランドマーク・計測・three.js ビューアをまとめた、整形外科の教材・スライド用のライブラリ。

- 姿勢: 椎間ごとの屈曲・側屈・回旋・すべり・椎間板高。`changeLordosis` / `spondylolisthesis` / `scoliosis` などで作る
- 脊椎の病態: 椎体骨折 (楔状・魚椎・扁平・破裂)、ヘルニア、OPLL (連続・分節・混合・限局)、黄色靱帯骨化・肥厚、DISH、強直
- 脊椎の術式: 開窓・椎弓切除・椎間関節切除・Ponte・PSO・VCR・椎体亜全摘・椎弓形成 (平林法・黒川法)、スクリュー (椎弓根・外側塊・S1・S2AI・腸骨)、ロッド、ケージ (PLIF・TLIF・LLIF・OLIF・ALIF・ACDF)、人工椎間板、プレート、椎体置換ケージ、セメント、内視鏡の筒
- 四肢・骨盤: 骨折と脱臼、骨切り、靱帯と腱、神経の圧迫、軟骨と関節症、腫瘍と感染、プレート・髄内釘・スクリュー・鋼線・人工関節
- 色: `caseLegend(scenario)` で、図の色が何を表すかを英日で引ける
- シナリオ: `SCENARIOS` に 1003 件 (前 → 後のアニメーション、要点、計測項目つき)。`category` (種類)・`topic` (小分類)・`region` (部位) で分類し、`groupScenarios()` で分類ごと、`groupByRegion()` で部位ごとにまとめる。`searchScenarios("TKA")` で検索 (略語・俗称も可。`named` が名前に合うもの、`close` は合うものがないときの近い症例、`mentioned` は説明の中に出るもの)、`relatedScenarios(id)` で疾患とその手術を、`classificationLinks(id)` で疾患とその分類をたどれる
- 描画: 変化があったときだけ描く。three.js のオブジェクトを直接変えたら `viewer.requestRender()` を呼ぶ (毎フレーム描くには `{ continuous: true }`)
- 画像・動画: `viewer.capture()` で、ラベルも入った今の画面を 2D のキャンバスに写す (同じキャンバスを渡して毎フレーム描けば `MediaRecorder` で録画できる)。モデルのクレジットを添える。`viewer.setAnnotations(false)` で、文字と作図の線を消して絵だけにできる
- 3D モデルの書き出し: `viewer.exportGlb(name)` で、画面に見えている立体を glb にする (PowerPoint の「3D モデル」など)。画面の外へ続く骨は縁で切ってふたをし、断面も切る。文字と作図の線は入らない
- 途中で止める: `viewer.seekScene(before, after, 0.4)` (0–1)。スライダーから続けて呼ぶときは同じ `before` / `after` のオブジェクトを渡す (作り直しが起きない)

**教育用。** 1 体の標準骨格を規則で変形した模式であり、実際の患者の計測・診断・手術計画には使えない。
