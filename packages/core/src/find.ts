import type { ScenarioRegion } from "./scenarioKit";
import { groupScenarios, REGION_NAME, SCENARIO_BY_ID, SCENARIOS, type Scenario, type ScenarioGroup } from "./scenarios";
import type { SceneSpec } from "./scene";

// 症例の探し方: 部位でまとめる、言葉で探す、疾患と手術をつなぐ

export interface RegionGroup {
  region: ScenarioRegion;
  /** その部位の中を種類と小分類で分けたもの */
  groups: ScenarioGroup[];
  count: number;
}

/** Scenarios grouped by region, then by category and topic. Empty regions are left out. */
export function groupByRegion(list: readonly Scenario[] = SCENARIOS): RegionGroup[] {
  return (Object.keys(REGION_NAME.en) as ScenarioRegion[])
    .map((region) => {
      const own = list.filter((s) => s.region === region);
      return { region, groups: groupScenarios(own), count: own.length };
    })
    .filter((g) => g.count);
}

// ------------------------------------------------------------ 検索

/** 全角・半角、大文字・小文字、ひらがな・カタカナの違いを無視する。 */
const normalize = (s: string) =>
  s.normalize("NFKC").toLowerCase().replace(/[\u3041-\u3096]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));

/** 略語・俗称 → 症例の名前に出てくる言葉 (どれかに合えばよい) */
export const SEARCH_ALIASES: [names: string[], means: string[]][] = [
  [["tka", "tkr", "knee replacement"], ["人工膝関節全置換"]],
  [["uka", "ukr"], ["人工膝関節単顆"]],
  [["tha", "thr", "hip replacement"], ["人工股関節"]],
  [["bha"], ["人工骨頭"]],
  [["hip fracture"], ["大腿骨頸部骨折", "転子部骨折", "人工骨頭"]],
  [["tsa", "shoulder replacement"], ["人工肩関節"]],
  [["hto"], ["高位脛骨"]],
  [["orif"], ["プレート固定", "スクリュー固定"]],
  [["pfna", "gamma nail", "cmn"], ["転子部骨折", "転子下骨折"]],
  [["csm"], ["頸椎症性脊髄症"]],
  [["lss", "lcs"], ["脊柱管狭窄"]],
  [["scfe"], ["大腿骨頭すべり症"]],
  [["fai"], ["大腿骨寛骨臼インピンジメント"]],
  [["onfh", "avn", "osteonecrosis"], ["壊死"]],
  [["ocd"], ["離断性骨軟骨炎"]],
  [["it band", "itb"], ["腸脛靱帯"]],
  [["腱鞘炎"], ["ドケルバン", "ばね指"]],
  [["五十肩", "四十肩"], ["凍結肩"]],
  [["肩腱板"], ["腱板"]],
  [["野球肘", "リトルリーグ肘"], ["上腕骨小頭の離断性骨軟骨炎", "肘の内側側副靱帯", "肘頭の疲労骨折"]],
  [["コーレス", "colles"], ["橈骨遠位端骨折"]],
  [["ジョーンズ"], ["jones"]],
  [["slipped disc", "sciatica", "坐骨神経痛"], ["腰椎椎間板ヘルニア"]],
  [["圧迫骨折"], ["椎体骨折", "圧迫骨折"]],
  [["compression fracture"], ["vertebral fracture", "椎体骨折"]],
  [["o脚", "bow leg"], ["内反膝"]],
  [["x脚", "knock knee"], ["外反膝"]],
  [["突き指"], ["槌指"]],
  [["骨延長", "仮骨延長"], ["骨延長", "骨移送"]],
  [["お皿"], ["膝蓋骨"]],
];
const ALIASES = SEARCH_ALIASES.flatMap(([names, means]) => names.map((n) => ({ name: normalize(n), any: [n, ...means].map(normalize) }))).sort((a, b) => b.name.length - a.name.length);

const latin = /^[\x21-\x7e]+( [\x21-\x7e]+)*$/;
const escape = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** 英字の語は語の頭から合わせる。short: 3 文字以下は語の全体で合わせる (tha が that に合わないように) */
const matcher = (word: string, short: boolean) => {
  if (!latin.test(word)) return (text: string) => text.includes(word);
  const r = new RegExp(`(?<![a-z0-9])${escape(word)}${short && word.length <= 3 ? "(?![a-z0-9])" : ""}`);
  return (text: string) => r.test(text);
};

let index: { s: Scenario; name: string; text: string }[] | null = null;
const getIndex = () =>
  (index ??= SCENARIOS.map((s) => ({
    s,
    name: normalize([s.id, s.text.en.name, s.text.ja.name].join("\n")),
    text: normalize([s.id, ...Object.values(s.text).flatMap((x) => [x.name, x.summary, ...x.points])].join("\n")),
  })));

