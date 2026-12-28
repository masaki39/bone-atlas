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
/** 英式のつづりで打っても見つかるように、両方を米式にそろえる */
const BRITISH: [RegExp, string][] = [
  [/(tum|col|lab|neighb|fav)our/g, "$1or"],
  [/(cent|fib|met)re/g, "$1er"],
  [/haem/g, "hem"],
  [/oedem/g, "edem"],
  [/oesoph/g, "esoph"],
  [/anaem/g, "anem"],
  [/anaesth/g, "anesth"],
  [/paed/g, "ped"],
  [/ischaem/g, "ischem"],
  [/aemia/g, "emia"],
  [/manoeuvre/g, "maneuver"],
  [/paralys(e|ing)/g, "paralyz$1"],
  [/bevell/g, "bevel"],
  [/(bil|al|random|cauter|morsel)is(e|ing|ation)/g, "$1iz$2"],
];
const american = (s: string) => BRITISH.reduce((t, [from, to]) => t.replace(from, to), s);
/** 異体字と、よくある取り違え (右の字にそろえる) */
const KANJI: Record<string, string> = { 頚: "頸", 靭: "靱", 鉤: "鈎", 撓: "橈", 彎: "弯", 囊: "嚢", 剝: "剥", 搔: "掻" };
const normalize = (s: string) =>
  american(s.normalize("NFKC").toLowerCase()).replace(/[頚靭鉤撓彎囊剝搔]/g, (c) => KANJI[c]!).replace(/[\u3041-\u3096]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));

