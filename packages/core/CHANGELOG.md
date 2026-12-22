# Changelog

## Unreleased

- Cervical OPLL is drawn as one smooth ridge, thickest in the midline, instead of blocks; it pushes the cord backwards. Mixed type: continuous above, segmental below.
- Every resection and osteotomy is cut by planes with filled cut faces (it used to pick whole triangles, which left jagged edges); laminotomy and facetectomy windows have rounded corners, and laminotomy keeps the spinous process.
- `ScenarioText.assumptions`: values that were estimated or chosen for illustration.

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
