# Changelog

## Unreleased

- `AtlasViewer.seekScene(from, to, t)`: show any point between two scenes (for a slider), with the same interpolation as `animateScene` and no rebuild between steps.
- Changing the label language or bone visibility part-way between two scenes keeps the position instead of jumping back to the first scene.

## 0.1.0

First release.

- 29 bones from BodyParts3D (both hip bones, sacrum, both femurs, C1–L5) as glTF, in a common coordinate system (mm, +X left, +Y up, +Z anterior, origin between the femoral heads).
- 470 anatomical landmarks: pelvic points, femoral heads, endplate corners and coronal edges, canal, pedicles, pedicle / lateral mass / S1 / S2AI / iliac screw trajectories, joint pivots.
- Measurements: PI, PT, SS, LL, PI−LL, TK, TLK, CL, SVA, cSVA, TPA, T1 slope, coronal Cobb (automatic end vertebrae), C7–CSVL, APP tilt, pelvic obliquity, segmental lordosis, slip %, Meyerding grade, disc height, local kyphosis, vertebral height ratio, canal diameter, SRS-Schwab modifiers, Roussouly type.
- Poses: per-joint flexion, lateral bend, axial rotation, slip, lateral shift and disc height; builders for lordosis / kyphosis change, spondylolisthesis and scoliosis curves; `posedLookup` to measure without a screen.
- Scenes: fractures (wedge, biconcave, crush, burst), osteotomies and decompressions (laminectomy, laminotomy, facetectomy, Ponte, PSO, VCR, corpectomy, pars defect, Chance, open-door and French-door laminoplasty), soft tissue (discs, dural sac and cord, herniation, OPLL, OYL / flavum hypertrophy, DISH, ankylosis), implants (pedicle, lateral mass, S1, S2AI and iliac screws, rods, PLIF / TLIF / LLIF / OLIF / ALIF / ACDF cages, TDR, plates, corpectomy cages, cement, tubular retractors) and approach arrows.
- 51 teaching scenarios (normal biomechanics, diseases, operations) with before / after animation.
- `AtlasViewer` for three.js, and a standalone build with three.js included.
- English by default, Japanese throughout (`Locale`, `scenarioText`, `measureLabel`, `AtlasViewer` `locale` option).