/** 略語・俗称 → 症例の名前に出てくる言葉 (どれかに合えばよい) */
export const SEARCH_ALIASES: [names: string[], means: string[]][] = [
  [["cwhto", "closed wedge", "closing wedge", "クローズドウェッジ"], ["closing-wedge"]],
  [["owhto", "opening wedge", "open wedge", "オープンウェッジ"], ["opening-wedge"]],
  [["external fixator", "external fixation", "ex-fix", "exfix", "ex fix"], ["創外固定"]],
  [["k wire", "kirschner", "kirschner wire", "キルシュナー鋼線"], ["鋼線固定"]],
  [["im nail", "imn", "intramedullary nail"], ["髄内釘"]],
  [["knock knees"], ["knock knee"]],
  [["前腕骨折", "forearm fracture"], ["前腕骨幹部骨折", "ガレアッツィ", "モンテジア"]],
  [["鎖骨骨折", "clavicle fracture"], ["鎖骨骨幹部骨折", "鎖骨遠位端骨折"]],
  [["骨盤骨折", "pelvic fracture"], ["骨盤輪損傷", "骨盤輪"]],
  [["腓骨神経麻痺", "peroneal nerve palsy"], ["総腓骨神経", "下垂足"]],
  [["脊髄腫瘍", "spinal cord tumor", "spinal tumor"], ["硬膜内髄外腫瘍", "神経鞘腫"]],
  [["マレット", "マレット指", "マレットフィンガー"], ["槌指"]],
  [["膝蓋骨プレート", "patella plate"], ["膝蓋骨骨折のプレート"]],
  [["hip disarticulation", "knee disarticulation", "股関節離断", "膝関節離断", "膝離断"], ["下肢切断の高さ"]],
  [["hemipelvectomy", "internal hemipelvectomy", "骨盤半截術", "内骨盤切除", "骨盤切除"], ["骨盤腫瘍の切除範囲"]],
  [["van ness", "van nes rotationplasty", "borggreve", "ローテーションプラスティ"], ["回転形成術"]],
  [["evans calcaneal", "evans osteotomy", "lateral column lengthening", "外側柱延長", "エバンス法"], ["踵骨の延長骨切り"]],
  [["interdigital neuroma", "趾間神経腫"], ["モートン病"]],
  [["distraction osteogenesis", "仮骨延長", "bone lengthening", "limb lengthening"], ["骨延長", "骨移送", "bone transport"]],
  [["外骨腫", "exostosis"], ["骨軟骨腫"]],
  [["手首の骨折", "wrist fracture", "broken wrist"], ["橈骨遠位端骨折"]],
  [["gastrocnemius recession", "strayer"], ["アキレス腱延長", "achilles tendon lengthening"]],
  [["magec", "magnetic rod"], ["growing-rods"]],
  [["滑膜嚢胞", "synovial cyst"], ["facet-cyst"]],
  [["遷延癒合", "delayed union"], ["偽関節"]],
  [["high ankle sprain", "脛腓靱帯損傷"], ["遠位脛腓関節"]],
  [["ストレス骨折", "stress fracture"], ["疲労骨折"]],
  [["非定型骨折", "atypical fracture"], ["非定型大腿骨骨折"]],
  [["pin palsy"], ["後骨間神経"]],
  [["踵骨棘", "heel spur"], ["足底腱膜炎"]],
  [["ulnar nerve palsy", "尺骨神経麻痺"], ["肘部管", "ギヨン管", "鷲手"]],
  [["sagittal imbalance", "腰曲がり", "flat back"], ["成人脊柱変形", "矢状面アライメント"]],
  [["claw hand", "clawhand", "鉤爪手", "かぎ爪手", "ulnar claw"], ["鷲手"]],
  [["anti-claw", "lasso"], ["ラッソ法"]],
  [["eosinophilic granuloma", "langerhans", "ランゲルハンス", "好酸球性肉芽腫"], ["扁平椎"]],
  [["隅角解離", "椎体隅角解離", "anterior schmorl"], ["椎体辺縁分離"]],
  [["breastbone fracture", "胸骨の骨折", "sternum fracture"], ["胸骨骨折"]],
  [["骨癒合", "bone healing", "bone union", "secondary healing", "indirect healing", "間接治癒", "二次性骨癒合", "callus", "仮骨"], ["骨折の治り方"]],
  [["primary healing", "primary bone healing", "一次性骨癒合", "cutting cone", "絶対的安定性", "absolute stability"], ["直接治癒"]],
  [["degloving", "closed degloving", "デグロービング", "剥脱損傷", "morel lavallee"], ["モレル・ラバレー病変"]],
  [["muscle strain", "muscle tear", "pulled muscle", "筋挫傷", "筋断裂", "calf strain", "ふくらはぎ"], ["肉離れ"]],
  [["patella baja", "patella infera", "膝蓋骨低位"], ["膝蓋骨の高さ", "伸展拘縮"]],
  [["patella alta", "膝蓋骨高位", "insall-salvati", "caton-deschamps", "caton"], ["膝蓋骨の高さ", "脛骨粗面の遠位"]],
  [["arthrofibrosis", "関節線維症"], ["伸展拘縮"]],
  [["growth arrest", "成長障害"], ["骨端線の早期閉鎖", "骨の橋"]],
  [["野球肩", "pitcher's shoulder"], ["リトルリーグ肩"]],
  [["ao分類", "ao classification", "ao/ota"], ["ao 分類", "ao/ota 分類"]],
  [["distal clavicle resection", "mumford", "鎖骨遠位端切除"], ["鎖骨外側端切除"]],
  [["mirels"], ["予防的", "femoral-metastasis"]],
  [["patellectomy", "distal pole of the patella", "膝蓋骨切除", "膝蓋骨下極骨折"], ["膝蓋骨部分切除術"]],
  [["chopart amputation", "lisfranc amputation", "partial foot amputation", "ショパール切断", "リスフラン切断", "足部切断"], ["足の切断の高さ"]],
  [["ray amputation", "指切断", "列切除"], ["指列切除"]],
  [["脊椎固定", "脊椎固定術", "spinal fusion", "spine fusion"], ["椎体間固定", "後方固定", "環軸椎後方固定"]],
  [["開放骨折", "open fracture"], ["gustilo", "脛骨骨幹部骨折の創外固定"]],
  [["primary arthrodesis", "primary fusion"], ["一次固定"]],
  [["percutaneous pinning", "ピンニング", "経皮ピンニング"], ["pinning"]],
  [["claw toe", "claw toes", "鉤爪趾", "クロウトゥ", "mallet toe", "槌趾", "マレット趾"], ["ハンマー趾"]],
  [["jumped facet", "perched facet", "locked facet"], ["椎間関節脱臼"]],
  [["march fracture", "行軍骨折"], ["中足骨の疲労骨折"]],
  [["skier thumb"], ["母指 mp 関節の尺側側副靱帯"]],
  [["winged scapula", "winging scapula"], ["翼状肩甲"]],
  [["popliteal cyst", "膝窩嚢腫", "膝窩嚢胞"], ["ベーカー嚢胞"]],
  [["multiligament", "multiligament knee injury", "複合靱帯損傷"], ["膝関節脱臼"]],
  [["sonk", "spontaneous osteonecrosis of the knee"], ["大腿骨顆部骨壊死"]],
  [["tibial spine", "tibial spine fracture"], ["顆間隆起"]],
  [["lunate dislocation", "月状骨脱臼"], ["月状骨周囲脱臼"]],
  [["hip labral tear", "labral tear hip"], ["大腿骨寛骨臼インピンジメント", "関節唇の縫合"]],
  [["apm", "半月板切除", "半月切除", "半月板切除術"], ["半月板部分切除"]],
  [["シンデスモーシス", "syndesmosis"], ["遠位脛腓関節"]],
  [["マイクロフラクチャー", "マイクロフラクチャ", "microfracture"], ["骨髄刺激"]],
  [["レンプリッサージュ", "レンプリサージ"], ["レンプリサージュ"]],
  [["下腿の腱移行", "drop foot", "ドロップフット"], ["下垂足"]],
  [["acetabuloplasty", "臼蓋縁切除"], ["寛骨臼の縁の切除"]],
  [["C1 osteosynthesis", "環椎骨接合"], ["C1 リング固定"]],
  [["retrograde nail", "逆行性髄内釘"], ["逆行性髄内釘"]],
  [["spanning plate", "bridge plate", "架橋プレート"], ["背側架橋プレート"]],
  [["scarf", "スカーフ"], ["スカーフ骨切り"]],
  [["bridging external fixator", "ligamentotaxis", "靱帯性整復", "手関節の創外固定"], ["橋渡し創外固定"]],
  [["opponensplasty", "対立再建", "母指対立", "カミッツ"], ["camitz"]],
  [["bimalleolar equivalent", "両果骨折相当", "三角靱帯損傷"], ["三角靱帯断裂"]],
  [["akin", "アキン"], ["エーキン骨切り"]],
  [["mat", "meniscal allograft"], ["半月板の同種移植"]],
  [["masquelet", "マスクレ", "マスケレ"], ["誘導膜"]],
  [["lapidus", "ラピダス", "tmt固定"], ["第1足根中足関節の固定"]],
  [["girdlestone", "ガードルストーン"], ["骨頭切除術"]],
  [["モザイクプラスティ", "モザイク", "mosaicplasty", "oats"], ["骨軟骨柱移植", "骨軟骨移植"]],
  [["脛骨結節移行", "脛骨粗面移行", "エルムスリー", "fulkerson"], ["脛骨粗面の移行"]],
  [["骨端線閉鎖術", "骨端線閉鎖", "エピフィジオデーシス"], ["骨端線の成長抑制"]],
  [["若年", "若年者", "若者"], ["若い人", "young"]],
  [["リバース", "リバースショルダー", "リバース型"], ["反転型"]],
  [["ガンマネイル", "ガンマ釘"], ["転子部骨折", "転子下骨折"]],
  [["ccs", "ハンソンピン", "ハンソン"], ["頸部骨折のスクリュー固定", "頸部骨折の整復とスクリュー固定"]],
  [["テンションバンド", "tension band", "tbw"], ["引き寄せ締結"]],
  [["デブリードマン", "デブリドマン", "debridement"], ["掻爬", "洗浄", "病巣切除"]],
  [["インプラント周囲骨折", "人工関節周囲骨折", "periprosthetic fracture"], ["ステム周囲骨折", "人工膝関節の上の骨折", "vancouver"]],
  [["pji", "人工関節感染", "人工関節周囲感染"], ["人工膝関節の感染"]],
  [["自家骨移植"], ["骨移植", "移植骨"]],
  [["pfj"], ["膝蓋大腿"]],
  [["鏡視下手術"], ["鏡視下", "関節鏡"]],
  [["arcr"], ["腱板修復"]],
  [["ラタジェ", "ラタルジェ", "ラタジェット"], ["烏口突起移行"]],
  [["ac separation", "ac joint separation", "shoulder separation"], ["肩鎖関節脱臼", "rockwood"]],
  [["gamekeeper", "gamekeepers thumb", "gamekeeper's thumb", "skiers thumb", "skier's thumb"], ["母指 mp 関節の尺側側副靱帯"]],
  [["cotton fracture"], ["三果骨折"]],
  [["背骨の曲がり"], ["側弯症", "後弯"]],
  [["膝の皿", "膝のお皿", "膝の皿の骨折"], ["膝蓋骨"]],
  [["cm関節症", "母指cm関節症"], ["cm 関節症"]],
  [["ガレアッチ", "ガレアッチ骨折"], ["ガレアッツィ"]],
  [["ジョーンズ骨折", "ジョーンズ"], ["jones", "第5中足骨基部骨折"]],
  [["ラミノ", "ラミノプラスティ", "laminoplasty"], ["椎弓形成"]],
  [["lif"], ["側方経路腰椎椎体間固定", "斜側方腰椎椎体間固定"]],
  [["fesn", "peld", "feld"], ["全内視鏡下椎間板摘出"]],
  [["変股症"], ["変形性股関節症"]],
  [["rao", "cpo"], ["寛骨臼周囲骨切り"]],
  [["股関節唇"], ["関節唇の縫合", "大腿骨寛骨臼インピンジメント"]],
  [["転移性骨腫瘍"], ["転移"]],
  [["化膿性関節炎"], ["化膿性股関節炎", "化膿性"]],
  [["小児骨折", "子どもの骨折", "子供の骨折"], ["小児の"]],
  [["tka", "tkr", "knee replacement"], ["人工膝関節全置換"]],
  [["uka", "ukr"], ["人工膝関節単顆"]],
  [["tha", "thr", "hip replacement"], ["人工股関節"]],
  [["bha"], ["人工骨頭"]],
  [["hip fracture"], ["大腿骨頸部骨折", "転子部骨折", "人工骨頭"]],
  [["tsa", "shoulder replacement"], ["人工肩関節"]],
  [["hto"], ["高位脛骨"]],
  [["orif", "open reduction internal fixation"], ["プレート固定", "スクリュー固定", "fixation"]],
  [["pfna", "gamma nail", "cmn"], ["転子部骨折", "転子下骨折"]],
  [["csm"], ["頸椎症性脊髄症"]],
  [["lss", "lcs"], ["脊柱管狭窄"]],
  [["scfe"], ["大腿骨頭すべり症"]],
  [["fai"], ["大腿骨寛骨臼インピンジメント"]],
  [["avn", "osteonecrosis"], ["壊死"]],
  [["onfh"], ["大腿骨頭壊死", "arco"]],
  [["ocd"], ["離断性骨軟骨炎"]],
  [["it band", "itb"], ["腸脛靱帯"]],
  [["腱鞘炎"], ["ドケルバン", "ばね指"]],
  [["五十肩", "四十肩"], ["凍結肩"]],
  [["肩腱板"], ["腱板"]],
  [["野球肘", "リトルリーグ肘"], ["上腕骨小頭の離断性骨軟骨炎", "肘の内側側副靱帯", "肘頭の疲労骨折"]],
  [["コーレス", "コーレス骨折", "colles", "colles fracture"], ["橈骨遠位端骨折"]],
  [["ジョーンズ"], ["jones"]],
  [["slipped disc", "sciatica", "坐骨神経痛"], ["腰椎椎間板ヘルニア"]],
  [["圧迫骨折"], ["椎体骨折", "圧迫骨折"]],
  [["compression fracture"], ["vertebral fracture", "椎体骨折"]],
  [["o脚", "bow leg"], ["内反膝"]],
  [["x脚", "knock knee"], ["外反膝"]],
  [["突き指"], ["槌指"]],
  [["骨延長", "仮骨延長"], ["骨延長", "骨移送"]],
  [["お皿"], ["膝蓋骨"]],
  [["crpp"], ["鋼線固定"]],
  [["imn"], ["髄内釘"]],
  [["lcp"], ["プレート固定"]],
  [["dfo"], ["大腿骨遠位骨切り"]],
  [["tto"], ["tibial-tubercle-transfer"]],
  [["lcl"], ["posterolateral-corner", "lateral-ankle-ligament"]],
  [["lcpd"], ["ペルテス"]],
  [["sufe"], ["大腿骨頭すべり症"]],
  [["cts"], ["手根管"]],
  [["rsa", "リバース型人工肩関節"], ["反転型人工肩関節"]],
  [["olf"], ["黄色靱帯骨化"]],
  [["ドケルバン"], ["ドケルバン", "first-compartment"]],
  [["bristow"], ["latarjet"]],
  [["discitis", "spondylitis"], ["spondylodiscitis", "脊椎炎"]],
  [["脊椎カリエス", "カリエス"], ["結核性脊椎炎"]],
  [["radiculopathy", "pinched nerve", "神経根症"], ["cervical disc herniation", "lumbar disc herniation", "foraminal"]],
  [["herniated disc", "ruptured disc", "ぎっくり腰"], ["椎間板ヘルニア"]],
  [["microdiscectomy"], ["ヘルニア摘出"]],
  [["spinal cord injury", "脊髄損傷"], ["脊髄損傷", "facet-dislocation", "thoracolumbar-fracture-dislocation"]],
  [["頸椎症"], ["頸椎症", "頸椎椎間板ヘルニア"]],
  [["頸髄症"], ["頸椎症性脊髄症"]],
  [["首下がり"], ["頸椎後弯"]],
  [["椎間板症"], ["椎間板変性", "modic"]],
  [["腰椎固定術"], ["plif", "tlif", "llif", "olif", "alif"]],
  [["頸椎前方固定"], ["acdf", "accf"]],
  [["osteoporosis", "骨粗鬆症"], ["骨粗鬆症", "脆弱性", "椎体骨折", "femoral neck fracture", "intertrochanteric", "distal radius fracture"]],
  [["infection", "感染"], ["感染", "骨髄炎", "化膿性", "結核", "膿"]],
  [["sprain", "ankle sprain", "捻挫", "足関節捻挫"], ["lateral ankle ligament"]],
  [["genu varum"], ["内反膝"]],
  [["genu valgum"], ["外反膝"]],
  [["pes cavus"], ["凹足"]],
  [["turf toe", "sesamoiditis"], ["母趾の種子骨", "内側種子骨"]],
  [["trochanteric bursitis"], ["中殿筋"]],
  [["shin splints", "シンスプリント"], ["anterior-tibial-stress"]],
  [["foot drop", "drop foot", "下垂足"], ["総腓骨神経"]],
  [["claw hand", "鷲手", "鉤爪指"], ["肘部管", "尺骨神経", "guyon"]],
  [["猿手"], ["手根管"]],
  [["heel pain"], ["足底腱膜", "踵骨の疲労", "アキレス腱付着部"]],
  [["heel spur", "足底筋膜炎"], ["足底腱膜"]],
  [["flat feet", "flat foot", "偏平足"], ["扁平足"]],
  [["club foot", "club feet"], ["先天性内反足"]],
  [["broken wrist"], ["橈骨遠位端骨折"]],
  [["broken hip"], ["大腿骨頸部骨折", "転子部骨折", "人工骨頭"]],
  [["greenstick fracture", "若木骨折"], ["pediatric-forearm"]],
  [["kneecap dislocation"], ["膝蓋骨脱臼"]],
  [["torn meniscus", "半月板損傷"], ["半月板断裂", "meniscal", "meniscus"]],
  [["tommy john"], ["肘の内側側副靱帯"]],
  [["panner"], ["capitellar-ocd"]],
  [["limb lengthening", "leg lengthening"], ["骨延長"]],
  [["肩関節周囲炎"], ["凍結肩"]],
  [["肩脱臼", "肩関節脱臼"], ["肩関節の前方脱臼", "肩関節の後方脱臼"]],
  [["反復性肩関節脱臼"], ["バンカート", "latarjet", "肩関節の前方脱臼"]],
  [["hill-sachs", "hill sachs"], ["hill–sachs"]],
  [["インピンジメント症候群", "肩峰下滑液包炎"], ["subacromial"]],
  [["石灰沈着"], ["石灰性腱炎"]],
  [["マレットフィンガー"], ["槌指"]],
  [["弾発指"], ["ばね指"]],
  [["デュプイトラン"], ["デュピュイトラン"]],
  [["母指cm"], ["母指 cm"]],
  [["スミス骨折"], ["smith"]],
  [["臼蓋形成不全"], ["寛骨臼形成不全"]],
  [["先天性股関節脱臼"], ["発育性股関節形成不全"]],
  [["関節ねずみ", "loose body"], ["遊離体", "離断性骨軟骨炎", "滑膜骨軟骨腫症"]],
  [["ベーカー嚢腫"], ["ベーカー嚢胞"]],
  [["下腿骨折"], ["脛骨骨幹部骨折", "下腿", "tibial plateau", "ピロン"]],
  [["距骨骨折"], ["距骨頸部骨折", "距骨体部骨折", "talar-lateral-process"]],
  [["中足骨骨折"], ["中足骨"]],
  [["中手骨骨折"], ["中手骨"]],
  [["指骨骨折"], ["基節骨骨折", "槌指", "phalanx"]],
  [["腰椎すべり症"], ["すべり症 (l"]],
  [["cervical spondylosis"], ["cervical spondylotic", "cervical disc herniation"]],
  [["bunion", "hallux abducto valgus"], ["外反母趾"]],
  [["gout", "痛風"], ["痛風"]],
  [["calcaneus"], ["calcaneal", "踵骨"]],
  [["acetabulum"], ["acetabular", "寛骨臼"]],
  [["meniscus"], ["meniscus", "meniscal"]],
  [["avascular necrosis", "aseptic necrosis"], ["壊死"]],
  [["patellar instability", "patella dislocation"], ["膝蓋骨脱臼", "patellar dislocation", "mpfl"]],
  [["ac joint separation", "shoulder separation"], ["肩鎖関節脱臼"]],
  [["spinal metastasis", "spine metastasis", "spinal metastases"], ["転移性脊椎腫瘍", "vertebral metastasis", "separation-surgery"]],
  [["大腿骨近位部骨折"], ["大腿骨頸部骨折", "転子部骨折", "人工骨頭"]],
  [["脊椎圧迫骨折", "胸腰椎圧迫骨折", "椎体圧迫骨折", "腰椎圧迫骨折"], ["椎体骨折", "圧迫骨折 ("]],
  [["脛骨近位端骨折"], ["脛骨高原骨折", "脛骨近位の骨折"]],
  [["足関節果部骨折", "足関節骨折"], ["足関節骨折", "ankle fracture", "ankle-fixation", "果骨折", "三果"]],
  [["掌側ロッキングプレート", "掌側プレート"], ["volar-plating"]],
  [["skier's thumb", "gamekeeper's thumb"], ["thumb-ucl"]],
  [["人工膝関節置換術", "人工膝関節"], ["人工膝関節全置換", "人工膝関節単顆", "人工膝関節"]],
  [["脊椎固定術"], ["plif", "tlif", "llif", "olif", "alif", "acdf", "long-fusion", "posterior-fusion"]],
  [["骨接合術"], ["プレート固定", "スクリュー固定", "髄内釘", "鋼線固定"]],
  [["femur"], ["femur", "femoral"]],
  [["tibia"], ["tibia", "tibial"]],
  [["fibula"], ["fibula", "fibular"]],
  [["humerus"], ["humerus", "humeral"]],
  [["patella"], ["patella", "patellar"]],
  [["ulna"], ["ulna", "ulnar"]],
  [["sacrum"], ["sacrum", "sacral"]],
  [["pelvis"], ["pelvis", "pelvic"]],
  // 日ごろの言葉
  [["足首"], ["足関節", "果骨折"]],
  [["手首"], ["手関節", "橈骨遠位", "手根", "舟状骨骨折"]],
  [["かかと", "heel"], ["踵骨"]],
  [["すね", "shin"], ["脛骨"]],
  [["太もも", "太腿", "thigh"], ["大腿骨"]],
  [["つま先", "足の指", "toe"], ["趾", "中足骨"]],
  [["手の指", "finger"], ["基節骨", "槌指", "中手骨", "phalanx", "finger", "pip 関節"]],
  [["二の腕"], ["上腕骨"]],
  [["背骨"], ["椎", "脊柱", "側弯", "後弯"]],
  [["猫背", "hunchback"], ["後弯", "scheuermann"]],
  [["curved spine", "背骨が曲がる", "cobb angle", "cobb 角", "コブ角"], ["側弯"]],
  [["broken neck"], ["歯突起骨折", "環椎破裂骨折", "hangman", "cervical-teardrop", "gehweiler"]],
  [["broken knee"], ["脛骨高原骨折", "膝蓋骨骨折", "distal femur fracture"]],
  [["broken"], ["fracture"]],
  [["dislocated"], ["dislocation"]],
  [["collarbone"], ["鎖骨"]],
  [["leg"], ["leg", "脛骨", "下腿"]],
  [["arm"], ["arm", "上腕骨", "前腕"]],
  [["replacement"], ["replacement", "arthroplasty"]],
  [["arthritis"], ["arthritis", "osteoarthritis", "arthropathy"]],
  [["growth plate"], ["physeal", "epiphysi", "salter-harris", "guided-growth"]],
  [["骨粗しょう症"], ["脆弱性", "椎体骨折"]],
  [["感染症"], ["感染", "骨髄炎", "化膿性", "結核", "膿"]],
  [["bone cancer"], ["骨肉腫", "骨転移", "vertebral metastasis"]],
  [["swimmer's shoulder"], ["subacromial"]],
  [["rib fracture", "broken rib", "肋骨骨折"], ["flail-chest", "rib-plating"]],
  [["spinal decompression", "除圧術"], ["除圧", "椎弓切除", "laminectomy", "laminoplasty", "foraminotomy"]],
  [["k-wire", "kirschner wire", "キルシュナー鋼線"], ["鋼線"]],
  [["locking plate", "ロッキングプレート"], ["プレート固定"]],
  [["sliding hip screw", "dynamic hip screw", "dhs", "chs", "スライディングヒップスクリュー"], ["転子部骨折"]],
  [["sagittal balance", "sva"], ["global-alignment", "flatback"]],
  [["pelvic incidence"], ["pelvic-tilt", "roussouly"]],
  // ほかの語の頭と重なる略語 (語の全体で合わせる)
  [["med"], ["microendoscopic"]],
  [["mel"], ["ulbd"]],
  [["spo"], ["ponte"]],
  [["tea"], ["total-elbow"]],
  [["tar", "taa"], ["total-ankle"]],
  [["adr", "tdr"], ["人工椎間板"]],
  [["plc"], ["posterolateral-corner"]],
  [["mowhto"], ["高位脛骨"]],
  [["rtsa"], ["反転型人工肩関節"]],
  [["rcr"], ["rotator-cuff-repair"]],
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

/** 部位を指す言葉。名前に出てこなくても、その部位の症例に合わせる */
const REGION_WORDS: [words: string, regions: ScenarioRegion[]][] = [
  ["首 頸 頸部 頸椎 neck cervical", ["cervical"]],
  ["腰 腰部 腰椎 lumbar", ["lumbar"]],
  ["背中 胸椎 thoracic", ["thoracic"]],
  ["背骨 脊椎 脊柱 spine spinal back", ["cervical", "thoracic", "lumbar", "global"]],
  ["骨盤 お尻 pelvis pelvic", ["pelvis"]],
  ["股関節 太もも 大腿 hip thigh", ["hip"]],
  ["膝 下腿 すね knee leg shin", ["knee"]],
  ["足 足首 足関節 足部 foot ankle", ["ankle"]],
  ["肩 上腕 二の腕 shoulder arm", ["shoulder"]],
  ["肘 elbow", ["elbow"]],
  ["手 手首 指 前腕 手関節 hand wrist finger forearm", ["wrist"]],
];
const OPERATION = ["手術", "術式", "surgery", "operation", "surgical"].map(normalize);
const FRACTURES = ["骨折", "fracture", "broken"].map(normalize);

/** 「脊柱管狭窄の手術」「側弯 手術」: 病気の名前だけで探し、その手術と、名前に合う手術を出す。「膝の手術」のような部位だけのものは `byRegion` に任せる */
function forOperation(query: string): { named: Scenario[]; mentioned: Scenario[]; close: Scenario[] } | undefined {
  const m = OPERATION.map((w) => new RegExp(latin.test(w) ? `^(.+?)(?: )${w}$` : `^(.+?)(?:の|ノ| )?${w}$`).exec(query)?.[1]?.trim()).find(Boolean);
  if (!m || m.split(" ").every((w) => REGION_WORDS.some(([list]) => list.split(" ").some((x) => normalize(x) === w)))) return undefined;
  const { named, mentioned } = searchScenarios(m);
  const found = [...new Set([...named.filter((s) => s.category === "surgery"), ...named.filter((s) => s.category !== "surgery").flatMap((s) => relatedScenarios(s.id).filter((r) => r.category === "surgery"))])];
  if (!found.length) return undefined;
  return { named: found, mentioned: [...named, ...mentioned].filter((s) => !found.includes(s)), close: [] };
}

/** 名前に合わないときの 2 回目: 「膝の手術」「足首の骨折」を、部位と種類からも探す */
function byRegion(query: string): Scenario[] {
  const words = normalize(query).replace(/ノ/g, " ").split(/\s+/).filter((w) => w && (OPERATION.includes(w) || !FILLER.has(w)));
  if (words.length < 2) return [];
  const tests = words.map((w) => {
    if (OPERATION.includes(w)) return (s: Scenario) => (s.category === "surgery" ? 1 : 0);
    const any = ALIASES.filter((a) => a.name === w).flatMap((a) => a.any);
    const inName = (any.length ? any : [w]).map((x) => matcher(x, false));
    const regions = REGION_WORDS.filter(([list]) => list.split(" ").some((x) => normalize(x) === w)).flatMap(([, r]) => r);
    const fracture = FRACTURES.includes(w);
    return (s: Scenario, name: string) => (fracture && s.category === "surgery" ? 0 : inName.some((f) => f(name)) ? 2 : regions.includes(s.region) ? 1 : 0);
  });
  // 名前にも出てくるものを先にする
  return getIndex()
    .map(({ s, name }) => ({ s, hits: tests.map((f) => f(s, name)) }))
    .filter(({ hits }) => hits.every(Boolean))
    .map(({ s, hits }) => ({ s, sum: hits.reduce<number>((a, b) => a + b, 0) }))
    .sort((a, b) => b.sum - a.sum)
    .map(({ s }) => s);
}

/** 語の重なりを見るための切れ端: 英字は語、日本語は 2 文字ずつ (空白がないので語に分けられない) */
const pieces = (s: string): string[] =>
  (s.match(/[a-z0-9]+|[^\x00-\x7f\s・、。]+/g) ?? []).flatMap((w) => (/^[a-z0-9]/.test(w) || w.length < 2 ? [w.replace(/^([a-z]{3,}?)(ing|s)$/, "$1")] : Array.from({ length: w.length - 1 }, (_, i) => w.slice(i, i + 2))));

/** 文で書かれたときの、手がかりにならない語 */
const FILLER = new Set("a an and the of for to in on with without how what is are do does i my fix show about picture image slide case surgery operation surgical treatment 手術 治療".split(" "));

/** 名前の切れ端と、それが入る症例の数 */
let names: { of: { s: Scenario; own: Set<string> }[]; count: Map<string, number> } | null = null;
function getNames() {
  if (names) return names;
  const of = SCENARIOS.map((s) => ({ s, own: new Set(pieces(normalize([s.id, s.text.en.name, s.text.ja.name].join("\n")))) }));
  const count = new Map<string, number>();
  for (const { own } of of) for (const p of own) count.set(p, (count.get(p) ?? 0) + 1);
  return (names = { of, count });
}

/**
 * 名前がすべての語には合わないときの、近い症例。語の切れ端の重なりを、珍しいものほど重く数える
 * (「前十字靱帯損傷」→ 前十字靱帯断裂、「PLIF for spondylolisthesis」→ PLIF)。略語・俗称は、指すものの名前と重なればよい。
 */
function closest(terms: { any: string[] }[], limit = 8): Scenario[] {
  const { of, count } = getNames();
  const weight = (p: string) => Math.log(SCENARIOS.length / (count.get(p) ?? 1));
  const wanted = terms.filter(({ any }) => !FILLER.has(any[0])).map(({ any }) => any.map((x) => [...new Set(pieces(x))]).filter((x) => x.length));
  const best = (own: Set<string>, any: string[][]) => {
    let [hit, all] = [0, Math.max(...any.map((x) => x.reduce((n, p) => n + weight(p), 0)))];
    for (const x of any) {
      const w = x.reduce((n, p) => n + weight(p), 0);
      const h = x.reduce((n, p) => n + (own.has(p) ? weight(p) : 0), 0);
      if (w && h / w > hit / all) [hit, all] = [h, w];
    }
    return [hit, all];
  };
  const near = of
    .map(({ s, own }) => {
      const sum = wanted.filter((x) => x.length).map((any) => best(own, any)).reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]);
      return { s, score: sum[1] ? sum[0] / sum[1] - own.size / 1000 : 0 };
    })
    .filter(({ score }) => score > 0.35)
    .sort((a, b) => b.score - a.score);
  // いちばん近いものから大きく離れるものは、たまたま同じ語があるだけ
  return near.filter(({ score }) => score > near[0].score * 0.6).slice(0, limit).map(({ s }) => s);
}

