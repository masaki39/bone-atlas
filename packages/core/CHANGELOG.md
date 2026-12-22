# Changelog

## Unreleased

- `AtlasViewer` renders on demand: a frame is drawn only when the camera, scene, pose, visibility, markers, overlays or size change, and not while the element is off screen. Code that edits `viewer.scene`, a material or the camera directly must call the new `viewer.requestRender()`, or use the `continuous` option. `onFrame` still runs every frame while subscribed.
- `viewer.frameScenes(specs, bones?, margin?)` frames several scenes at once, so that nothing leaves the stage between before and after.
- `viewer.setSection` also takes a `SectionSpec` (`{ landmark, offset, toward, fill }`): the plane can follow an endplate, and `fill` now covers discs and cages. `Scenario.section` has this type. Approach arrows are not cut by the section.
- Labels stay inside the stage and move apart when they overlap; `addLabel` takes an `awayFrom` point to keep the text off the bone.
- Lighting follows the camera, so superior and section views no longer blow out to white. Resected bone is easier to see on a dark background.
- Fixed: GPU buffers and materials leaked at each `applyScene`; `load` finishing after `dispose`; metal losing its reflections after a WebGL context loss; bones staying double-sided after `setSection(null)`. `dispose` settles a running `animateScene` and frees the WebGL context at once.
- Screws are drawn as one mesh each (fewer draw calls).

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
