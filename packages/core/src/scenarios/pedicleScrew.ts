import { bilateralScrews, type SceneSpec } from "../scene";
import { L, LUMBAR, type ScenarioDef } from "../scenarioKit";
import { nerveRoots, ROOT_ASSUMPTION, ROOT_ASSUMPTION_EN } from "./roots";

/** スクリューの軌道を軸に沿った断面で見せる (L4 の椎弓根・その逸脱・S2AI)。 */

const ROOTS: SceneSpec = { soft: { roots: nerveRoots(["L4"]) } };
/** 左のスクリューを内側へずらす量 (mm)。椎弓根の内壁を 3 mm ほど越える (test/pedicleScrew.test.ts) */
const SHIFT = 7;

const AXIAL = {
  groups: LUMBAR,
  hidden: ["hip_L", "hip_R", "sacrum"],
  focus: ["L4"],
  view: "superior" as const,
  // スクリューの軸を含む面
  section: { landmark: "L4_screw_entry_L", toward: "L4_screw_tip_L", fill: true },
  measures: [L.canal("L4")],
};

export const PEDICLE_SCREW_SCENARIOS: ScenarioDef[] = [
  {
    id: "pedicle-screw-axial",
    category: "surgery",
    topic: "trajectory",
    region: "lumbar",
    name_ja: "椎弓根スクリューの軌道 (L4 水平断)",
    name_en: "Pedicle screw trajectory (axial, L4)",
    summary: "L4 の水平断。横突起の付け根と上関節突起の外側縁の境目から入れ、椎弓根の中を通して、やや内側へ向けて椎体に進める。",
    points: ["椎弓根の内側には硬膜管と神経根があるので、内壁を破らないことがいちばん大切", "椎弓根の軸は下の椎骨ほど内側へ傾く (L3 で 12–19°、L4 で 16–20°、L5 で 23–32°)", "先端は椎体の前壁を越えない (前には大血管がある)"],
    ...AXIAL,
    before: ROOTS,
    after: { ...ROOTS, implants: bilateralScrews(["L4"]) },
    beforeLabel: "挿入前",
    afterLabel: "挿入後",
    assumptions: ["スクリューの向きと太さは、このモデルの骨に収まるように決めた値", ROOT_ASSUMPTION],
    en: {
      name: "Pedicle screw trajectory (axial, L4)",
      summary: "Axial section of L4. The screw enters where the base of the transverse process meets the lateral edge of the superior articular process, passes through the pedicle and is directed slightly medially into the body.",
      points: ["The dural sac and nerve root lie just medial to the pedicle, so keeping the medial wall intact matters most", "The pedicle axis leans more medially at lower levels (12–19° at L3, 16–20° at L4, 23–32° at L5)", "The tip must not pass the front of the body, where the great vessels lie"],
      beforeLabel: "Before insertion",
      afterLabel: "After insertion",
      assumptions: ["The direction and diameter of the screws are chosen to fit the bone of this model", ROOT_ASSUMPTION_EN],
    },
  },
  {
    id: "pedicle-screw-breach",
    category: "surgery",
    topic: "trajectory",
    region: "lumbar",
    name_ja: "椎弓根スクリューの内側逸脱 (L4 水平断)",
    name_en: "Medial breach of a pedicle screw (axial, L4)",
    summary: "左の L4 スクリューが椎弓根の内壁を破って脊柱管へ出ている。硬膜管と、椎弓根の内側を下る L4 神経根に当たる。",
    points: ["逸脱の程度は CT で測る (Gertzbein-Robbins 分類: A 逸脱なし、B 2 mm 未満、C 4 mm 未満、D 6 mm 未満、E 6 mm 以上)", "A と B は許容範囲とされることが多い", "側面像だけでは内側への逸脱に気づきにくい"],
    ...AXIAL,
    before: { ...ROOTS, implants: bilateralScrews(["L4"]) },
    after: {
      soft: { roots: nerveRoots(["L4"], [{ root: "L4", side: "L", by: "recess" }]) },
      implants: bilateralScrews(["L4"]).map((s) => (s.kind === "screw" && s.side === "L" ? { ...s, medialShift: SHIFT } : s)),
    },
    beforeLabel: "正しい位置",
    afterLabel: "内側へ逸脱",
    assumptions: ["逸脱の量 (約 3 mm、分類では C) は図示のために決めた値", ROOT_ASSUMPTION],
    en: {
      name: "Medial breach of a pedicle screw (axial, L4)",
      summary: "The left L4 screw has broken through the medial wall of the pedicle into the canal, against the dural sac and the L4 root that runs down along the medial side of the pedicle.",
      points: ["The breach is graded on CT (Gertzbein-Robbins: A none, B under 2 mm, C under 4 mm, D under 6 mm, E 6 mm or more)", "Grades A and B are usually considered acceptable", "A medial breach is easily missed on a lateral view alone"],
      beforeLabel: "Correct position",
      afterLabel: "Medial breach",
      assumptions: ["The amount of the breach (about 3 mm, grade C) is chosen for illustration", ROOT_ASSUMPTION_EN],
    },
  },
  {
    id: "s2ai-screw-axial",
    category: "surgery",
    topic: "trajectory",
    region: "pelvis",
    name_ja: "S2AI スクリューの軌道 (斜めの水平断)",
    name_en: "S2-alar-iliac screw trajectory (oblique axial)",
    summary: "スクリューの軸に沿った断面。仙骨の後面から入れ、仙腸関節を貫いて、腸骨の内板と外板の間を下前腸骨棘へ向けて進める。",
    points: ["刺入点は S1 と S2 の後仙骨孔の間で、外側仙骨稜の高さ。外側へ 40° ほど傾ける", "坐骨切痕のすぐ上の厚い骨を通す", "S1 のスクリューと一直線に並ぶのでロッドをつなぎやすく、腸骨スクリューより頭が出っ張りにくい"],
    groups: LUMBAR,
    focus: ["sacrum"],
    view: "superior",
    section: { landmark: "S2AI_entry_L", toward: "S2AI_tip_L", fill: true },
    measures: [],
    before: {},
    after: { implants: bilateralScrews(["sacrum"], "S2AI") },
    beforeLabel: "挿入前",
    afterLabel: "挿入後",
    assumptions: ["スクリューの長さ (85 mm) と太さ (8 mm まで) は、このモデルの骨に収まるように決めた値"],
    en: {
      name: "S2-alar-iliac screw trajectory (oblique axial)",
      summary: "Section along the screw. It enters the back of the sacrum, crosses the sacroiliac joint and runs between the inner and outer tables of the ilium toward the anterior inferior iliac spine.",
      points: ["Entry between the S1 and S2 dorsal foramina at the lateral sacral crest, angled about 40° laterally", "It passes through the thick bone just above the sciatic notch", "It lines up with the S1 screw, so the rod connects easily, and its head is less prominent than that of an iliac screw"],
      beforeLabel: "Before insertion",
      afterLabel: "After insertion",
      assumptions: ["The screw length (85 mm) and diameter (up to 8 mm) are chosen to fit the bone of this model"],
    },
  },
];
