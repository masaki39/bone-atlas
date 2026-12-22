# Changelog

## Unreleased

### Added

- Measures `L4-S1`, `LDI`, `L1PA`, `T4PA`, `GT` (global tilt), `SSA` and `T1S-CL`, with matching functions; `MeasureDef.source` names the publication behind a definition or cut-off.
- `gapScore(get, age)`, `idealAlignment(pi)`, `ldiGrade`, `gapCategory`, `cervicalModifiers(get)`, `ageAdjustedTargets(age)` (PI−LL, SVA, TPA).
- `compensatoryRetroversion(get, targetSva)`: the pelvic retroversion that brings SVA back. Its default limit `MAX_RETROVERSION` (25°) is an estimate.
- `coronalCurves(get)`: every coronal curve with its end vertebrae and apex.
- `posedLookup(atlas, pose, cuts)` applies PSO and Chance wedges.
- `meyerdingGrade(percent, "en")` returns English.

### Fixed

- `t1PelvicAngle` was unsigned; it is now negative when T1 lies behind the line from the hips to S1.
- The reference shown for TPA is the published target, < 14°. 20° is the value tied to severe disability.
- `schwabCurveType` sorts curves by the level of their apex (T9 and above / T10 and below) instead of measuring overlapping ranges.
- `meyerdingGrade`: grade V starts above 100%, and a backward shift under 5% is no longer called retrolisthesis. The 5% margin is an estimate.
- `requires` of the coronal Cobb measures lists every landmark they read.
- `formatMeasure` prints "–" for an undefined value.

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
