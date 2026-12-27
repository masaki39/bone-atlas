import { bilateralScrews, type SceneSpec } from "../scene";
import { L, LUMBAR, type ScenarioDef } from "../scenarioKit";
import { nerveRoots, ROOT_ASSUMPTION, ROOT_ASSUMPTION_EN } from "./roots";

/** スクリューの軌道を軸に沿った断面で見せる (L4 と C5 の椎弓根・その逸脱・S2AI)。 */

const ROOTS: SceneSpec = { soft: { roots: nerveRoots(["L4"]) } };
/** 左のスクリューを内側へずらす量 (mm)。椎弓根の内壁を 3 mm ほど越える (test/pedicleScrew.test.ts) */
const SHIFT = 7;

const AXIAL = {
  groups: LUMBAR,
  hidden: ["hip_L", "hip_R", "sacrum"],
  focus: ["L4"],
  view: "superior" as const,
  zoom: 1.5,
  // スクリューの軸を含む面
  section: { landmark: "L4_screw_entry_L", toward: "L4_screw_tip_L", fill: true },
  measures: [L.canal("L4")],
};

/** C5 の左のスクリューを外側へずらす量 (mm)。横突孔の椎骨動脈に当たる (test/pedicleScrew.test.ts) */
const LATERAL_SHIFT = 4.5;
const ARTERIES: SceneSpec = { soft: { structures: ["vertebral_artery_L", "vertebral_artery_R"] } };
const C5_SCREWS = bilateralScrews(["C5"], "pedicle");
const C5_AXIAL = {
  groups: ["cervical"],
  focus: ["C5"],
  view: "superior" as const,
  zoom: 1.15,
  section: { landmark: "C5_screw_entry_L", toward: "C5_screw_tip_L", fill: true },
  measures: [L.canal("C5")],
};
const ARTERY_ASSUMPTION = "椎骨動脈は BodyParts3D のモデルで、C6 の手前までしかない (ふつうは C6 の横突孔から入る)";
const ARTERY_ASSUMPTION_EN = "The vertebral artery comes from BodyParts3D and ends just above C6 (it usually enters the foramen at C6)";