let index: { s: Scenario; name: string; text: string }[] | null = null;
const getIndex = () =>
  (index ??= SCENARIOS.map((s) => ({
    s,
    name: normalize([s.id, s.text.en.name, s.text.ja.name].join("\n")),
    text: normalize([s.id, ...Object.values(s.text).flatMap((x) => [x.name, x.summary, ...x.points])].join("\n")),
  })));

/** Scenarios that contain every word of the query (English or Japanese; common abbreviations and lay terms are understood). `named`: every word is in the name. `mentioned`: the rest, found in the summary or key points. `close`: only when no name matches, the cases whose names share the most with the query, best first, or the cases of a region ("knee surgery"). They may also be in `mentioned`. */
export function searchScenarios(query: string): { named: Scenario[]; mentioned: Scenario[]; close: Scenario[] } {
  let rest = normalize(query).trim().replace(/\s+/g, " ");
  const operations = forOperation(rest);
  if (operations) return operations;
  if (!rest) return { named: [...SCENARIOS], mentioned: [], close: [] };
  const terms: { any: string[]; alias?: boolean }[] = [];
  for (const { name, any } of ALIASES) {
    // 言い換えは、空白で区切られたひとまとまりの語としてあるときだけ使う
    const at = ` ${rest} `.indexOf(` ${name} `);
    if (at < 0) continue;
    terms.push({ any, alias: true });
    rest = `${rest.slice(0, at)} ${rest.slice(at + name.length)}`.trim().replace(/\s+/g, " ");
  }
  terms.push(...rest.split(" ").filter(Boolean).map((w) => ({ any: [w] })));
  const hits = (short: boolean) => {
    // 略語そのもの (先頭) は、名前でも語の全体で合わせる (fai が failure に合わないように)
    const tests = terms.map(({ any, alias }) => any.map((w, i) => matcher(w, short || (!!alias && i === 0))));
    return (text: string) => tests.every((any) => any.some((f) => f(text)));
  };
  const [inName, inText] = [hits(false), hits(true)];
  const named: Scenario[] = [];
  const mentioned: Scenario[] = [];
  for (const { s, name, text } of getIndex()) {
    if (inName(name)) named.push(s);
    else if (inText(text)) mentioned.push(s);
  }
  if (named.length) return { named, mentioned, close: [] };
  const region = byRegion(query);
  return { named, mentioned, close: region.length > 8 ? region : [...new Set([...region, ...closest(terms)])] };
}

