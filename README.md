# Bone Atlas

[日本語](README.ja.md)

3D models and animations of orthopaedic disease, trauma and surgery, with anatomical landmarks, measurements and a three.js viewer — for teaching, and for building slides that move.

**[See every case at bone-atlas.masaki39.net](https://bone-atlas.masaki39.net)**

[![Pedicle subtraction osteotomy, before and after](apps/demo/public/og/pso.jpg)](https://bone-atlas.masaki39.net/cases/pso)

- **Bones**: 115 — C1–L5, pelvis, and both upper and lower limbs (BodyParts3D)
- **Around the bones**: skull, ribs and sternum, trachea, the large vessels, psoas and other muscles of the trunk and shoulder (BodyParts3D; drawn by the scenarios that need them)
- **Landmarks**: more than 5,000 points — endplates, canal, pedicles, joints, screw and plate positions (automatic, with manual corrections)
- **Measurements**: PI / PT / SS / LL / PI−LL / TK / CL / SVA / TPA / coronal Cobb / slip % / disc height / L4–S1 and LDI / L1PA / T4PA / global tilt / SSA / T1S−CL; SRS-Schwab modifiers, GAP score, age-adjusted targets
- **Scenarios**: 1007, by type and region ([full list](docs/scenarios.md))
  - *Diseases*: degeneration, herniation and slip; ossification and inflammatory disease; deformity; infection, tumor and hematoma
  - *Trauma*: fractures and dislocations
  - *Operations*: decompression; fusion and reconstruction; joint and disc replacement; deformity correction and osteotomy; fracture and defect fixation; screw trajectories
  - *Regions*: cervical, thoracic / thoracolumbar, lumbar, whole spine, pelvis, hip and femur, knee and leg, ankle and foot, shoulder and arm, elbow, forearm and wrist
- **Languages**: English by default, Japanese fully supported (`locale: "ja"`)

The library itself is described in [packages/core/README.md](packages/core/README.md).

## Put it on a page

No install and no build. This is a complete example:

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/masaki39/bone-atlas@main/cdn/bone-atlas.js"></script>
<bone-atlas case="pso"></bone-atlas>
```

| Attribute | Value |
|---|---|
| `case` | scenario ID: see the [list of all 1007 scenarios](docs/scenarios.md) |
| `phase` | `before`, `after`, or `0`–`100` (percent of the way). Without it the case plays from before to after |
| `view` | `left`, `right`, `anterior`, `posterior`, `superior`, `inferior` |
| `lang` | `en` or `ja` (default: the `lang` of the page) |
| `loop` | repeats the animation |
| `plain` | the picture only: no name, labels, measured values or measurement lines (the credit stays) |

The size is set with CSS (`bone-atlas { height: 600px }`, 480 px by default). The credit to BodyParts3D is drawn on it; keep it visible.

A page can hold any number of them, for example one per slide of an HTML deck. Each loads when it comes near the screen and starts to play when it is seen, so a case on a hidden slide starts when the slide opens. Drag to turn; Ctrl (⌘) + wheel or a pinch zooms, so a long page still scrolls over the picture. Printed or saved as a PDF from Chrome, each one becomes a picture of its stages (this needs a connection).

`@main` follows the latest version, with a delay of up to about half a day because of the CDN's cache. For a talk or anything that must not change, replace `main` with a commit hash.

Where only a link or an iframe can go in (Notion, Google Sites, Moodle), use `https://bone-atlas.masaki39.net/embed/pso`. The attributes above work as parameters: `/embed/pso?phase=after&lang=ja`.

For more control, import the same file as a module. It contains three.js and everything exported by the library:

```html
<div id="view" style="height: 600px"></div>
<script type="module">
  import { AtlasViewer, loadAtlas, SCENARIO_BY_ID, pelvicIncidence } from "https://cdn.jsdelivr.net/gh/masaki39/bone-atlas@main/cdn/bone-atlas.js";
  const viewer = new AtlasViewer(document.getElementById("view"));
  await viewer.load(await loadAtlas());
  const { before, after, view, focus } = SCENARIO_BY_ID["plif"];
  viewer.setView(view);
  viewer.frameScenes([before, after], focus);
  await viewer.animateScene(before, after);
  console.log(pelvicIncidence(viewer.lookup));
</script>
```

### Only the bones and landmarks

For your own 3D scene, load the models and coordinates directly (any origin, no key):

- `https://bone-atlas.masaki39.net/atlas/manifest.json`: every bone (`bones[].file`) and landmark (`id`, `bone`, `name_en`, `name_ja`, `position`)
- `https://bone-atlas.masaki39.net/atlas/models/femur_L.glb` and so on: glTF models, already in place in one skeleton. They have a plain bone color and no normals: in three.js, `geometry.computeVertexNormals()` and `material.flatShading = false` make them smooth
- `https://bone-atlas.masaki39.net/atlas/landmarks.manual.json`: points corrected by hand, by `id`; these win over the manifest

Units are millimeters. +X is the patient's left, +Y up, +Z forward, and the origin is midway between the femoral head centers. Many landmarks were placed automatically or estimated for the drawings, so check them before you rely on a number. Keep the BodyParts3D credit visible.

### With Claude Code and other agents

Give the agent the URL of this repository, for example: *"Read https://github.com/masaki39/bone-atlas and make a slide that shows a PSO with `<bone-atlas>`."* The IDs are in [docs/scenarios.md](docs/scenarios.md) and the functions in [packages/core/README.md](packages/core/README.md).

**Claude artifacts and offline pages** cannot load files from this CDN path. Put the files next to the page instead; no install is needed. The page also works when it is opened as a file, without a server:

```sh
git clone --depth 1 https://github.com/masaki39/bone-atlas
node bone-atlas/tools/cdn.mjs --pack my-page pso plif   # writes bone-atlas.js (6 MB) and data.js with the bones these cases need (3 MB)
```

```html
<script src="data.js"></script>
<script src="bone-atlas.js"></script>
<bone-atlas case="pso"></bone-atlas>
```

List every case the page shows. Without case IDs, data.js holds all models (10 MB).

## Use in code

```ts
import { loadAtlas, pelvicIncidence, SCENARIO_BY_ID, scenarioText } from "bone-atlas";
import { AtlasViewer, addPelvicParameterOverlays } from "bone-atlas/three";

const atlas = await loadAtlas("/atlas");
const viewer = new AtlasViewer(document.getElementById("view")!, { locale: "en" });
await viewer.load(atlas, { groups: ["pelvis", "femur", "lumbar"] });

addPelvicParameterOverlays(viewer); // PI / PT / SS
viewer.setView("right");
viewer.setPelvicTilt(15);           // 15° anteversion about the hip axis
pelvicIncidence(viewer.lookup);     // PI in the current pose

const plif = SCENARIO_BY_ID["plif"];
scenarioText(plif, "ja").name;      // "後方腰椎椎体間固定術 (PLIF)"
await viewer.animateScene(plif.before, plif.after);
viewer.seekScene(plif.before, plif.after, 0.4); // or stop anywhere between the two (0–1)
```

## Review site

https://bone-atlas.masaki39.net shows every case at its own URL (`/cases/<id>`) and is where the library gets corrected: look at a case, write what is wrong, and it becomes a GitHub issue. The library is developed by AI and may contain errors. Agents can start from [`/llms.txt`](https://bone-atlas.masaki39.net/llms.txt).

Programs and AI agents can look cases up as JSON (no key, readable from any origin):

- [`/data`](https://bone-atlas.masaki39.net/data) what each field means, and links to the JSON of every case
- [`/data/search?q=PLIF`](https://bone-atlas.masaki39.net/data/search?q=PLIF) cases that match, in English or Japanese, abbreviations included (`&limit=` up to 50)
- [`/data/cases.json`](https://bone-atlas.masaki39.net/data/cases.json) every case: `id`, `region`, `category`, `topic`, names and summaries (about 750 KB)
- [`/data/cases/<id>.json`](https://bone-atlas.masaki39.net/data/cases/pso.json) one case: teaching points, `measures` (angles and distances of the drawn bones at each stage), `legend` (what each color in the pictures stands for), `estimates` (values without a source), `references` (what was checked against the literature, how far, and the papers with `citation` and `doi`; English in `en`), `stages` with a URL for each state, image, embed code and related cases

Pictures and videos have fixed URLs too, ready for PowerPoint or a web page (the credit is already in the file):

- `/media/<id>/<phase>.png` one stage, 1920x1080; `<phase>-clear.png` with a transparent background. `<phase>` is `before`, `after` or the number in `stages` ([example](https://bone-atlas.masaki39.net/media/pso/after.png))
- `/media/<id>/slides.pptx` a PowerPoint file with editable text: summary, one slide per stage, key points, references in the notes. People can download everything with the save button of each row in [the list of cases](https://bone-atlas.masaki39.net/cases)
- `/media/<id>/all.png` every stage side by side in one 1920x1080 picture, with the names ([example](https://bone-atlas.masaki39.net/media/schatzker-classification/all.png))
- `/media/<id>/animation.mp4` from before to after, 1280x720 H.264, stopping at every stage
- Add `.ja` before the extension for Japanese labels. The case's JSON lists all of them
- The part a case is about always fits in the center square, so pictures can be cropped to it and put side by side. Write the credits on the slide when the crop cuts them off

IDs, URLs and field names stay the same; `schemaVersion` goes up if a field ever changes. In JavaScript, `scenarioRecord(SCENARIO_BY_ID.pso)` returns the same data.

```sh
pnpm install
pnpm dev   # http://localhost:3939  (EN / 日本語 switch in the top bar, or ?lang=ja)
```

- `/cases` every scenario with a scrubber, steps, views, measurements and estimated values. A comment becomes a GitHub issue together with the step and view on screen; the list shows how many comments are open for each case. Keyboard shortcuts: `?`
- `/editor` click to correct landmarks, saved to `assets/landmarks.manual.json`; it has a comment box too

Anyone with a GitHub account can comment: the box opens a GitHub form with the case and view filled in. The author checks every change made from it. Saving directly from the site needs the author’s passphrase. The dev server saves comments to `review-comments.json` (git-ignored).

`/cases/pso?phase=after&view=posterior&lang=ja` opens a case in a given state (`phase`: `before`, `after`, or `1`–`99`).

`pnpm site:build` writes a self-contained page (no network) to `apps/standalone/dist`.

## Data

3D models: BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International

Text of the cases, pictures and videos: Bone Atlas (https://bone-atlas.masaki39.net), CC BY 4.0

Code: MIT. Models, case text, pictures and videos: CC BY 4.0, so you can use them in slides, handouts and papers, also commercially, with both credits above. Pictures and videos saved from the site already carry them. See [LICENSE](LICENSE). On a case page you can also save the picture at 16:9, cut out the background, and copy the credit line, or put every type of a classification (or every step of an operation) side by side in one 16:9 picture.

For education only — a schematic made by deforming a single skeleton. Not for measuring real patients, diagnosis or surgical planning.