/** 椎弓根の内壁を越える量 (Gertzbein–Robbins の図。mm) と、内壁に触れるまでのずらす量 */
export const BREACH = { A: 0, B: 1, C: 3, D: 5, E: 7 } as const;
export const WALL_MARGIN = 4;
const breach = (grade: keyof typeof BREACH): SceneSpec => ({
  soft: { roots: nerveRoots(["L4"], BREACH[grade] > 2 ? [{ root: "L4", side: "L", by: "recess" }] : []) },
  implants: bilateralScrews(["L4"]).map((s) => (s.kind === "screw" && s.side === "L" && BREACH[grade] ? { ...s, medialShift: BREACH[grade] + WALL_MARGIN } : s)),
});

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
    id: "gertzbein-robbins-classification",
    category: "surgery",
    topic: "trajectory",
    region: "lumbar",
    classification: true,
    name_ja: "Gertzbein–Robbins 分類 (椎弓根スクリューの逸脱、L4 水平断)",
    name_en: "Gertzbein–Robbins classification of pedicle screw breach (axial, L4)",
    summary: "椎弓根スクリューが骨の壁をどれだけ越えたかを、CT で 2 mm ごとに 5 つに分ける。左 (画面の右) のスクリューを内側へずらした図。",
    points: ["A: 椎弓根の中に収まっている", "B: 越えた量が 2 mm 未満", "C: 2 mm 以上 4 mm 未満", "D: 4 mm 以上 6 mm 未満", "E: 6 mm 以上", "A と B を合わせて「許容できる位置」とすることが多い。脊椎腫瘍の手術のメタ解析では A と B が約 91% で、ロボット支援と通常の手技で差がなかった", "量だけの分類で、向きは表さない。同じ量でも、内側では硬膜管と神経根、外側では血管などに当たる"],
    ...AXIAL,
    before: ROOTS,
    steps: () => (["A", "B", "C", "D"] as const).map(breach),
    after: breach("E"),
    stepLabels: ["A: 逸脱なし", "B: 2 mm 未満", "C: 2〜4 mm", "D: 4〜6 mm", "E: 6 mm 以上"],
    beforeLabel: "挿入前",
    afterLabel: "E",
    assumptions: ["型を並べて見せるための図で、順に進むという意味ではない", "逸脱の量は B 1 mm、C 3 mm、D 5 mm、E 7 mm ほどにした。向きは内側だけを描いた", "神経根の太さと走行、圧迫された根のつぶれ方"],
    en: {
      name: "Gertzbein–Robbins classification of pedicle screw breach (axial, L4)",
      summary: "CT is used to grade how far a pedicle screw passes beyond the bony wall, in steps of 2 mm. The left screw, on the right of the picture, is shifted inward.",
      points: ["A: fully within the pedicle", "B: beyond the wall by less than 2 mm", "C: 2 mm to less than 4 mm", "D: 4 mm to less than 6 mm", "E: 6 mm or more", "A and B together are often called clinically acceptable. In a meta-analysis of spinal tumor surgery they made up about 91% of screws, with no difference between robotic and freehand placement", "The grade gives the amount only, not the direction. The same amount threatens the dural sac and nerve root on the inner side, and vessels and other tissue on the outer side"],
      steps: ["A: no breach", "B: under 2 mm", "C: 2–4 mm", "D: 4–6 mm", "E: 6 mm or more"],
      beforeLabel: "Before insertion",
      afterLabel: "E",
      assumptions: ["The types are shown side by side; they do not follow one another", "The breach is about 1 mm for B, 3 mm for C, 5 mm for D and 7 mm for E. Only an inward breach is drawn", "The size and course of the nerve roots and how a compressed root flattens"],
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
  {
    id: "cervical-pedicle-screw",
    category: "surgery",
    topic: "trajectory",
    region: "cervical",
    name_ja: "頸椎椎弓根スクリューの軌道 (C5 水平断)",
    name_en: "Cervical pedicle screw trajectory (axial, C5)",
    summary: "C5 の水平断。外側塊の後面から入れ、内側へ大きく傾けて細い椎弓根を通し、椎体に進める。椎弓根のすぐ外側の横突孔を椎骨動脈が、内側を脊髄が通る。",
    points: ["椎弓根は内側へ大きく傾く (C3–C6 で約 45°、C7 で約 33°)", "引き抜きの強さは外側塊スクリューの約 2〜4 倍 (677 N と 355 N、1214 N と 332 N という報告がある)", "椎弓根の幅は平均 5.4〜6.6 mm で、C3 では 4.5 mm とさらに細い。術前 CT で太さと椎骨動脈の走行を確かめる"],
    ...C5_AXIAL,
    before: ARTERIES,
    after: { ...ARTERIES, implants: C5_SCREWS },
    beforeLabel: "挿入前",
    afterLabel: "挿入後",
    assumptions: ["スクリューの向きと太さは、このモデルの骨に収まるように決めた値", ARTERY_ASSUMPTION],
    en: {
      name: "Cervical pedicle screw trajectory (axial, C5)",
      summary: "Axial section of C5. The screw enters the back of the lateral mass and is angled strongly medially through the narrow pedicle into the body. The vertebral artery runs in the transverse foramen just lateral to the pedicle, and the cord lies medial to it.",
      points: ["The pedicle is angled strongly medially (about 45° at C3–C6, 33° at C7)", "Pullout strength is roughly 2–4 times that of a lateral mass screw (677 N vs. 355 N and 1214 N vs. 332 N in two studies)", "The pedicle is only 5.4–6.6 mm wide on average, and as narrow as 4.5 mm at C3. Its size and the course of the vertebral artery are checked on preoperative CT"],
      beforeLabel: "Before insertion",
      afterLabel: "After insertion",
      assumptions: ["The direction and diameter of the screws are chosen to fit the bone of this model", ARTERY_ASSUMPTION_EN],
    },
  },
  {
    id: "cervical-pedicle-screw-breach",
    category: "surgery",
    topic: "trajectory",
    region: "cervical",
    name_ja: "頸椎椎弓根スクリューの外側逸脱 (C5 水平断)",
    name_en: "Lateral breach of a cervical pedicle screw (axial, C5)",
    summary: "左の C5 スクリューが椎弓根の外壁を破り、横突孔に入っている。孔の中を通る椎骨動脈に当たる。",
    points: ["椎弓根の壁を破る割合は 6.7〜30% と報告に幅があり、多くは外側への逸脱", "椎骨動脈は横突孔の断面の 35% ほどしか占めないので、逸脱しても動脈の損傷に至ることは少ない", "ナビゲーションを使うと逸脱が減る (従来法 6.7%、ナビゲーション 1.2% という報告がある)"],
    ...C5_AXIAL,
    before: { ...ARTERIES, implants: C5_SCREWS },
    after: { ...ARTERIES, implants: C5_SCREWS.map((s) => (s.kind === "screw" && s.side === "L" ? { ...s, medialShift: -LATERAL_SHIFT } : s)) },
    beforeLabel: "正しい位置",
    afterLabel: "外側へ逸脱",
    assumptions: ["逸脱の量 (外側へ 4.5 mm) は、動脈に当たるように決めた値", ARTERY_ASSUMPTION],
    en: {
      name: "Lateral breach of a cervical pedicle screw (axial, C5)",
      summary: "The left C5 screw has broken through the lateral wall of the pedicle into the transverse foramen and touches the vertebral artery that runs through it.",
      points: ["Reported perforation rates range from 6.7% to 30%, and most breaches are lateral", "The vertebral artery fills only about 35% of the foramen, so a breach seldom injures it", "Navigation lowers the rate (6.7% with the conventional technique and 1.2% with navigation in one report)"],
      beforeLabel: "Correct position",
      afterLabel: "Lateral breach",
      assumptions: ["The amount of the breach (4.5 mm laterally) is chosen so that the screw touches the artery", ARTERY_ASSUMPTION_EN],
    },
  },
];