/** Scenarios that contain every word of the query (English or Japanese; common abbreviations and lay terms are understood). `named`: every word is in the name. `mentioned`: the rest, found in the summary or key points. */
export function searchScenarios(query: string): { named: Scenario[]; mentioned: Scenario[] } {
  let rest = normalize(query).trim().replace(/\s+/g, " ");
  if (!rest) return { named: [...SCENARIOS], mentioned: [] };
  const terms: string[][] = [];
  for (const { name, any } of ALIASES) {
    // 言い換えは、空白で区切られたひとまとまりの語としてあるときだけ使う
    const at = ` ${rest} `.indexOf(` ${name} `);
    if (at < 0) continue;
    terms.push(any);
    rest = `${rest.slice(0, at)} ${rest.slice(at + name.length)}`.trim().replace(/\s+/g, " ");
  }
  terms.push(...rest.split(" ").filter(Boolean).map((w) => [w]));
  const hits = (short: boolean) => {
    const tests = terms.map((any) => any.map((w) => matcher(w, short)));
    return (text: string) => tests.every((any) => any.some((f) => f(text)));
  };
  const [inName, inText] = [hits(false), hits(true)];
  const named: Scenario[] = [];
  const mentioned: Scenario[] = [];
  for (const { s, name, text } of getIndex()) {
    if (inName(name)) named.push(s);
    else if (inText(text)) mentioned.push(s);
  }
  return { named, mentioned };
}

// ------------------------------------------------------------ 疾患と手術のつながり

/** 形を変えない見せ方の指定。状態が同じかを比べるときに無視する */
const LOOKS: ReadonlySet<string> = new Set<keyof SceneSpec>(["ghost", "overlays", "showResected", "tint", "heading", "toesUp", "backUp"]);

/** 手術前の状態が疾患の状態と同じではないが、その疾患に行う手術 (手術 → 疾患)。 */
const MORE_LINKS: Record<string, string[]> = {
  "index-pollicization": ["thumb-hypoplasia-blauth-classification"],
  "humeral-shaft-nailing": ["humeral-shaft-fracture"],
  "woodward-procedure": ["sprengel-deformity"],
  fess: ["lumbar-disc-herniation", "foraminal-disc-herniation", "lumbar-foraminal-stenosis"],
  med: ["cauda-equina-syndrome"],
  llif: ["degenerative-spondylolisthesis", "degenerative-scoliosis", "adjacent-segment-disease"],
  olif: ["degenerative-spondylolisthesis", "degenerative-scoliosis"],
  tlif: ["isthmic-spondylolisthesis", "lumbar-foraminal-stenosis"],
  alif: ["isthmic-spondylolisthesis"],
  "interspinous-spacer": ["lumbar-canal-stenosis"],
  "ais-psf": ["ais-lenke5", "ais-double-major"],
  "ankylosed-spine-long-fixation": ["ankylosed-spine-fracture", "ankylosing-spondylitis", "dish"],
  "corpectomy-expandable-cage": ["burst-fracture"],
  accf: ["cervical-myelopathy", "opll-segmental", "opll-circumscribed"],
  "laminoplasty-open-door": ["opll-continuous", "opll-mixed"],
  "laminoplasty-french-door": ["cervical-myelopathy", "opll-continuous"],
  "cervical-posterior-fusion": ["cervical-kyphosis"],
  "posterior-cervical-foraminotomy": ["cervical-disc-herniation"],
  "atlantoaxial-traction-reduction": ["atlantoaxial-rotatory-fixation"],
  "c1-c2-fusion": ["atlantoaxial-subluxation", "odontoid-classification"],
  "odontoid-screw": ["odontoid-classification"],
  "burst-fixation": ["thoracolumbar-ao-classification"],
  "distal-femur-plating": ["distal-femur-ao-classification"],
  "volar-plating": ["distal-radius-ao-classification"],
  "femoral-neck-screws": ["femoral-neck-fracture", "garden-classification", "pauwels-classification"],
  "intertrochanteric-nailing": ["trochanteric-ao-classification", "evans-jensen-classification"],
  "hip-hemiarthroplasty": ["garden-classification"],
  "femoral-neck-stress-fixation": ["femoral-neck-stress-tension", "femoral-neck-stress-compression"],
  "subtrochanteric-nailing": ["subtrochanteric-fracture"],
  "core-decompression": ["femoral-head-osteonecrosis"],
  "cam-osteoplasty": ["cam-morphology", "cam-impingement"],
  "perthes-varus-osteotomy": ["perthes-disease"],
  "femoral-head-fixation": ["femoral-head-fracture"],
  "hip-dislocation-reduction": ["femoral-head-fracture", "acetabular-posterior-wall-fracture"],
  "tibial-exchange-nailing": ["tibial-shaft-nonunion"],
  "tibial-bone-transport": ["tibial-shaft-nonunion"],
  "unicompartmental-knee-arthroplasty": ["knee-osteoarthritis", "knee-osteonecrosis"],
  "tubercle-ossicle-excision": ["osgood-schlatter"],
  "proximal-tibial-physeal-pinning": ["proximal-tibial-physeal-fracture", "salter-harris-classification"],
  "tibial-plateau-plating": ["schatzker-classification"],
  "tibial-tubercle-transfer": ["patellar-dislocation"],
  "knee-osteochondral-autograft": ["knee-osteochondritis-dissecans"],
  "pilon-fixation": ["pilon-fracture"],
  "tibiotalocalcaneal-arthrodesis": ["ankle-osteoarthritis", "charcot-foot", "talar-osteonecrosis"],
  "triple-arthrodesis": ["adult-flatfoot"],
  "talar-osteochondral-transplantation": ["talar-osteochondral-lesion"],
  "navicular-stress-fixation": ["navicular-stress-fracture"],
  latarjet: ["anterior-shoulder-dislocation", "bankart-lesion"],
  "lower-trapezius-transfer": ["massive-cuff-tear"],
  "proximal-humerus-plating": ["neer-classification"],
  "ankle-fixation": ["weber-classification"],
  "iliosacral-screw-fixation": ["denis-classification"],
  "lumbopelvic-fixation": ["denis-classification"],
  "distal-femoral-physeal-fixation": ["salter-harris-classification"],
  "coracoclavicular-fixation": ["rockwood-classification"],
  "talar-neck-fixation": ["hawkins-classification"],
  "syndesmotic-fixation": ["weber-classification"],
  "biceps-tenodesis": ["biceps-long-head-rupture", "slap-lesion"],
  "radial-head-arthroplasty": ["radial-head-fracture", "mason-classification"],
  "radial-head-fixation": ["mason-classification"],
  "capitellar-osteochondral-transplantation": ["capitellar-ocd"],
  "trapeziectomy-lrti": ["thumb-cmc-arthritis"],
  "proximal-row-carpectomy": ["snac-wrist", "kienbock-disease"],
  "total-wrist-arthroplasty": ["snac-wrist"],
  "total-wrist-arthrodesis": ["snac-wrist", "kienbock-disease"],
  "perilunate-fixation": ["perilunate-dislocation"],
  "phalanx-external-fixation": ["proximal-phalanx-fracture"],
  "thumb-mcp-closed-reduction": ["thumb-mcp-dislocation"],
  "pip-dorsal-dislocation-reduction": ["pip-fracture-dislocation"],
};

