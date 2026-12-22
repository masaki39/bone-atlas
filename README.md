# bone-atlas

[日本語](README.ja.md)

3D bone models with anatomical landmarks, spinopelvic measurements and a three.js viewer — for teaching spine disease and surgery, and for building slides that move.

- **Bones**: both hip bones, sacrum, both femurs, C1–L5 (BodyParts3D)
- **Landmarks**: 470 points — pelvis, femoral heads, endplates, canal, pedicles, screw trajectories (automatic, with manual corrections)
- **Measurements**: PI / PT / SS / LL / PI−LL / TK / CL / SVA / TPA / coronal Cobb / slip % / disc height / L4–S1 and LDI / L1PA / T4PA / global tilt / SSA / T1S−CL; SRS-Schwab modifiers, GAP score, age-adjusted targets
- **Diseases and operations**: 77 scenarios — spondylolisthesis, herniation, stenosis, OPLL, fractures, infection, metastasis, scoliosis, adult deformity; laminotomy, MED, FESS, PLIF, TLIF, LLIF, OLIF, ALIF, PSO, VCR, BKP, ACDF, TDR, ACCF, laminoplasty …
- **Languages**: English by default, Japanese fully supported (`locale: "ja"`)

The npm package is described in [packages/core/README.md](packages/core/README.md).

## Use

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

## Demo

```sh
pnpm install
pnpm dev   # http://localhost:3939  (EN / 日本語 switch in the top bar, or ?lang=ja)
```

- `/cases` diseases and operations, animated before → after with a scrubber, key points and measurements; search, presentation mode (`F`), keyboard shortcuts (`?`), links, embed code and PNG export
- `/viewer` bones, landmarks and measurements
- `/pelvic-tilt` PI stays constant while PT and SS trade places (`?tilt=20`)
- `/spine` sagittal alignment lab: sliders for the lumbar, thoracic and cervical curves and the pelvis, a disc or PSO correction, optional pelvic compensation, live SRS-Schwab / GAP grading, and a URL that keeps the posture (`?ll=-25&tk=-15&comp=1`)
- `/editor` click to correct landmarks, saved to `assets/landmarks.manual.json`
- `/cases` also has a review comment box: the deployed site (https://bone-atlas.vercel.app) saves comments as GitHub issues labelled `review-comment` and asks for a passphrase; the dev server saves them to `review-comments.json` (git-ignored)

### `/cases` URL

`/cases?id=pso&phase=after&view=posterior&embed=1&loop=1&lang=ja`

| Parameter | Value |
|---|---|
| `id` | scenario ID |
| `phase` | `before`, `after`, or `1`–`99` (percent of the way). Without it the case plays on opening (not when the system asks for reduced motion) |
| `view` | `left`, `right`, `anterior`, `posterior`, `superior`, `inferior`. Without it, the scenario's own view |
| `loop` | `1` repeats the animation |
| `embed` | `1` hides the site header and the case list, for an iframe |
| `lang` | `en` or `ja` |

The address bar follows what you choose, and each case is a step in the browser history. A view turned by hand is not stored. The BodyParts3D credit stays visible in embeds, presentation mode and saved PNGs; keep it.

`pnpm site:build` writes a self-contained page (no network) to `apps/standalone/dist`.

## Data

3D models: BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International

Code: MIT. Models and landmark data: CC BY 4.0. See [LICENSE](LICENSE).

For education only — a schematic made by deforming a single skeleton. Not for measuring real patients, diagnosis or surgical planning.
