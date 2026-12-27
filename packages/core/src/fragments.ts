/**
 * 骨の色に紛れて見分けにくい骨片に付ける色。症例の状態 (`fractures`) は変えず、ここに書いた骨片だけ、すべての段階で同じ色にする。
 * その骨を半透明にする段階 (`ghost`) では、中のスクリューが見えるように、骨片も色を残したまま透かす。
 */
import { LETOURNEL_TINT, NEER_TINTS, SMALL_FRAGMENT } from "./fracture";
import type { SceneSpec } from "./scene";

type Name = readonly [en: string, ja: string];
/** 骨、その中の何番目の骨片か (`FractureSpec.fragments`)、色 (省略時は黄) */
type Part = readonly [bone: string, index: number, tint?: string];
interface Rule {
  ids: string[];
  parts: Part[];
  /** 切り分けた残り (`planes` が空の骨片) にも色を付ける。書かなければ、手術の途中で骨片が減って番号がずれても、骨の本体には色が付かない */
  rest?: true;
  /** 色の名前 (凡例)。色が 2 つ以上あるときは色ごとに書く */
  name: Name | Record<string, Name>;
}

/** 近くに黄色い神経や脊髄がある骨片 */
const BY_NERVE = "#7bbf6a";
const FRAGMENT: Name = ["Fracture fragment", "骨片"];
const AVULSED: Name = ["Avulsed bone fragment", "はがれた骨片"];
const COLUMNS: Record<string, Name> = { [LETOURNEL_TINT.anterior]: ["Anterior column", "前柱"], [LETOURNEL_TINT.posterior]: ["Posterior column", "後柱"] };
const MALLEOLI: Name = ["Broken malleoli", "折れた果部"];
const JOINT: Name = ["Fragments of the joint surface", "関節面の骨片"];