// ------------------------------------------------------------ 疾患と手術のつながり

/** 形を変えない見せ方の指定。状態が同じかを比べるときに無視する */
const LOOKS: ReadonlySet<string> = new Set<keyof SceneSpec>(["ghost", "overlays", "showResected", "tint", "heading", "toesUp", "backUp"]);

/** 手術前の状態が疾患の状態と同じではないが、その疾患に行う手術 (手術 → 疾患)。 */
const MORE_LINKS: Record<string, string[]> = {
  "direct-bone-healing": ["fracture-healing"],
  "femoral-shaft-nailing": ["fracture-healing"],
  "subtalar-arthroereisis": ["pediatric-flatfoot"],
  "hallux-mtp-arthrodesis": ["hallux-varus"],
  "supracondylar-pinning": ["floating-elbow"],
  laminotomy: ["lumbar-canal-stenosis-axial"],
  ulbd: ["lumbar-canal-stenosis-axial"],
  "lumbar-laminectomy": ["lumbar-canal-stenosis-axial", "spinal-epidural-abscess"],
  bkp: ["ovf-types"],
  "filum-section": ["tethered-cord"],
  "occipitocervical-fusion": ["occipital-condyle-fracture"],
  acdf: ["facet-dislocation"],
  "triangular-osteosynthesis": ["vertical-shear-pelvic-injury"],
  "total-hip-arthroplasty": ["femoral-head-insufficiency-fracture"],
  "rickets-guided-growth": ["rickets-bow-legs"],
  "segond-fixation-acl-reconstruction": ["segond-fracture"],
  "pcl-avulsion-screw-fixation": ["pcl-avulsion-fracture"],
  "macrodactyly-ray-resection": ["macrodactyly"],
  "hip-arthrodesis": ["hip-osteoarthritis"],
  "hip-resurfacing": ["hip-osteoarthritis"],
  "halo-vest": ["jefferson-fracture", "odontoid-fracture", "hangman-fracture"],
  "acetabular-rim-trimming": ["pincer-morphology"],
  "pronator-release": ["anterior-interosseous-palsy"],
  "superficialis-sling": ["swan-neck-deformity"],
  "central-slip-repair": ["boutonniere-deformity"],
  "thoracic-transfacet-discectomy": ["thoracic-disc-herniation"],
  "triplane-fixation": ["triplane-fracture"],
  "hangman-acdf": ["hangman-fracture", "hangman-classification"],
  "pyogenic-spondylodiscitis-fusion": ["pyogenic-spondylodiscitis"],
  "index-pollicization": ["thumb-hypoplasia-blauth-classification"],
  "humeral-shaft-nailing": ["humeral-shaft-fracture"],
  "woodward-procedure": ["sprengel-deformity"],
  fess: ["lumbar-disc-herniation", "foraminal-disc-herniation", "extraforaminal-disc-herniation", "lumbar-foraminal-stenosis"],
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
  "laminoplasty-open-door": ["opll-continuous", "opll-mixed", "central-cord-injury"],
  "laminoplasty-french-door": ["cervical-myelopathy", "opll-continuous"],
  "cervical-posterior-fusion": ["cervical-kyphosis", "facet-dislocation"],
  "posterior-cervical-foraminotomy": ["cervical-disc-herniation"],
  "atlantoaxial-traction-reduction": ["atlantoaxial-rotatory-fixation"],
  "c1-c2-fusion": ["atlantoaxial-subluxation", "odontoid-classification"],
  "odontoid-screw": ["odontoid-classification"],
  "burst-fixation": ["thoracolumbar-ao-classification"],
  "distal-femur-plating": ["distal-femur-ao-classification"],
  "volar-plating": ["distal-radius-ao-classification", "smith-fracture"],
  "femoral-neck-screws": ["femoral-neck-fracture", "garden-classification", "pauwels-classification"],
  "distal-chevron-osteotomy": ["hallux-valgus", "hallux-valgus-classification"],
  "distal-clavicle-plating": ["neer-distal-clavicle-classification"],
  "sliding-hip-screw": ["intertrochanteric-fracture", "trochanteric-ao-classification", "evans-jensen-classification"],
  "intertrochanteric-nailing": ["trochanteric-ao-classification", "evans-jensen-classification"],
  "hip-hemiarthroplasty": ["garden-classification"],
  "femoral-neck-reduction-fixation": ["femoral-neck-fracture", "garden-classification", "pauwels-classification"],
  "neck-fracture-hip-arthroplasty": ["femoral-neck-fracture", "garden-classification"],
  "femoral-neck-stress-fixation": ["femoral-neck-stress-tension", "femoral-neck-stress-compression"],
  "subtrochanteric-nailing": ["subtrochanteric-fracture"],
  "core-decompression": ["femoral-head-osteonecrosis"],
  "cam-osteoplasty": ["cam-morphology", "cam-impingement"],
  "perthes-varus-osteotomy": ["perthes-disease"],
  "femoral-head-fixation": ["femoral-head-fracture"],
  "hip-dislocation-reduction": ["femoral-head-fracture", "acetabular-posterior-wall-fracture"],
  "tibial-exchange-nailing": ["tibial-shaft-nonunion"],
  "tibial-bone-transport": ["tibial-shaft-nonunion"],
  "remplissage": ["anterior-shoulder-dislocation"],
  "olecranon-plating": ["olecranon-fracture", "mayo-olecranon-classification"],
  "tibialis-posterior-transfer": ["common-peroneal-neuropathy"],
  "tibial-induced-membrane": ["tibial-shaft-nonunion"],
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
  "proximal-humerus-reverse-arthroplasty": ["neer-classification", "proximal-humerus-fracture"],
  "partial-meniscectomy": ["meniscal-tear-patterns", "meniscal-tear"],
  "ankle-fixation": ["weber-classification"],
  "iliosacral-screw-fixation": ["denis-classification", "vertical-shear-pelvic-injury"],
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
  "proximal-row-carpectomy": ["snac-wrist", "kienbock-disease", "preiser-disease"],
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
/** 分類 → それを使う疾患・外傷・手術。どの症例とも決めきれない分類は書かない */
const CLASSIFIES: Record<string, string[]> = {
  "patella-height": ["tubercle-distalization", "tibial-tubercle-transfer", "patellar-tendon-rupture", "knee-extension-contracture"],
  "genant-classification": ["ovf-wedge", "ovf-types", "vertebral-nonunion"],
  "pfirrmann-classification": ["lumbar-disc-herniation", "lumbar-canal-stenosis"],
  "modic-classification": ["lumbar-disc-herniation"],
  "thoracolumbar-ao-classification": ["burst-fracture", "chance-fracture", "thoracolumbar-fracture-dislocation"],
  "wiltse-classification": ["degenerative-spondylolisthesis", "isthmic-spondylolisthesis", "high-grade-spondylolisthesis", "lumbar-spondylolysis"],
  "meyerding-classification": ["degenerative-spondylolisthesis", "isthmic-spondylolisthesis", "high-grade-spondylolisthesis"],
  "roussouly-classification": ["flatback"],
  "nash-moe-classification": ["ais-lenke1", "ais-lenke5", "ais-double-major", "degenerative-scoliosis"],
  "lenke-classification": ["ais-lenke1", "ais-lenke5", "ais-double-major"],
  "castellvi-classification": ["lumbosacral-transitional-vertebra"],
  "lee-foraminal-classification": ["lumbar-foraminal-stenosis", "foraminal-disc-herniation"],
  "bilsky-classification": ["vertebral-metastasis"],
  "campanacci-classification": ["giant-cell-tumor"],
  "enneking-margin-classification": ["distal-femoral-osteosarcoma", "distal-femoral-tumor-resection", "giant-cell-tumor-curettage"],
  "enneking-stage-classification": ["distal-femoral-osteosarcoma"],
  "foot-amputation-levels": ["transmetatarsal-amputation"],
  "lower-limb-amputation-levels": ["transtibial-amputation", "transfemoral-amputation"],
  "pelvic-resection-classification": ["sacral-chordoma"],
  "bone-tumor-sites": ["chondroblastoma", "giant-cell-tumor", "distal-femoral-osteosarcoma", "aneurysmal-bone-cyst", "simple-bone-cyst", "ewing-sarcoma"],
  "lesser-toe-deformities": ["hammertoe"],
  "muscle-strain-grades": ["tennis-leg"],
  "lodwick-classification": ["distal-femoral-osteosarcoma", "giant-cell-tumor"],
  "disc-herniation-types": ["lumbar-disc-herniation", "foraminal-disc-herniation", "extraforaminal-disc-herniation"],
  "schizas-classification": ["lumbar-canal-stenosis", "lumbar-canal-stenosis-axial"],
  "risser-classification": ["ais-lenke1", "ais-lenke5", "ais-double-major"],
  "denis-classification": ["sacral-fracture", "spinopelvic-dissociation"],
  "tile-classification": ["open-book-pelvic-injury", "vertical-shear-pelvic-injury"],
  "young-burgess-classification": ["open-book-pelvic-injury", "vertical-shear-pelvic-injury", "crescent-fracture"],
  "letournel-classification": ["acetabular-posterior-wall-fracture", "both-column-acetabular-fracture", "transverse-acetabular-fracture", "t-type-acetabular-fracture", "acetabular-acpht-fracture"],
  "thompson-epstein-classification": ["acetabular-posterior-wall-fracture", "femoral-head-fracture"],
  "roy-camille-classification": ["spinopelvic-dissociation", "fragility-h-fracture"],
  "evans-jensen-classification": ["intertrochanteric-fracture"],
  "trochanteric-ao-classification": ["intertrochanteric-fracture"],
  "pauwels-classification": ["femoral-neck-fracture"],
  "garden-classification": ["femoral-neck-fracture"],
  "seinsheimer-classification": ["subtrochanteric-fracture"],
  "ao-32-classification": ["femoral-shaft-fracture"],
  "winquist-hansen-classification": ["femoral-shaft-fracture"],
  "tonnis-classification": ["hip-osteoarthritis", "acetabular-dysplasia"],
  "arco-classification": ["femoral-head-osteonecrosis"],
  "crowe-classification": ["developmental-hip-dislocation", "acetabular-dysplasia"],
  "ihdi-classification": ["developmental-hip-dislocation"],
  "graf-classification": ["developmental-hip-dislocation"],
  "bayne-klug-classification": ["radial-club-hand"],
  "lamont-classification": ["blount-disease"],
  "tonnis-ddh-classification": ["developmental-hip-dislocation"],
  "delbet-classification": ["femoral-neck-fracture"],
  "catterall-classification": ["perthes-disease"],
  "salter-thompson-classification": ["perthes-disease"],
  "torg-classification": ["jones-fracture"],
  "waldenstrom-classification": ["perthes-disease"],
  "herring-classification": ["perthes-disease"],
  "stulberg-classification": ["perthes-disease"],
  "vancouver-classification": ["periprosthetic-hip-fracture"],
  "pipkin-classification": ["femoral-head-fracture"],
  "fraser-classification": ["femoral-shaft-fracture", "tibial-shaft-fracture"],
  "ao-42-classification": ["tibial-shaft-fracture"],
  "gustilo-classification": ["tibial-shaft-fracture"],
  "kellgren-lawrence-classification": ["knee-osteoarthritis"],
  "ahlback-classification": ["knee-osteoarthritis"],
  "ao-41-classification": ["tibial-plateau-fracture"],
  "schatzker-classification": ["tibial-plateau-fracture"],
  "ao-34-classification": ["patella-fracture"],
  "salter-harris-classification": ["distal-femoral-physeal-fracture", "proximal-tibial-physeal-fracture"],
  "ogden-tubercle-classification": ["tibial-tubercle-avulsion"],
  "distal-femur-ao-classification": ["distal-femur-fracture", "hoffa-fracture"],
  "meyers-mckeever-classification": ["tibial-eminence-fracture"],
  "schenck-classification": ["knee-dislocation"],
  "su-classification": ["periprosthetic-knee-fracture"],
  "lewis-rorabeck-classification": ["periprosthetic-knee-fracture"],
  "icrs-classification": ["knee-osteochondritis-dissecans"],
  "letenneur-classification": ["hoffa-fracture"],
  "dejour-classification": ["trochlear-dysplasia", "patellar-dislocation"],
  "cierny-mader-classification": ["brodie-abscess"],
  "weber-classification": ["ankle-fracture", "deltoid-ligament-injury", "trimalleolar-fracture", "maisonneuve-fracture"],
  "haraguchi-classification": ["trimalleolar-fracture"],
  "lauge-hansen-classification": ["ankle-fracture", "deltoid-ligament-injury", "trimalleolar-fracture", "maisonneuve-fracture"],
  "ao-43-classification": ["pilon-fracture"],
  "ruedi-allgower-classification": ["pilon-fracture"],
  "essex-lopresti-classification": ["calcaneal-fracture"],
  "sanders-classification": ["calcaneal-fracture"],
  "hallux-valgus-classification": ["hallux-valgus"],
  "takakura-classification": ["ankle-osteoarthritis"],
  "johnson-strom-classification": ["adult-flatfoot"],
  "brodsky-classification": ["charcot-foot"],
  "eichenholtz-classification": ["charcot-foot"],
  "lawrence-botte-classification": ["jones-fracture"],
  "myerson-classification": ["lisfranc-injury"],
  "hawkins-classification": ["talar-neck-fracture"],
  "berndt-harty-classification": ["talar-osteochondral-lesion"],
  "coughlin-shurnas-classification": ["hallux-rigidus"],
  "sangeorzan-classification": ["navicular-body-fracture"],
  "neer-classification": ["proximal-humerus-fracture"],
  "mutch-classification": ["greater-tuberosity-fracture"],
  "ao-12-classification": ["humeral-shaft-fracture"],
  "allman-classification": ["clavicle-fracture"],
  "robinson-clavicle-classification": ["clavicle-fracture"],
  "neer-distal-clavicle-classification": ["clavicle-fracture"],
  "ideberg-classification": ["glenoid-fracture"],
  "hamada-classification": ["cuff-tear-arthropathy", "massive-cuff-tear"],
  "samilson-prieto-classification": ["shoulder-osteoarthritis"],
  "walch-classification": ["shoulder-osteoarthritis"],
  "rockwood-classification": ["ac-joint-dislocation"],
  "goutallier-classification": ["rotator-cuff-tear", "massive-cuff-tear"],
  "ellman-classification": ["rotator-cuff-tear"],
  "patte-classification": ["rotator-cuff-tear", "massive-cuff-tear"],
  "snyder-classification": ["slap-lesion"],
  "cervical-rib-gruber-classification": ["thoracic-outlet-syndrome"],
  "bigliani-classification": ["subacromial-impingement"],
  "mayo-olecranon-classification": ["olecranon-fracture"],
  "distal-humerus-ao-classification": ["distal-humerus-fracture"],
  "gartland-classification": ["supracondylar-fracture"],
  "milch-classification": ["lateral-condyle-fracture"],
  "jakob-classification": ["lateral-condyle-fracture"],
  "mason-classification": ["radial-head-fracture"],
  "judet-radial-neck-classification": ["pediatric-radial-neck-fracture"],
  "odriscoll-classification": ["terrible-triad"],
  "regan-morrey-classification": ["terrible-triad"],
  "monteggia-bado-classification": ["monteggia-fracture"],
  "bryan-morrey-classification": ["capitellar-fracture"],
  "dubberley-classification": ["capitellar-fracture"],
  "crawford-classification": ["congenital-tibial-pseudarthrosis"],
  "ao-22-classification": ["forearm-shaft-fracture"],
  "fernandez-classification": ["distal-radius-fracture", "smith-fracture", "radial-styloid-fracture", "volar-barton-fracture"],
  "frykman-classification": ["distal-radius-fracture"],
  "distal-radius-ao-classification": ["distal-radius-fracture", "radial-styloid-fracture", "volar-barton-fracture"],
  "herbert-classification": ["scaphoid-fracture", "scaphoid-nonunion"],
  "thumb-polydactyly-wassel-classification": ["thumb-polydactyly"],
  "nalebuff-thumb-classification": ["rheumatoid-hand"],
  "eaton-classification": ["thumb-cmc-arthritis"],
  "lichtman-classification": ["kienbock-disease"],
  "watson-slac-classification": ["scapholunate-dissociation", "snac-wrist"],
  "mayfield-classification": ["perilunate-dislocation", "scapholunate-dissociation", "lunotriquetral-dissociation"],
  "palmer-classification": ["tfcc-tear", "ulnar-impaction-syndrome"],
  "leddy-packer-classification": ["fdp-avulsion"],
  "nalebuff-swan-neck-classification": ["swan-neck-deformity", "rheumatoid-hand"],
  "nalebuff-boutonniere-classification": ["boutonniere-deformity", "rheumatoid-hand"],
  "doyle-mallet-classification": ["mallet-finger"],
  "wehbe-schneider-classification": ["mallet-finger"],
  "habermeyer-classification": ["subscapularis-tear"],
  "odontoid-classification": ["odontoid-fracture"],
  "hangman-classification": ["hangman-fracture"],
  "gehweiler-classification": ["jefferson-fracture"],
  "cervical-facet-classification": ["facet-dislocation"],
  "fielding-hawkins-classification": ["atlantoaxial-rotatory-fixation"],
  "occipital-condyle-classification": ["occipital-condyle-fracture"],
  "klippel-feil-classification": ["klippel-feil-adjacent-segment"],
  "dorr-classification": ["total-hip-arthroplasty"],
  "slip-angle-classification": ["slipped-epiphysis"],
  "kuwada-classification": ["achilles-tendon-rupture"],
  "lafosse-classification": ["subscapularis-tear"],
  "watanabe-classification": ["discoid-meniscus"],
  "meniscal-tear-patterns": ["meniscal-tear", "meniscus-root-tear"],
  "gertzbein-robbins-classification": ["pedicle-screw-breach"],
};

export interface ClassificationLinks {
  /** the classifications used for this case. For a classification: the others used for the same cases */
  classifications: Scenario[];
  /** for a classification: the cases it is used for */
  classifies: Scenario[];
}

/** Links between a disease or injury and its classifications, in both directions. */
export function classificationLinks(id: string): ClassificationLinks {
  const own = CLASSIFIES[id] ?? [];
  const cases = own.length ? own : [id];
  const classifications = Object.keys(CLASSIFIES).filter((c) => c !== id && CLASSIFIES[c].some((x) => cases.includes(x)));
  return { classifications: classifications.map((x) => SCENARIO_BY_ID[x]), classifies: own.map((x) => SCENARIO_BY_ID[x]) };
}
/** 手で足したつながり (テスト用) */
export const CLASSIFIES_BY_HAND = CLASSIFIES;
/** 手で足した疾患と手術のつながり (テスト用) */
export const RELATED_BY_HAND = MORE_LINKS;
