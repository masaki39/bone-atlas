import { intertrochantericFracture } from "../fracture";
import { m, STEP_ASSUMPTION, STEP_ASSUMPTION_EN, type ScenarioDef } from "../scenarioKit";
import type { SceneSpec } from "../scene";

/** 大腿骨近位部の骨折と手術 (左)。 */

const GROUPS = ["pelvis", "femur"];
/** 大腿骨の近位半分を大きく写す */
const FOCUS = ["ASIS_L", "femoral_head_apex_L", "greater_trochanter_L", "femoral_nail_end_L"];
const OVERLAYS: SceneSpec["overlays"] = ["neckShaftL"];
const none: SceneSpec["soft"] = { discs: false, cord: false };

const DISPLACED = intertrochantericFracture("L", { varus: 20, external: 30, shortening: 12, lateral: 10, lesser: 9 });
/** 整復後。小転子の骨片は少しずれたまま残る */
const REDUCED = intertrochantericFracture("L", { lesser: 4 });

const fractured: SceneSpec = { fractures: [DISPLACED], soft: none, overlays: OVERLAYS };
const nailed: SceneSpec = {
  fractures: [REDUCED],
  soft: none,
  ghost: ["femur_L", "hip_L"],
  implants: [{ kind: "femoralNail", side: "L" }, { kind: "femoralLag", side: "L" }, { kind: "femoralLock", side: "L" }],
  overlays: ["neckShaftL", "tipApexL"],
};

export const HIP_SCENARIOS: ScenarioDef[] = [
  {
    id: "intertrochanteric-fracture",
    category: "disease",
    region: "hip",
    name_ja: "大腿骨転子部骨折 (左、3 つの骨片)",
    name_en: "Intertrochanteric fracture of the femur (left, three-part)",
    summary: "骨折線は大転子から小転子へ向かう。骨頭側は内反し、骨幹は外旋して上へずれるので、脚は短く外を向く。小転子は別の骨片になっている。",
    points: ["内反すると頸体角が小さくなる", "小転子を含む後内側の骨片があると、内側の支えが失われて不安定になりやすい", "小転子の骨片は腸腰筋に引かれて内側・上方へずれる"],
    groups: GROUPS,
    focus: FOCUS,
    view: "anterior",
    measures: m("NSA-L"),
    before: { soft: none, overlays: OVERLAYS },
    after: fractured,
    beforeLabel: "骨折前",
    afterLabel: "骨折後",
    assumptions: ["骨折線の位置と向き、骨片のずれ (内反 20°、骨幹の外旋 30°、短縮 12 mm) は図示のために決めた値"],
    en: {
      name: "Intertrochanteric fracture of the femur (left, three-part)",
      summary: "The fracture runs from the greater to the lesser trochanter. The head and neck tilt into varus while the shaft rotates outwards and rides up, so the leg is short and turned out. The lesser trochanter is a separate fragment.",
      points: ["Varus tilt reduces the neck–shaft angle", "A posteromedial fragment with the lesser trochanter takes away the medial support and tends to make the fracture unstable", "The iliopsoas pulls the lesser trochanter medially and upwards"],
      beforeLabel: "Before the fracture",
      afterLabel: "Fractured",
      assumptions: ["The position of the fracture lines and the displacement (20° varus, 30° external rotation of the shaft, 12 mm shortening) are chosen for illustration"],
    },
  },
  {
    id: "intertrochanteric-nailing",
    category: "surgery",
    region: "hip",
    name_ja: "大腿骨転子部骨折の髄内釘固定 (左)",
    name_en: "Cephalomedullary nailing of an intertrochanteric fracture (left)",
    summary: "骨折を整復してから大転子の頂部より髄内釘を入れ、釘を通してラグスクリューを骨頭の中心へ進める。最後に遠位を横止めする。",
    points: ["先に整復する。整復が不十分なまま固定すると失敗しやすい", "刺入点は大転子の頂部か、そのすこし内側。外側から入れると内反しやすい", "ラグスクリュー先端の位置は TAD (先端と骨頭の頂点の距離を正面像と側面像で足したもの) で評価し、25 mm 未満を目安にする"],
    groups: GROUPS,
    focus: FOCUS,
    view: "anterior",
    measures: m("NSA-L"),
    before: fractured,
    after: nailed,
    steps: (before, after) => {
      const reduced: SceneSpec = { ...before, fractures: after.fractures, ghost: after.ghost };
      return [reduced, { ...reduced, implants: after.implants!.slice(0, 1) }, { ...after, implants: after.implants!.slice(0, 2) }];
    },
    stepLabels: ["牽引と内旋で整復する", "大転子の頂部から髄内釘を入れる", "ラグスクリューを骨頭の中心へ進める", "遠位を横止めする"],
    beforeLabel: "手術前",
    afterLabel: "固定後",
    assumptions: [STEP_ASSUMPTION, "骨折線の位置と骨片のずれ、整復後に残した小転子のずれ (4 mm)", "髄内釘の長さ (約 18 cm)・太さ・曲がりと、ラグスクリュー先端の位置は、このモデルの骨に合わせて決めた値"],
    en: {
      name: "Cephalomedullary nailing of an intertrochanteric fracture (left)",
      summary: "The fracture is reduced first. The nail then goes in at the tip of the greater trochanter, and a lag screw passes through it to the centre of the femoral head. A distal screw locks the nail.",
      points: ["Reduce first: fixing a poorly reduced fracture often fails", "The entry point is the tip of the greater trochanter or slightly medial to it; a lateral entry tends to leave varus", "The position of the lag screw is judged by the tip–apex distance (TAD: the distance from the tip to the apex of the head, added over the AP and lateral views); aim for less than 25 mm"],
      steps: ["Reduce with traction and internal rotation", "Insert the nail at the tip of the greater trochanter", "Advance the lag screw to the centre of the head", "Lock the nail distally"],
      beforeLabel: "Before surgery",
      afterLabel: "Fixed",
      assumptions: [STEP_ASSUMPTION_EN, "Position of the fracture lines, displacement, and the 4 mm left at the lesser trochanter", "Length (about 18 cm), diameter and bend of the nail and the position of the screw tip are chosen to fit this model"],
    },
  },
];