const RULES: Rule[] = [
  { ids: ["acetabular-acpht-fracture", "acetabular-acpht-fixation"], parts: [["hip_L", 1, LETOURNEL_TINT.anterior], ["hip_L", 2, LETOURNEL_TINT.posterior]], name: COLUMNS },
  { ids: ["both-column-acetabular-fracture", "both-column-fixation"], parts: [["hip_L", 3, LETOURNEL_TINT.anterior], ["hip_L", 2, LETOURNEL_TINT.posterior]], rest: true, name: COLUMNS },
  { ids: ["transverse-acetabular-fracture", "transverse-acetabular-fixation"], parts: [["hip_L", 0, LETOURNEL_TINT.lower]], name: { [LETOURNEL_TINT.lower]: ["Lower half of the hip bone", "寛骨の下半分"] } },
  { ids: ["aiis-avulsion-fracture", "aiis-avulsion-fixation", "asis-avulsion-fracture", "asis-avulsion-fixation"], parts: [["hip_L", 0]], name: AVULSED },
  { ids: ["ischial-apophyseal-avulsion", "ischial-avulsion-fixation"], parts: [["hip_L", 0, BY_NERVE]], name: { [BY_NERVE]: AVULSED } },
  { ids: ["ankle-fracture", "ankle-fixation"], parts: [["tibia_L", 0], ["fibula_L", 1]], rest: true, name: MALLEOLI },
  { ids: ["trimalleolar-fracture", "trimalleolar-fixation"], parts: [["tibia_L", 0], ["tibia_L", 1], ["fibula_L", 1]], rest: true, name: MALLEOLI },
  { ids: ["bennett-fracture", "bennett-pinning"], parts: [["metacarpal1_L", 0]], name: FRAGMENT },
  { ids: ["rolando-fracture", "rolando-plating"], parts: [["metacarpal1_L", 0], ["metacarpal1_L", 1]], name: JOINT },
  { ids: ["calcaneal-fracture", "calcaneal-plating"], parts: [["calcaneus_L", 0]], name: ["Depressed posterior facet", "落ち込んだ後距踵関節面"] },
  { ids: ["calcaneal-tuberosity-avulsion", "calcaneal-avulsion-fixation"], parts: [["calcaneus_L", 0]], name: AVULSED },
  { ids: ["clay-shoveler-fracture", "spinous-fragment-excision"], parts: [["C7", 0]], name: ["Broken tip of the spinous process", "折れた棘突起の先"] },
  { ids: ["cervical-teardrop-fracture", "cervical-teardrop-corpectomy"], parts: [["C5", 0, BY_NERVE]], name: { [BY_NERVE]: ["Teardrop fragment", "涙滴形の骨片"] } },
  { ids: ["cmc45-fracture-dislocation", "cmc45-fixation"], parts: [["hamate_R", 0]], name: ["Fragment of the hamate", "有鈎骨の骨片"] },
  { ids: ["coccyx-fracture", "coccygectomy"], parts: [["sacrum", 0]], name: ["Broken coccyx", "折れた尾骨"] },
  { ids: ["coracoid-fracture", "coracoid-fixation"], parts: [["scapula_L", 0]], name: ["Coracoid process", "烏口突起"] },
  { ids: ["glenoid-fracture", "glenoid-fracture-fixation"], parts: [["scapula_L", 0]], name: ["Fragment of the glenoid", "関節窩の骨片"] },
  { ids: ["scapular-body-fracture", "scapular-body-plating"], parts: [["scapula_L", 0]], name: FRAGMENT },
  { ids: ["dorsal-triquetrum-fracture"], parts: [["triquetrum_L", 0]], name: AVULSED },
  { ids: ["hook-of-hamate-fracture", "hook-of-hamate-excision"], parts: [["hamate_L", 0, BY_NERVE]], name: { [BY_NERVE]: ["Hook of the hamate", "有鈎骨の鈎"] } },
  { ids: ["trapezium-fracture", "trapezium-screw-fixation"], parts: [["trapezium_L", 0]], name: FRAGMENT },
  { ids: ["femoral-head-fracture", "femoral-head-fixation"], parts: [["femur_L", 0]], name: ["Fragment of the femoral head", "骨頭の骨片"] },
  { ids: ["lesser-trochanter-avulsion"], parts: [["femur_L", 0]], name: ["Avulsed lesser trochanter", "はがれた小転子"] },
  { ids: ["greater-tuberosity-fracture", "greater-tuberosity-fixation"], parts: [["humerus_L", 0]], name: ["Greater tuberosity", "大結節"] },
  { ids: ["lesser-tuberosity-fracture", "lesser-tuberosity-fixation"], parts: [["humerus_L", 0]], name: ["Lesser tuberosity", "小結節"] },
  { ids: ["proximal-humerus-fracture", "proximal-humerus-plating"], parts: [["humerus_L", 0, NEER_TINTS.greater]], name: { [NEER_TINTS.greater]: ["Greater tuberosity", "大結節"] } },
  { ids: ["lateral-condyle-fracture", "lateral-condyle-pinning"], parts: [["humerus_L", 0]], name: ["Lateral condyle fragment", "外側顆の骨片"] },
  { ids: ["medial-epicondyle-fracture", "medial-epicondyle-screw-fixation"], parts: [["humerus_L", 0]], name: ["Medial epicondyle", "内側上顆"] },
  { ids: ["jones-fracture", "jones-fracture-screw"], parts: [["metatarsal5_L", 0]], name: ["Proximal fragment of the fifth metatarsal", "第5中足骨の近位の骨片"] },
  { ids: ["olecranon-fracture", "olecranon-tension-band"], parts: [["ulna_L", 0]], name: ["Olecranon fragment", "肘頭の骨片"] },
  { ids: ["patella-fracture", "patella-tension-band"], parts: [["patella_L", 0]], name: ["Upper fragment of the patella", "膝蓋骨の上の骨片"] },
  { ids: ["pcl-avulsion-fracture", "pcl-avulsion-screw-fixation", "tibial-eminence-fracture", "tibial-eminence-suture-fixation", "segond-fracture", "segond-fixation-acl-reconstruction", "tillaux-fracture", "tillaux-fixation"], parts: [["tibia_L", 0]], name: AVULSED },
  { ids: ["tibial-tubercle-avulsion", "tibial-tubercle-fixation"], parts: [["tibia_L", 0]], name: ["Avulsed tibial tubercle", "はがれた脛骨結節"] },
  { ids: ["tibial-plateau-fracture", "tibial-plateau-plating"], parts: [["tibia_L", 0], ["tibia_L", 1]], name: JOINT },
  { ids: ["pilon-fracture", "pilon-fixator", "pilon-fixation"], parts: [["tibia_L", 0], ["tibia_L", 1], ["tibia_L", 2]], name: JOINT },
  { ids: ["triplane-fracture"], parts: [["tibia_L", 0], ["tibia_L", 1]], name: FRAGMENT },
  { ids: ["pip-fracture-dislocation", "hemi-hamate-arthroplasty"], parts: [["finger2_L", 1], ["finger2_L", 2]], name: JOINT },
  { ids: ["radial-styloid-fracture", "radial-styloid-screw-fixation"], parts: [["radius_L", 0]], name: ["Radial styloid", "橈骨茎状突起"] },
  { ids: ["volar-barton-fracture", "volar-barton-plating"], parts: [["radius_L", 0]], name: ["Volar rim fragment", "掌側の縁の骨片"] },
  { ids: ["ring-apophysis-fracture", "ring-apophysis-excision"], parts: [["L5", 0]], name: ["Fragment of the vertebral rim", "椎体の縁の骨片"] },
  { ids: ["lumbosacral-transitional-vertebra", "transitional-process-resection"], parts: [["L5", 0]], name: ["Enlarged transverse process", "大きくなった横突起"] },
];

/** 症例 ID → 骨片の色 */
const BY_ID = new Map(RULES.flatMap((r) => r.ids.map((id) => [id, r] as const)));

/** この表に書いてある症例 */
export const TINTED_FRACTURES: ReadonlyMap<string, { parts: readonly Part[] }> = BY_ID;

/** 1 つの状態の骨片に色を付ける。すでに色や材質のある骨片は変えない */
export function tintFragments(id: string, scene: SceneSpec): SceneSpec {
  const { parts, rest } = BY_ID.get(id) ?? {};
  if (!parts || !scene.fractures) return scene;
  return {
    ...scene,
    fractures: scene.fractures.map((f) => ({
      ...f,
      fragments: f.fragments.map((x, i) => {
        const part = parts.find(([bone, index]) => bone === f.bone && index === i);
        return part && (rest || x.planes.length) && !x.tint && !x.material ? { ...x, tint: part[2] ?? SMALL_FRAGMENT, ...(scene.ghost?.includes(f.bone) && { clear: true }) } : x;
      }),
    })),
  };
}

/** 骨片の色の名前 (`#` なしの 16 進) */
export function fragmentName(id: string, color: string): Name | undefined {
  const name = BY_ID.get(id)?.name;
  if (!name) return undefined;
  if (Array.isArray(name)) return `#${color}` === SMALL_FRAGMENT ? (name as unknown as Name) : undefined;
  return (name as Record<string, Name>)[`#${color}`];
}
