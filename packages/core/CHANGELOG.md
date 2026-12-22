# Changelog

## Unreleased

- `cdn/bone-atlas.js` in the repository: a minified ES module with three.js, and a `<bone-atlas case="pso">` element. It loads the models from the same revision of the repository, so it works from jsDelivr's `/gh/` path without an npm release. `tools/cdn.mjs --pack` writes a version that needs no network.
- Every scenario lists the values that were chosen for the drawing (`drawnEstimate`), taken from its scenes.
- `soft.structures`: psoas major, the abdominal aorta with the iliac arteries, and the inferior vena cava with the iliac veins (BodyParts3D), loaded only when a scene uses them and moved with the vertebrae. Used in LLIF, OLIF and ALIF (now seen from the front). `manifest.structures` lists them.
- Screw landmarks are searched so that the shaft stays inside the bone (`meta.clearance` holds the smallest distance from the axis to the surface). Screws are drawn thinner where the pedicle is narrow. The S2AI entry lies between the S1 and S2 foramina, the iliac screw entry on the medial face of the ilium near its most posterior level, with the head sunk to the sacrum.
- `fusion(..., { pelvis })` takes `"iliac"` or `"S2AI"`; the long fusions use iliac screws.
- `tubular` cut: MED removes only the bone in line with the tube. `laminectomy` with `part: "inferior"` leaves the cranial lamina (PLIF). `facetectomy` with `part: "superior"` removes only the tip of the superior articular process, and spares the transverse process and the screw entry (TLIF).
- `animateScene` / `seekScene`: ossification, herniations, tumours, abscesses, thickened ligamentum flavum and DISH now grow gradually instead of appearing at the end; the space for the cord, root compression, disc and bone colours and see-through bones change gradually too.
- Cages, disc replacement plates, cervical plates and interspinous spacers have rounded corners and bevelled edges; cervical cages and disc replacements no longer overhang the vertebral bodies.
- New scenarios `spinal-epidural-hematoma` and `spinal-epidural-abscess`, drawn with the new `soft.epidural` (a posterior epidural collection over several levels that pushes the cord forward).
- New scenario `pars-repair` (Buck screws), with the `parsScrew` implant and the `graft` option of `parsDefect`.
- Burst fractures, infections and biconcave fractures refine the bone surface first, so the drawn fragment protrudes as far as the measured one (it used to show about half).
- Axial sections close the cut face of the dural sac.
- New axial scenarios `lumbar-canal-stenosis-axial` and `burst-fracture-axial`.
- New scenario `cbt-plif`, with the screw technique `cbt` (cortical bone trajectory, L4 and L5).
- Fractures outside the spine: `SceneSpec.fractures` splits a bone into fragments that move on their own (`fracture.ts`, femur only so far). New scenarios `intertrochanteric-fracture` and `intertrochanteric-nailing`, implants `femoralNail` / `femoralLag` / `femoralLock`, measures `NSA-L` / `NSA-R` and `tipApexDistance`. `frameScenes` also takes landmark IDs.
- Scenarios are classified by `category` (now with `trauma`), `topic` and `region`. `groupScenarios()` groups them for a list; `TOPICS` and `TOPIC_NAME` hold the order and the names.
- New scenarios `cervical-pedicle-screw` and `cervical-pedicle-screw-breach`, and the vertebral arteries (`vertebral_artery_L` / `_R` in `soft.structures`). A negative `medialShift` moves a screw laterally.
- New scenarios `cuff-tear-arthropathy` and `reverse-shoulder-arthroplasty`, with `shoulderArthropathy()`, `acromiohumeralDistance()`, the measures `AHD-L` / `AHD-R`, the overlays `acromiohumeralL` and `shoulderCenterL`, the implants `glenoidBaseplate`, `glenosphere` and `reverseStem`, and landmarks on the glenoid and acromion.
- New scenarios `hallux-valgus` and `hallux-valgus-osteotomy`, with `halluxValgus()`, `halluxAngles()`, the measures `HVA-L/R` and `IMA-L/R`, the overlay `halluxL` and the implant `metatarsal1Plate`, which follows the bone after the osteotomy. `SceneSpec.toesUp` puts the toes at the top in the view from above.
- New scenarios `calcaneal-fracture` and `calcaneal-plating`, with `calcanealFracture()`, `boehlerAngle()`, the measures `BA-L` / `BA-R`, the overlay `boehlerL` and the implants `calcanealPlate` and `calcanealFacetScrews`. `SceneSpec.heading` turns the standard views to face a part that points away from the body axis, such as the foot.
- Rods in constructs of four or more levels run in a smooth curve (`contourRod()`); the screw heads move up to 4 mm to meet them.
- New scenario `epidural-hematoma-evacuation`.
- Fixed: the TLIF cage was angled the wrong way round. It now runs from the back of the approach side to the front of the other side.
- New scenarios `patella-fracture`, `patella-tension-band`, `olecranon-fracture` and `olecranon-tension-band` (new region `elbow`), with `patellaFracture()`, `olecranonFracture()` and the implant `tensionBand` (two pins and a figure-of-eight wire).
- New scenarios `distal-femur-fracture` and `distal-femur-plating`, with `distalFemurFracture()` and the implants `distalFemoralPlate` and `condyleScrews`.
- New scenarios `distal-humerus-fracture` and `distal-humerus-plating`, with `distalHumerusFracture()` and the implants `distalHumeralPlate` (medial / posterolateral) and `distalHumeralScrews`.
- New scenarios `fragility-h-fracture` and `double-transsacral-fixation`, with `fragilityHFracture()` and `transsacralScrew` at `level: "S2"`.
- New scenarios `both-column-acetabular-fracture` and `both-column-fixation`, with `bothColumnFracture()` and the implants `brimPlate` and `columnScrews`.
- C1 lateral mass screws aim 25° cranially instead of 32° and are about 19 mm long in bone, closer to published values.
- The key points of 52 early scenarios are full sentences with sourced figures. Scheuermann disease no longer says it is more common in boys.
- Cervical OPLL: it is the continuous and mixed types that tend to grow after surgery, not the segmental type. Each type has its own key points.
- New scenarios `fragility-pelvic-fracture` and `transsacral-screw-fixation`, with `fragilityPelvicFracture()`, the implant `transsacralScrew` and the landmarks `transsacral_screw_L` / `_R`.
- New scenarios `sacral-fracture` and `iliosacral-screw-fixation`, with `pelvicRingInjury()`, the implants `iliosacralScrew` and `symphysealPlate`, and their landmarks.
- New scenarios `scaphoid-fracture` and `scaphoid-screw`, with `scaphoidWaistFracture()` and the implant `scaphoidScrew`.
- New scenarios `clavicle-fracture` and `clavicle-plating`, with `clavicleShaftFracture()`, the implant `claviclePlate` and `FractureSpec.frame` (write a fragment's motion in the axes of another bone).
- New scenarios `tibial-plateau-fracture` and `tibial-plateau-plating`, with `tibialPlateauFracture()`, the fragment material `graft` and the implants `lateralTibialPlate` and `raftScrews`.
- Humerus, scapula and clavicle (group `shoulder`), and new scenarios `proximal-humerus-fracture` and `proximal-humerus-plating`, with `proximalHumerusFracture()`, the measures `HNSA-*`, the overlay `humeralNeckL`, the implants `humeralPlate` and `humeralHeadScrews`, and the region `shoulder`.
- Bones of the forearm and hand (groups `forearm` and `hand`), and new scenarios `distal-radius-fracture` and `volar-plating`, with `distalRadiusFracture()`, the measures `RI-*`, `VT-*` and `UV-*`, the overlay `wristL`, the implants `volarPlate` and `volarPegs`, and the region `wrist`.
- New scenarios `acetabular-dysplasia` and `periacetabular-osteotomy`, with `acetabularDysplasia()`, `turn` on a fracture spec (smooth rotation about the joint centre), the measures `LCE-L` / `LCE-R`, the overlay `centerEdgeL` and the implant `paoScrew`.
- Bones of the foot (group `foot`; the phalanges of each toe are one model). Loading without `groups` now includes them.
- New scenarios `ankle-fracture` and `ankle-fixation` (region `ankle`), with `ankleFracture()` and the implants `fibularPlate`, `fibularLag` and `malleolarScrew`. The foot now moves with tibial shaft fractures.
- New scenarios `knee-osteoarthritis` and `total-knee-arthroplasty`, with `kneeFemur()`, `kneeTibia()`, the implant `tibialKeel`, and `material` on a fragment to draw it as a metal or polyethylene component.
- New scenarios `tibial-shaft-fracture` and `tibial-shaft-nailing`, with `tibialShaftFracture()` and the implants `tibialNail` and `tibialLock`.
- Tibia, fibula and patella on both sides (group `leg`), with landmarks for the knee, the ankle and the tibial plateau. Loading an atlas without `groups` now includes them.
- New scenarios `varus-knee` and `high-tibial-osteotomy`, the measurements `HKA-L/R` and `WBL-L/R`, the overlay `legAxisL`, `proximalTibia()` and a smooth `bend` for limb bones.
- New scenarios `femoral-shaft-fracture` and `femoral-shaft-nailing`, with `femoralShaftFracture()` and the implants `femoralShaftNail` and `femoralShaftLock`.
- New scenarios `hip-osteoarthritis` and `total-hip-arthroplasty`: `soft.hips` draws the hip cartilage and osteophytes, the implant `acetabularCup` a cup and liner at a radiographic inclination and anteversion, and `section.plane: "coronal"` cuts in the coronal plane.
- New scenarios `femoral-neck-fracture`, `femoral-neck-screws` and `hip-hemiarthroplasty`, with the implants `femoralNeckScrew`, `hipStem` and `hipHead` and the measure `LLD`. Resected bone fades out when the next state has `showResected: false`.
- S1 screws converge by 34° (they used to lean over 40° and cross at the midline). New scenario `s2ai-screw-axial`.
- L3–L5 pedicle screws converge no more than the reported pedicle angles (they used to lean up to 40° and cross at the midline).
- Axial sections also close the cut faces of screws and other implants.
- New scenarios `pedicle-screw-axial` and `pedicle-screw-breach`; screws take `medialShift`.
- New scenario `ulbd` (unilateral laminotomy for bilateral decompression) with the `overTheTop` option of `laminotomy`.
- New scenarios: cauda equina syndrome (large central L4/5 herniation, axial cut) and lumbar spondylolysis (L5). Axial cuts now close the cut face of herniations and the ligamentum flavum.
- Lumbar laminectomy, MED, FESS, posterior cervical foraminotomy and odontoid screw fixation are shown step by step. Laminoplasty too; the open-door type is cut where the lamina meets the lateral mass (it was cut through the middle of the lamina) and hinges on a groove on the other side. `corpectomy` with `side` works from that side and keeps a thin anterior shell and the far wall.
- Cervical `laminectomy` stops where the lamina meets the lateral mass instead of cutting about 3 mm into it, and no longer leaves lamina stumps beside the canal.
- `ponte` cuts are V-shaped (lowest in the midline) and take the superior articular processes of the lower vertebra (`part: "superior"`). `corpectomy` accepts `halfWidth`; ACCF keeps the side walls of the body.
- Cement grows while the body is lifted (BKP). C2 pedicle screws stay clear of the transverse foramen.
- `spinousSplit` cut: the spinous process is split in the midline, detached at its base and opened sideways (`displacement`, `angle`). The laminotomy scenario now goes through it step by step; `CutSpec.midline` opens the window across the midline.
- Lumbar laminectomy is narrower: it leaves 5 mm of the pars laterally and widens towards the canal. `CutSpec.halfWidth` sets another width.
- `compressed: "foramen"` finds the gap that is left between the bones and squeezes the root into it (`squeezedPath`). Lumbar foraminal stenosis shows the L4 and L5 roots.
- Clinical figures in the teaching points were checked against the literature (`docs/sources.md`); corpectomy width, lateral mass screw direction, Ponte correction, surgical threshold of Scheuermann kyphosis, level of thoracic disc herniation and the nonunion risk of dens fractures were corrected.
- Operations step by step: `Scenario.steps` holds the states between `before` and `after`, `text.steps` names each move, and `scenarioStages` / `stageAt` turn them into a timeline. Interbody fusions, disc replacements, ACDF, ACCF, osteotomies, scoliosis and adult deformity correction, fracture fixation, corpectomy, separation surgery, reduction of a high-grade slip and posterior cervical and C1–C2 fusions have steps.
- Between two scenes with the same pose, implants that are added slide in along their approach; removed discs, herniations and flavum fade out.
- Posterior cervical foraminotomy shows the C6 root; a cervical foraminal herniation now lies in the foramen, not inside the body.
- Discs, the cord and ossifications follow a vertebra while it collapses, not only at the end; discs also follow the endplate of a biconcave fracture.
- Laminotomy leaves 5 mm of the lamina laterally and widens towards the canal (`LAMINOTOMY`).
- The ligamentum flavum and its ossification are one smooth surface with rounded edges. DISH is a flowing ridge that follows the right front of the bodies instead of boxes.
- `tiltPelvis(deg)`: pelvic tilt with the lumbar spine following (retroversion loses lordosis). Used by the pelvic retroversion scenario.
- Upper cervical and cervical trauma: seven scenarios (odontoid, hangman and Jefferson fractures, atlantoaxial subluxation, facet dislocation, C1–C2 fusion, odontoid screw), measures ADI, PADI, dens displacement and C1 overhang.
- Cervical OPLL is drawn as one smooth ridge, thickest in the midline, instead of blocks; it pushes the cord backwards. Mixed type: continuous above, segmental below.
- Every resection and osteotomy is cut by planes with filled cut faces (it used to pick whole triangles, which left jagged edges); laminotomy and facetectomy windows have rounded corners, and laminotomy keeps the spinous process.
- `ScenarioText.assumptions`: values that were estimated or chosen for illustration.
- Nerve roots: `soft.roots` (`RootSpec`: `root`, `side`, `compressed`, `label`) draws C3–C8, T1–L5 and S1 from the dural sac through the lateral recess and foramen, with the dorsal root ganglion. The course is computed from the bone so that it clears it, follows the pose, and is pushed and flattened by a herniation on the same side. S1 is drawn only as far as the sacral canal; C1 and C2 are not drawn.
- `rootExit`, `exitingRoot`, `traversingRoot`, `rootPath`, `rootRadius`, `NERVE_ROOTS`.
- Four new scenarios: lumbar and cervical nerve roots, foraminal and extraforaminal L4/5 herniation. Roots are also shown in the lumbar and cervical herniation, stenosis, degenerative and isthmic slip, laminotomy, laminectomy, MED, FESS, PLIF, TLIF, LLIF, OLIF, ACDF and cervical disc replacement scenarios.
- Paracentral cervical herniations sit further lateral, next to the exiting root. The lumbar herniation scenario now opens in the posterior view.
- `AtlasViewer` renders on demand: a frame is drawn only when the camera, scene, pose, visibility, markers, overlays or size change, and not while the element is off screen. Code that edits `viewer.scene`, a material or the camera directly must call the new `viewer.requestRender()`, or use the `continuous` option. `onFrame` still runs every frame while subscribed.
- `viewer.frameScenes(specs, bones?, margin?)` frames several scenes at once, so that nothing leaves the stage between before and after.
- `viewer.setSection` also takes a `SectionSpec` (`{ landmark, offset, toward, fill }`): the plane can follow an endplate, and `fill` now covers discs and cages. `Scenario.section` has this type. Approach arrows are not cut by the section.
- Labels stay inside the stage and move apart when they overlap; `addLabel` takes an `awayFrom` point to keep the text off the bone.
- Lighting follows the camera, so superior and section views no longer blow out to white. Resected bone is easier to see on a dark background.
- Fixed: GPU buffers and materials leaked at each `applyScene`; `load` finishing after `dispose`; metal losing its reflections after a WebGL context loss; bones staying double-sided after `setSection(null)`. `dispose` settles a running `animateScene` and frees the WebGL context at once.
- Screws are drawn as one mesh each (fewer draw calls).
- `AtlasViewer.seekScene(from, to, t)`: show any point between two scenes (for a slider), with the same interpolation as `animateScene` and no rebuild between steps.
- Changing the label language or bone visibility part-way between two scenes keeps the position instead of jumping back to the first scene.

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
- The vertebral arteries are also drawn in `c1-c2-fusion` and `accf`, and follow the atlas when it moves. `soft.structureLabelAt` sets the level of the name.
- New scenarios `acetabular-posterior-wall-fracture` and `acetabular-posterior-wall-plating` (`posteriorWallFracture`), with the implants `posteriorWallLag` and `posteriorWallPlate`. A contoured plate twists with the bone where its landmarks carry the surface normal (`meta.nx`, `ny`, `nz`).
- New scenarios `spinopelvic-dissociation` and `lumbopelvic-fixation` (`spinopelvicDissociation`). Sections take `plane: "sagittal"`.
- Eleven diseases and injuries of the spinal canal are shown in a midsagittal section, as on MRI (cervical myelopathy, OPLL, epidural hematoma and abscess, burst fracture, discitis, thoracic herniation, lumbar stenosis). Tinted bones keep their tint on the cut face.
- New scenarios `anterior-shoulder-dislocation` (with a Hill–Sachs lesion) and `latarjet`, the `latarjetScrews` implant, and the fracture frame `glenoid_L` / `glenoid_R`.
- French-door laminoplasty no longer claims less bleeding than the open-door method; comparisons found no difference.
- New scenarios `ac-joint-dislocation` and `coracoclavicular-fixation`, the `ccButtons` implant, the measure `CCD-L` / `CCD-R` (coracoclavicular distance) and the overlay `coracoclavicularL`.
- Burst fractures: the decision to operate is explained with TLICS instead of the three-column model.
- Transverse acetabular fracture and its posterior fixation: `transverseAcetabularFracture`, implant `anteriorColumnScrew`.
- Anterior cruciate ligament tear and reconstruction: `anteriorTibialTranslation`, `SceneSpec.jointLigaments`, implants `aclTunnels` and `aclGraft`, landmarks `acl_*`.
- Bands that join two bones (ligaments, tapes) are now filled where a section cuts them.
- Forearm shaft fracture and plating: `forearmShaftFracture`, implant `forearmPlate`, landmarks `radius_plate*` and `ulna_plate*`.
- Lisfranc injury and fixation: `lisfrancInjury`, implants `lisfrancScrew`, `tmtPlate` and `tmtWire`, landmarks `lisfranc_screw_*`, `tmt2_*`–`tmt5_*`.
- New scenarios `slipped-epiphysis` and `slipped-epiphysis-pinning` (`slippedEpiphysis`, the `epiphysisScrew` implant and the `kleinL` overlay).
- New scenarios `talar-neck-fracture` and `talar-neck-fixation` (`talarNeckFracture`, the `talarScrew` implant, landmarks `talar_medial_screw_*` and `talar_lateral_screw_*`).
- New scenarios `pcl-tear` and `pcl-reconstruction` (`jointLigaments` kind `pcl`, implants `pclTunnels` and `pclGraft`, landmarks `pcl_*`).
- New scenarios `metacarpal-neck-fracture` and `metacarpal-neck-screw` (`metacarpalNeckFracture`, implant `metacarpalScrew`, landmarks `metacarpal5_*`).
- Key points of five older scenarios checked against the literature (high-grade slip and its reduction, sacroiliac fusion, pelvic tilt, global alignment). The region `wrist` is now labelled "Forearm and hand".
- Fixed: tubes (spinal cord, stumps of torn cruciate ligaments) were built inside out and showed their far inner wall.
- New scenarios `rotator-cuff-tear` and `rotator-cuff-repair` (`jointLigaments` kind `supraspinatus`, implants `cuffAnchors` and `cuffSutures`, landmarks `supraspinatus*` and `cuff_*`).
- New scenarios `meniscal-tear` and `meniscal-repair` (`jointLigaments` kind `menisci`, implant `meniscusSutures`, landmarks `meniscus_medial*` and `meniscus_lateral*`).
- New scenarios `t-type-acetabular-fracture` and `t-type-acetabular-fixation` (`tTypeAcetabularFracture`).
- New scenarios `patellar-dislocation` and `mpfl-reconstruction` (`patellarDislocation`, `jointLigaments` kind `mpfl`, implants `mpflAnchors` and `mpflGraft`, landmarks `mpfl_*`).
- New scenarios `lateral-ankle-ligament-injury` and `lateral-ankle-ligament-repair` (`lateralAnkleInstability`, `jointLigaments` kind `lateralAnkle`, implants `ankleAnchors` and `ankleSutures`, landmarks `atfl_*` and `cfl_*`).
- New scenarios `achilles-tendon-rupture` and `achilles-tendon-repair` (`jointLigaments` kind `achilles`, implant `achillesSuture`, landmarks `achilles*`).
- New scenarios `mcl-tear` and `mcl-reconstruction` (`medialKneeOpening`, `jointLigaments` kind `mcl`, implants `mclTunnels` and `mclGraft`, landmarks `mcl_*`).
- New scenarios `patellar-tendon-rupture` and `patellar-tendon-repair` (`patellaAlta`, `jointLigaments` kind `patellarTendon`, implants `patellarTunnels` and `patellarSuture`, landmarks `patellar_tendon*`, `quadriceps*` and `patellar_tunnel*`).
- New scenarios `elbow-ucl-tear` and `elbow-ucl-reconstruction` (`medialElbowOpening`, `jointLigaments` kind `elbowUcl`, implants `uclTunnels` and `uclGraft`, landmarks `elbow_ucl_*`).
- `displayScenario` returns a scenario as it should be drawn: in side views the iliac wings are translucent, now only when the lumbar spine is shown.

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