let links: Map<string, Set<string>> | null = null;

/** 疾患 ↔ 手術。手術前の状態が、疾患の状態 (後または途中の段階) と同じなら自動でつなぐ。 */
function getLinks(): Map<string, Set<string>> {
  if (links) return links;
  const key = (scene: SceneSpec) => {
    const own = Object.entries(scene).filter(([k, v]) => !LOOKS.has(k) && v !== undefined && !(Array.isArray(v) && !v.length));
    // 軟部組織を隠しただけの正常な骨は、どの症例とも同じになるのでつながない
    return own.some(([k]) => k !== "soft") || JSON.stringify(scene.soft ?? {}).length > 40 ? JSON.stringify(own.sort(([a], [b]) => (a < b ? -1 : 1))) : null;
  };
  const out = new Map<string, Set<string>>();
  const join = (a: string, b: string) => {
    for (const [x, y] of [[a, b], [b, a]]) out.set(x, (out.get(x) ?? new Set()).add(y));
  };
  const states = new Map<string, string[]>();
  for (const s of SCENARIOS) {
    if (s.category === "surgery") continue;
    for (const k of new Set([...(s.steps ?? []), s.after].map(key))) if (k) states.set(k, [...(states.get(k) ?? []), s.id]);
  }
  for (const s of SCENARIOS) {
    if (s.category !== "surgery") continue;
    const k = key(s.before);
    for (const id of [...((k && states.get(k)) || []), ...(MORE_LINKS[s.id] ?? [])]) join(s.id, id);
  }
  return (links = out);
}

/** For a disease or injury: the operations for it. For an operation: the diseases it treats, then other operations for the same diseases. */
export function relatedScenarios(id: string): Scenario[] {
  const map = getLinks();
  const own = [...(map.get(id) ?? [])];
  const operations = SCENARIO_BY_ID[id]?.category === "surgery" ? own.flatMap((d) => [...(map.get(d) ?? [])]) : [];
  return [...new Set([...own, ...operations])].filter((x) => x !== id).map((x) => SCENARIO_BY_ID[x]);
}
/** 手で足したつながり (テスト用) */
export const RELATED_BY_HAND = MORE_LINKS;
