/**
 * 色の説明。どの症例がどの部品をどの色で描くかは `legendColors.ts` (描いた画面から集めた生成物。`pnpm legend`) にあり、ここではその名前を決める。
 * 新しい種類の部品や色を足したら、`pnpm legend` が名前のない組を挙げるので、ここに書く。
 */
import { fragmentName } from "./fragments";
import type { Localized } from "./i18n";
import { LEGEND_COLORS } from "./legendColors";
import { LINE_LEGEND } from "./lineLegend";
import type { SceneSpec } from "./scene";

/** 色と、その色で描いたものの名前 */
export interface LegendItem {
  /** `#rrggbb`。同じものが 2 色以上で描かれることもある。陰影が付くので、画面の色はこれより明るいか暗い。場所で色の変わるもの (皮膚など) は空 */
  colors: string[];
  name: Localized<string>;
  /** 線 (角度や距離を測る作図の線、骨を切った線) のとき true */
  line?: true;
}

type Name = readonly [en: string, ja: string];

const MUSCLE: Name = ["Muscle", "筋"];
const SUTURE: Name = ["Sutures", "縫合糸"];
const GRAFT: Name = ["Bone graft", "移植骨"];
const NERVE: Name = ["Nerve", "神経"];
const PRESSED: Name = ["Compressed or injured nerve", "圧迫や傷を受けた神経"];
const FRAGMENTS: Name = ["Fracture fragments", "骨片"];
const PE: Name = ["Polyethylene", "ポリエチレン"];
const TUMOR: Name = ["Tumor", "腫瘍"];
const SPUR: Name = ["Bone spurs (osteophytes)", "骨棘"];
const SESAMOID: Name = ["Sesamoid bones", "種子骨"];
const SKIN: Name = ["Skin", "皮膚"];
const CORTEX: Name = ["Cortex and hardened rim", "皮質と、硬くなった縁"];
const PHYSIS: Name = ["Growth plate", "成長軟骨"];
const CALLUS: Name = ["Callus", "仮骨"];
const CUT: Name = ["Bone to be removed", "切り取る骨"];
const SCREW: Name = ["Interference screw", "スクリュー (移植腱の固定)"];
const VOLAR: Name = ["Volar plate", "掌側板"];
const PUS: Name = ["Pus", "膿"];
const GANGLION: Name = ["Ganglion", "ガングリオン"];
const DISC: Name = ["Disc", "椎間板"];
const FLAVUM: Name = ["Ligamentum flavum", "黄色靱帯"];
const CSF: Name = ["Dural sac (cerebrospinal fluid)", "硬膜管 (髄液)"];
const FAT: Name = ["Fat", "脂肪"];

/** 部品によらず、色だけで意味が決まるもの */
const COMMON: Record<string, Name> = {
  a8483f: MUSCLE,
  b5524a: MUSCLE,
  cfa79c: ["Paralyzed or wasted muscle", "麻痺したか、やせた筋"],
  ff7a00: PRESSED,
  f2cf5b: NERVE,
  d0332f: ["Artery", "動脈"],
  "3f62b8": ["Vein", "静脈"],
  e9e4d3: SUTURE,
  d9824a: GRAFT,
  e39a45: SPUR,
  "9b4d96": TUMOR,
  f2f6fa: ["Bone cement", "骨セメント"],
  ff4d4f: CUT,
  f5d76e: FAT,
  e9b23c: ["Thickened tendon sheath", "厚くなった腱鞘"],
  e8a55c: ["Bony bridge", "骨の橋"],
  "8fc7d8": GANGLION,
  "6fb7e6": ["Suture anchors", "アンカー"],
  "35a899": SCREW,
  e8b878: CALLUS,
};

/** 部品ごとの名前。1 つの名前ならどの色でも同じ。色ごとに違うものは色を鍵にし、書いていない色は `*`、それもなければ `COMMON` を見る */
export const LEGEND_PARTS: Record<string, Name | Record<string, Name>> = {
  cutline: ["Line where the bone is cut", "骨を切った線"],
  // 椎骨のまわり
  disc: { "9cc48f": ["Fused disc space", "骨でつながった椎間"], "5f7f93": ["Degenerated disc", "変性した椎間板"], "*": DISC },
  "spinal-cord": ["Spinal cord and cauda equina", "脊髄と馬尾"],
  dura: ["Dural sac", "硬膜管"],
  "dura-patch": ["Dural patch", "硬膜の継ぎ当て"],
  hernia: { f4e7c4: ["Calcified disc herniation", "石灰化した椎間板ヘルニア"], "*": ["Disc herniation", "椎間板ヘルニア"] },
  flavum: FLAVUM,
  root: { ff7a00: ["Compressed nerve root", "圧迫された神経根"], "*": ["Nerve roots", "神経根"] },
  ossification: ["Ossified ligament", "骨化した靱帯"],
  oyl: ["Ossified ligament", "骨化した靱帯"],
  dish: ["Ossification along the front of the spine", "椎体の前の骨化"],
  abscess: ["Abscess", "膿瘍"],
  "epidural-abscess": ["Abscess", "膿瘍"],
  "epidural-hematoma": ["Hematoma", "血腫"],
  contusion: ["Damaged cord", "傷んだ脊髄"],
  calcificNeedle: ["Needle and its hub", "針と、その根元"],
  cyst: ["Cyst", "嚢胞"],
  "cyst-interspinous": ["Bursa between the spinous processes", "棘突起の間の滑液包"],
  filum: ["Filum terminale", "終糸"],
  hemangioma: ["Hemangioma", "血管腫"],
  trabeculae: { f1e6cf: ["Thickened trabeculae", "太くなった骨梁"], "*": ["Lines of the main trabeculae", "骨梁の線"] },
  pannus: ["Mass behind the dens", "歯突起のうしろのかたまり"],
  syrinx: ["Syrinx (cavity in the cord)", "脊髄の中の空洞"],
  tonsil: ["Cerebellar tonsils", "小脳扁桃"],
  tumor: TUMOR,
  "vacuum-cleft": ["Gas-filled cleft", "ガスのたまったすき間"],
  spacer: ["Spacer", "スペーサー"],
  tether: ["Tether", "テザー (ひも)"],
  alar: ["Alar ligaments", "翼状靱帯"],
  occiput: CUT,
  cage: { f2f6fa: ["Core of the artificial disc", "人工椎間板の芯"], "*": ["Cage", "ケージ"] },
  crownedDens: { f08c3c: ["Calcification", "石灰化"], d8482f: ["Inflamed transverse ligament of the atlas", "炎症を起こした環椎横靱帯"], "*": ["Transverse ligament of the atlas", "環椎横靱帯"] },
  canalSection: { "7ea6a0": DISC, c47a3a: FLAVUM, "9fd3ee": CSF, "6f6a78": ["Rootlets of the cauda equina", "馬尾の根"] },
  foramenSection: { "7ea6a0": ["Bulging disc", "ふくらんだ椎間板"], c47a3a: FLAVUM, "6f6a78": ["L4 nerve root", "L4 神経根"] },
  bilskySection: { f5d76e: ["Epidural fat", "硬膜外の脂肪"], f4f1ea: ["Dura", "硬膜"], "9fd3ee": ["Cerebrospinal fluid", "髄液"], "6f6a78": ["Spinal cord", "脊髄"] },
  discSection: { "9fd3ee": CSF, "6f6a78": ["Rootlets of the cauda equina", "馬尾の根"], "7ea6a0": ["Annulus", "線維輪"], d9705a: ["Nucleus", "髄核"] },
  // 筋・血管・胸 (structures)
  psoas: ["Psoas major", "大腰筋"],
  iliacus: ["Iliacus", "腸骨筋"],
  sartorius: ["Sartorius", "縫工筋"],
  serratus: { cfa79c: ["Paralyzed serratus anterior", "麻痺した前鋸筋"], "*": ["Serratus anterior", "前鋸筋"] },
  levator: ["Levator scapulae", "肩甲挙筋"],
  rhomboid_major: ["Rhomboid major", "大菱形筋"],
  rhomboid_minor: ["Rhomboid minor", "小菱形筋"],
  sternocleidomastoid: { e0905a: ["Shortened sternocleidomastoid", "縮んだ胸鎖乳突筋"], "*": ["Sternocleidomastoid", "胸鎖乳突筋"] },
  teres_major: ["Teres major", "大円筋"],
  teres_minor: ["Teres minor", "小円筋"],
  triceps_long: ["Long head of triceps", "上腕三頭筋の長頭"],
  arteries: ["Aorta and iliac arteries", "大動脈と腸骨動脈"],
  veins: ["Vena cava and iliac veins", "下大静脈と腸骨静脈"],
  chest_arteries: ["Aorta and its branches", "大動脈とその枝"],
  chest_veins: ["Large veins of the chest", "胸の太い静脈"],
  circumflex_artery: ["Posterior circumflex humeral artery", "後上腕回旋動脈"],
  vertebral_artery: ["Vertebral artery", "椎骨動脈"],
  trachea: ["Trachea", "気管"],
  ribs: ["Loose rib segments", "浮いた肋骨の部分"],
  sternum: ["Lower fragment of the sternum", "胸骨の下の骨片"],
  // 骨盤・股関節・大腿
  "hip-cartilage": ["Cartilage of the socket", "臼蓋の軟骨"],
  "hip-femur-spurs": SPUR,
  "hip-rim-spurs": SPUR,
  wornJoint: ["Worn joint surface", "すり減った関節面"],
  growthPlate: { d8482f: ["Injured growth plate", "傷んだ成長軟骨"], "*": PHYSIS },
  asisMuscles: { a8483f: MUSCLE, "*": ["Tendon attached to the fragment", "骨片に付く腱"] },
  rectusFemoris: { a8483f: ["Rectus femoris", "大腿直筋"], "*": ["Rectus femoris tendon", "大腿直筋の腱"] },
  hamstrings: { a8483f: ["Hamstrings", "ハムストリング"], f2cf5b: ["Sciatic nerve", "坐骨神経"], d8482f: ["Bare attachment on the ischium", "腱がはがれた跡"], "*": ["Hamstring tendons", "ハムストリングの腱"] },
  gluteusMedius: { a8483f: ["Gluteus medius", "中殿筋"], d8482f: ["Bare attachment on the greater trochanter", "腱がはがれた跡"], "*": ["Gluteus medius tendon", "中殿筋の腱"] },
  hipMuscles: { eadfc4: ["Tendons pulling the fragments", "骨片を引く腱"], "*": ["Muscles pulling the fragments", "骨片を引く筋"] },
  iliopsoas: { a8483f: ["Iliopsoas", "腸腰筋"], "*": ["Iliopsoas tendon", "腸腰筋の腱"] },
  hipLabrum: ["Labrum", "関節唇"],
  hipLabrumAnchors: SUTURE,
  hipCapsule: { d9c34a: PUS, e7a8a4: ["Joint capsule", "関節包"], "57b6c9": ["Drain", "ドレーン"] },
  hipHead: { e9e4d3: ["Polyethylene liner", "ポリエチレンのライナー"] },
  acetabularCup: { e9e4d3: ["Polyethylene liner", "ポリエチレンのライナー"] },
  heterotopicBone: ["Heterotopic bone", "異所性骨化"],
  stemMembrane: ["Membrane around the loose stem", "ゆるんだステムのまわりの膜"],
  keelMembrane: ["Membrane under the loose tray", "ゆるんだ部品の下の膜"],
  snappingBand: { d8482f: ["Inflamed bursa", "炎症を起こした滑液包"], "*": ["Iliotibial band", "腸脛靱帯"] },
  iliotibialBand: { d8482f: ["Painful spot", "痛む所"], "*": ["Iliotibial band", "腸脛靱帯"] },
  piriformis: { a8483f: ["Piriformis", "梨状筋"], eadfc4: ["Piriformis tendon", "梨状筋の腱"], f2cf5b: ["Sciatic nerve", "坐骨神経"], d8482f: ["Squeezed part of the nerve", "神経の圧迫された所"] },
  lateralFemoralCutaneous: { f2cf5b: ["Lateral femoral cutaneous nerve", "外側大腿皮神経"], ff7a00: ["Compressed lateral femoral cutaneous nerve", "圧迫された外側大腿皮神経"], eadfc4: ["Inguinal ligament", "鼠径靱帯"] },
  adductorMagnus: { a8483f: ["Adductor magnus", "大内転筋"], d8705c: ["Adductor magnus tendon", "大内転筋の腱"], "7fb6d6": SUTURE },
  osteoidOsteoma: { ffffff: ["Hardened bone around it", "まわりの硬くなった骨"], "9b4d96": ["Osteoid osteoma", "類骨骨腫"] },
  ablationElectrode: { d8482f: ["Electrode", "電極"], ff9a3c: ["Heated zone", "焼ける範囲"] },
  femoralMetastasis: ["Metastasis", "転移"],
  symphysis: { "7fb6d6": ["Fibrocartilage of the symphysis", "恥骨結合の線維軟骨"], e0716f: ["Inflamed fibrocartilage", "炎症を起こした線維軟骨"], vertex: ["Bone marrow edema", "骨髄の浮腫"] },
  grafSection: { ffffff: ["Bone, and the baseline along the ilium", "骨と、腸骨に沿う基線"], ffd24d: ["Bony roof line", "骨性の屋根の線"], "7ee08a": ["Cartilage roof line", "軟骨の屋根の線"], e05a4a: ["Labrum", "関節唇"], a9cfe0: ["Cartilage roof", "軟骨の屋根"], efe6cf: ["Bone", "骨"], "7f9db5": ["Cartilage femoral head", "軟骨の大腿骨頭"] },
  // 膝・下腿
  acl: ["Anterior cruciate ligament", "前十字靱帯"],
  pcl: ["Posterior cruciate ligament", "後十字靱帯"],
  aclGraft: { d8705c: ["Tendon graft", "移植腱"], e9e4d3: ["Suspension loop", "移植腱をつるループ"] },
  pclGraft: { d8705c: ["Tendon graft", "移植腱"], e9e4d3: ["Suspension loop", "移植腱をつるループ"] },
  aclRevision: { d8705c: ["Tendon graft", "移植腱"], e9e4d3: ["Suspension loop", "移植腱をつるループ"] },
  mclGraft: { d8705c: ["Tendon graft", "移植腱"] },
  mpflGraft: { d8705c: ["Tendon graft", "移植腱"] },
  plcGraft: { d8705c: ["Tendon graft", "移植腱"] },
  mcl: ["Medial collateral ligament", "内側側副靱帯"],
  mpfl: ["Medial patellofemoral ligament", "内側膝蓋大腿靱帯"],
  anterolateral: ["Anterolateral ligament", "前外側靱帯"],
  posterolateral: { a8483f: ["Popliteus", "膝窩筋"], "*": ["Posterolateral ligaments and tendons", "後外側の靱帯と腱"] },
  posteromedialMuscles: { a8483f: ["Semimembranosus and gastrocnemius", "半膜様筋と腓腹筋"], "*": ["Tendons of semimembranosus and gastrocnemius", "半膜様筋と腓腹筋の腱"] },
  meniscalTunnels: { "*": ["Bone tunnel", "骨孔"] },
  menisci: { "7fc47a": ["Transplanted meniscus", "移植した半月板"], e0716f: ["Torn part of the meniscus", "半月板の裂けた部分"], f08c3c: ["Calcification in the meniscus", "半月板の石灰化"], d8705c: ["Meniscal ligament", "半月板の靱帯"], "*": ["Meniscus", "半月板"] },
  meniscusSutures: { e0716f: ["Torn part of the meniscus", "半月板の裂けた部分"] },
  patellarTendon: { a8483f: ["Quadriceps", "大腿四頭筋"], d8482f: ["Damaged part of the tendon", "腱の傷んだ部分"], "*": ["Patellar and quadriceps tendons", "膝蓋腱と大腿四頭筋腱"] },
  quadricepsTendon: { a8483f: ["Quadriceps", "大腿四頭筋"], "*": ["Quadriceps and patellar tendons", "大腿四頭筋腱と膝蓋腱"] },
  kneeContracture: { a8483f: ["Quadriceps", "大腿四頭筋"], e7a08f: ["Adhesions", "癒着"], "*": ["Quadriceps and patellar tendons", "大腿四頭筋腱と膝蓋腱"] },
  kneeEffusion: ["Swollen joint pouch", "腫れてふくらんだ関節の袋"],
  bakerCyst: ["Baker cyst", "ベーカー嚢腫"],
  prepatellarBursa: { d98a7c: ["Wall of the bursa", "滑液包の壁"], e6b04e: ["Fluid in the bursa", "滑液包にたまった液"] },
  olecranonBursa: { d98a7c: ["Wall of the bursa", "滑液包の壁"], e6b04e: ["Fluid in the bursa", "滑液包にたまった液"] },
  pesAnserinus: { a8483f: ["Sartorius, gracilis and semitendinosus", "縫工筋・薄筋・半腱様筋"], d8482f: ["Inflamed bursa", "炎症を起こした滑液包"], "*": ["Pes anserinus tendons", "鵞足の腱"] },
  tubercleOssicles: ["Loose pieces of bone", "離れた骨のかけら"],
  synovialChondromatosis: { e7a8a4: ["Synovium", "滑膜"], "7fc4d8": ["Cartilage nodules in the synovium", "滑膜に付いた軟骨の結節"], f2d06b: ["Loose bodies", "遊離体"] },
  tgct: { e7a8a4: ["Synovium", "滑膜"], vertex: ["Synovium and tumor (dark)", "滑膜と腫瘍 (濃い所)"] },
  poplitealArtery: { "5d4a5c": ["Artery without blood flow", "血の流れない動脈"], "*": ["Popliteal artery", "膝窩動脈"] },
  commonPeronealNerve: { ff7a00: ["Compressed or injured common peroneal nerve", "圧迫や傷を受けた総腓骨神経"], "*": ["Common peroneal nerve", "総腓骨神経"] },
  peronealTunnel: { a8483f: ["Peroneus longus", "長腓骨筋"], "*": ["Fibrous edge of peroneus longus", "長腓骨筋の起始の線維の縁"] },
  medialTibialTray: PE,
  tibialCone: ["Porous metal cone", "多孔質の金属コーン"],
  campanacciSection: { f7f1e2: CORTEX },
  calfSection: { "7c4a50": ["Deep muscles", "深い筋"], a8615a: ["Gastrocnemius and soleus", "腓腹筋とヒラメ筋"], f0a860: ["Swollen muscle (edema)", "むくんだ筋 (浮腫)"], d99a90: ["Muscle fibers", "筋の線維"], f7f1e2: ["Tendon and aponeurosis", "腱と腱膜"], c8141f: ["Hematoma", "血腫"], e8b591: ["Skin", "皮膚"] },
  morelSection: { a8615a: ["Muscle", "筋"], f7f1e2: ["Fascia (iliotibial band)", "筋膜 (腸脛靱帯)"], "7d2328": ["Blood and lymph", "血液とリンパ液"], "8c6bb0": ["Pseudocapsule", "偽被膜"], e8b591: ["Skin", "皮膚"], d8202a: ["Perforating vessels", "穿通枝"], "5fb8c9": ["Drain", "ドレーン"] },
  healingSection: { f7f1e2: CORTEX, a83232: ["Hematoma", "血腫"], "8fc4e8": ["Soft callus (cartilage)", "軟らかい仮骨 (軟骨)"], e0a04c: ["Hard callus (woven bone)", "硬い仮骨 (線維骨)"], "9b4d96": ["Cutting cones", "カッティングコーン"] },
  lodwickSection: { f7f1e2: CORTEX, "9b4d96": ["Destroyed bone", "壊れた骨"] },
  ennekingSection: { a8615a: MUSCLE, f7f1e2: ["Cortex", "皮質"], f0a24a: ["Reactive zone", "反応層"], d81e2c: ["Line of the cut", "切る線"] },
  ennekingStageSection: { a8615a: MUSCLE, f7f1e2: ["Cortex", "皮質"], dcaee0: ["Low-grade tumor", "低悪性度の腫瘍"], "9b4d96": ["High-grade tumor", "高悪性度の腫瘍"] },
  femoralGiantCellTumor: { "9b4d96": ["Giant cell tumor", "骨巨細胞腫"], c9a67c: ["Cavity left after scraping", "掻き出したあとの空洞"] },
  femoralOsteochondroma: { e6d9bd: ["Osteochondroma", "骨軟骨腫"], "9fc4e0": ["Cartilage cap", "軟骨の帽子"] },
  brodieAbscess: { ffffff: ["Hardened bone", "硬くなった骨"], d8482f: ["Granulation tissue", "肉芽"], d9c34a: PUS },
  antibioticBeads: ["Antibiotic beads", "抗菌薬のビーズ"],
  physealBar: { e8a55c: ["Bony bar across the growth plate", "成長軟骨をまたぐ骨の橋"], f5d76e: ["Fat packed into the gap", "すき間に詰めた脂肪"] },
  legCompartments: { e3bd9a: SKIN, f0ece2: ["Fascia", "筋膜"], c8453f: ["Anterior compartment", "前方区画"], e0913c: ["Lateral compartment", "外側区画"], "94508f": ["Deep posterior compartment", "深後方区画"], db8494: ["Superficial posterior compartment", "浅後方区画"] },
  openWound: { e3bd9a: SKIN, b3342c: ["Edge of the wound", "傷の縁"], d98a76: ["Periosteum", "骨膜"], "8a3f5c": ["Crushed tissue", "挫滅した組織"], d0332f: ["Artery", "動脈"], "*": MUSCLE },
  posteriorFlap: ["Calf muscle flap", "ふくらはぎの筋の皮弁"],
  tibialHamartoma: ["Thickened periosteum and fibrous tissue", "厚くなった骨膜と線維の組織"],
  tibialCuffGraft: ["Graft wrapped around the bone", "骨を包む移植骨"],
  tibialRegenerate: { e8b878: ["New bone in the gap", "すき間にできる新しい骨"], f0c98a: ["Matured new bone", "成熟した新しい骨"] },
  trochlearTape: ["Tapes", "テープ"],
  // 足関節・足
  achilles: { a8483f: ["Calf muscles", "ふくらはぎの筋"], eadfc4: ["Calcification in the tendon", "腱の中の石灰化"], "*": ["Achilles tendon", "アキレス腱"] },
  heelBursa: ["Inflamed bursa", "炎症を起こした滑液包"],
  palmarisLongus: ["Palmaris longus tendon with a strip of palmar fascia", "長掌筋腱と手掌腱膜の帯"],
  deltoid: ["Deltoid ligament", "三角靱帯"],
  aitfl: ["Anterior inferior tibiofibular ligament", "前下脛腓靱帯"],
  lateralAnkle: ["Lateral ankle ligaments", "足関節の外側の靱帯"],
  ankleProsthesis: PE,
  tibiofibularButton: ["Suture between the buttons", "ボタンをつなぐ糸"],
  peronealTendons: { e8dcc0: ["Superior peroneal retinaculum", "上腓骨筋支帯"], "*": ["Peroneal tendons", "腓骨筋腱"] },
  peroneusBrevis: ["Peroneus brevis tendon", "短腓骨筋腱"],
  tibialisPosterior: { d8482f: ["Damaged posterior tibial tendon", "傷んだ後脛骨筋腱"], "*": ["Posterior tibial tendon", "後脛骨筋腱"] },
  flexorDigitorum: ["Flexor digitorum longus tendon", "長趾屈筋腱"],
  tarsalTunnel: { ff7a00: ["Compressed tibial nerve", "圧迫された脛骨神経"], f2cf5b: ["Tibial nerve", "脛骨神経"], d0332f: ["Posterior tibial artery", "後脛骨動脈"], dfe6ea: ["Flexor retinaculum", "屈筋支帯"] },
  accessoryNavicular: { f0c98a: ["Accessory navicular", "外脛骨"], d8482f: ["Painful joint with the navicular", "舟状骨との間の痛むつなぎ目"] },
  osTrigonum: ["Os trigonum", "三角骨"],
  halluxSesamoids: { f0c98a: SESAMOID, eadfc4: ["Tendons to the sesamoids", "種子骨に付く腱"], d8705c: ["Flexor hallucis longus tendon", "長母趾屈筋腱"] },
  plantarFascia: { vertex: ["Plantar fascia (red: painful part)", "足底腱膜 (赤: 痛む部分)"] },
  plantarPlate: ["Plantar plate", "足底板"],
  mortonNerve: { d8705c: ["Deep transverse metatarsal ligament", "深横中足靱帯"], ff7a00: ["Swollen nerve (neuroma)", "ふくらんだ神経 (神経腫)"], "*": ["Digital nerve", "趾神経"] },
  tarsalCoalition: { e8a55c: ["Abnormal bony bridge", "異常な骨の橋"], f5d76e: ["Fat placed in the gap", "すき間に入れた脂肪"] },
  charcotPieces: ["Broken pieces and new bone", "骨のかけらと新しい骨"],
  tophus: ["Tophus (urate crystals)", "痛風結節 (尿酸の結晶)"],
  buddyTape: ["Tape", "テープ"],
  // 肩
  supraspinatus: { a8483f: ["Supraspinatus", "棘上筋"], f2f6fa: ["Calcium deposit", "石灰の沈着"], "*": ["Supraspinatus tendon", "棘上筋腱"] },
  infraspinatus: { a8483f: ["Infraspinatus", "棘下筋"], "*": ["Infraspinatus tendon", "棘下筋腱"] },
  subscapularis: { d8705c: ["Subscapularis tendon", "肩甲下筋腱"], b66e48: ["Subscapularis, partly fat", "脂肪の混じった肩甲下筋"], deb561: ["Subscapularis, mostly fat", "多くが脂肪に変わった肩甲下筋"], "*": ["Subscapularis", "肩甲下筋"] },
  forearmSection: { e3bd9a: SKIN, f0ece2: ["Fascia", "筋膜"], c8453f: ["Dorsal compartment", "背側区画"], e0913c: ["Lateral compartment (mobile wad)", "外側区画 (mobile wad)"], "94508f": ["Deep volar compartment", "掌側区画の深部"], db8494: ["Superficial volar compartment", "掌側区画の浅部"] },
  cuffSection: { a8483f: ["Supraspinatus", "棘上筋"] },
  tendonSection: { d8705c: ["Supraspinatus tendon", "棘上筋腱"], "9fd3ee": ["Tear", "裂け目"] },
  capsuleGraft: ["Graft of the superior capsule", "上方関節包の移植膜"],
  lowerTrapezius: { a8483f: ["Lower trapezius", "僧帽筋の下部"], "*": ["Lower trapezius tendon", "僧帽筋下部の腱"] },
  trapeziusGraft: ["Tendon graft", "移植腱"],
  trapezius: { cfa79c: ["Paralyzed trapezius", "麻痺した僧帽筋"], "*": ["Trapezius", "僧帽筋"] },
  longBiceps: { a8483f: ["Biceps", "上腕二頭筋"], "*": ["Tendons of the biceps", "上腕二頭筋の腱"] },
  bicepsPulley: { "4fb6b0": ["Biceps pulley", "長頭腱を支える靱帯 (プーリー)"], "*": ["Long head tendon of the biceps", "上腕二頭筋の長頭腱"] },
  labrum: { "7fb6d6": ["Labrum", "関節唇"], "*": ["Long head tendon of the biceps", "上腕二頭筋の長頭腱"] },
  shoulderCapsule: { cf5a45: ["Inflamed, thickened capsule", "炎症で厚くなった関節包"], "*": ["Joint capsule", "関節包"] },
  subacromialBursa: ["Inflamed bursa", "炎症を起こした滑液包"],
  scapulothoracicBursa: ["Inflamed bursa", "炎症を起こした滑液包"],
  acLigament: ["Acromioclavicular ligament", "肩鎖靱帯"],
  ccLigaments: ["Coracoclavicular ligaments", "烏口鎖骨靱帯"],
  ccButtons: ["Tape between the buttons", "ボタンをつなぐテープ"],
  sternoclavicular: ["Ligaments of the sternoclavicular joint", "胸鎖関節の靱帯"],
  sternoclavicularGraft: ["Tendon graft", "移植腱"],
  pectoralisMajor: { db8494: ["Pectoralis major, clavicular head", "大胸筋の鎖骨頭"], d8705c: ["Pectoralis major tendon", "大胸筋の腱"], "*": ["Pectoralis major, sternal head", "大胸筋の胸骨頭"] },
  pectoralisButtons: ["Sutures", "縫合糸"],
  pectoralisTransfer: { eadfc4: ["Tendon graft", "移植腱"], "*": ["Sternal head of pectoralis major", "大胸筋の胸骨頭"] },
  longThoracicNerve: { ff7a00: ["Injured long thoracic nerve", "傷んだ長胸神経"], "*": ["Long thoracic nerve", "長胸神経"] },
  suprascapularNerve: { f2cf5b: ["Suprascapular nerve", "肩甲上神経"], ff7a00: ["Compressed suprascapular nerve", "圧迫された肩甲上神経"], d0332f: ["Suprascapular artery", "肩甲上動脈"] },
  transverseScapularLigament: ["Superior transverse scapular ligament", "上肩甲横靱帯"],
  axillaryNerve: { f2cf5b: ["Axillary nerve", "腋窩神経"], ff7a00: ["Compressed branch of the axillary nerve", "圧迫された腋窩神経の枝"], eadfc4: ["Fibrous bands", "線維の束"] },
  thoracicOutlet: { f2cf5b: ["Brachial plexus", "腕神経叢"], ff7a00: ["Compressed brachial plexus", "圧迫された腕神経叢"], "8fb573": ["Cervical rib", "頸肋"], eadfc4: ["Band from the cervical rib", "頸肋から続く帯"], "*": ["Scalene muscles", "斜角筋"] },
  omovertebralBone: ["Omovertebral bone", "肩甲脊椎骨"],
  glenoidLiner: ["Polyethylene glenoid", "ポリエチレンの関節窩"],
  reverseStem: ["Polyethylene socket", "ポリエチレンの受け皿"],
  humeralBoneCyst: ["Fluid-filled bone cyst", "液のたまった骨嚢腫"],
  radialNerve: { ff7a00: ["Injured radial nerve", "傷んだ橈骨神経"], "*": ["Radial nerve", "橈骨神経"] },
  // 肘・前腕
  annularLigament: ["Annular ligament", "輪状靱帯"],
  elbowUcl: ["Ulnar collateral ligament", "内側 (尺側) 側副靱帯"],
  elbowLucl: ["Lateral ulnar collateral ligament", "外側尺側側副靱帯"],
  uclGraft: { d8705c: ["Tendon graft", "移植腱"] },
  interosseousMembrane: ["Interosseous membrane", "骨間膜"],
  elbowFlexors: { a8483f: ["Pronator teres and flexor carpi radialis", "円回内筋と橈側手根屈筋"], eadfc4: ["Tendons of pronator teres and flexor carpi radialis", "円回内筋と橈側手根屈筋の腱"], d8482f: ["Damaged tendon and its bed", "傷んだ腱とその跡"] },
  wristExtensors: { a8483f: ["Wrist and finger extensors", "手首と指の伸筋"], b5524a: ["Wrist and finger extensors", "手首と指の伸筋"], eadfc4: ["Extensor tendons", "伸筋の腱"], d8482f: ["Damaged tendon and its bed", "傷んだ腱とその跡"] },
  medianForearm: { f2cf5b: ["Median nerve and anterior interosseous nerve", "正中神経と前骨間神経"], eadfc4: ["Fibrous bands over the nerve", "神経をまたぐ線維の帯"], ff7a00: ["Compressed or inflamed nerve", "圧迫や炎症を起こした神経"], "*": ["Muscles around the nerve", "神経のまわりの筋"] },
  radialForearm: { f2cf5b: ["Radial nerve and its branches", "橈骨神経とその枝"], ff7a00: ["Compressed posterior interosseous nerve", "圧迫された後骨間神経"], eadfc4: ["Arcade of Frohse", "フローゼのアーケード"], "*": ["Supinator", "回外筋"] },
  ulnarNerve: { ff7a00: ["Compressed ulnar nerve", "圧迫された尺骨神経"], "*": ["Ulnar nerve", "尺骨神経"] },
  osborne: ["Osborne ligament", "Osborne 靱帯"],
  triceps: { a8483f: ["Triceps", "上腕三頭筋"], f0c98a: ["Flake of bone on the tendon", "腱に付いた骨の薄片"], "*": ["Triceps tendon", "上腕三頭筋の腱"] },
  tricepsSutures: SUTURE,
  tricepsTunnels: ["Bone tunnels", "骨の孔"],
  distalBiceps: { a8483f: ["Biceps", "上腕二頭筋"], "*": ["Distal biceps tendon", "上腕二頭筋の遠位腱"] },
  elbowProsthesis: PE,
  radioulnarBridge: ["Bone joining the radius and ulna", "橈骨と尺骨をつなぐ骨"],
  radialPalsy: { a8483f: ["Muscles driven by the radial nerve", "橈骨神経で動く筋"], cfa79c: ["Paralyzed muscles", "麻痺した筋"], f2cf5b: ["Radial nerve", "橈骨神経"], ff7a00: ["Injured radial nerve", "傷んだ橈骨神経"], eadfc4: ["Extensor tendons", "伸筋の腱"], "5b86b8": ["Muscles used for the transfer", "移す筋"], a9c4e0: ["Tendons of the transferred muscles", "移す筋の腱"] },
  volkmann: { a8483f: ["Deep flexor muscles", "深い屈筋"], cfa79c: ["Scarred, shortened flexor muscles", "瘢痕になって縮んだ屈筋"], "*": ["Flexor tendons", "屈筋の腱"] },
  // 手
  carpalTendons: { e7a8a4: ["Swollen synovium", "むくんだ滑膜"], "*": ["Flexor tendons", "屈筋腱"] },
  medianNerve: { ff7a00: ["Compressed median nerve", "圧迫された正中神経"], "*": ["Median nerve", "正中神経"] },
  flexorRetinaculum: ["Flexor retinaculum", "屈筋支帯"],
  guyonNerve: { f2cf5b: ["Ulnar nerve", "尺骨神経"], ff7a00: ["Compressed deep branch of the ulnar nerve", "圧迫された尺骨神経の深枝"] },
  guyonCanal: { d0332f: ["Ulnar artery", "尺骨動脈"], "*": ["Roof of Guyon's canal", "ギヨン管の天井"] },
  firstCompartment: { f2cf5b: ["Superficial branch of the radial nerve", "橈骨神経浅枝"], e8dcc0: ["Extensor retinaculum", "伸筋支帯"], e9b23c: ["Thickened extensor retinaculum", "厚くなった伸筋支帯"], d8482f: ["Swollen thumb tendons", "ふくらんだ母指の 2 本の腱"], "*": ["Two thumb tendons", "母指の 2 本の腱"] },
  fingerFlexor: { e8dcc0: ["Pulleys", "滑車"], e9b23c: ["Thickened A1 pulley", "厚くなった A1 滑車"], "*": ["Flexor tendons", "屈筋腱"] },
  ringFlexor: { e8dcc0: ["Pulleys", "滑車"], "*": ["Flexor tendons", "屈筋腱"] },
  ringFdpSuture: SUTURE,
  flexorSheath: { d9c34a: PUS, "4aa3d8": ["Irrigation catheter", "洗浄の管"] },
  clawHand: ["Superficial flexor tendon and A1 pulley", "浅指屈筋腱と A1 滑車"],
  camptodactyly: { d8482f: ["Tight superficial flexor tendon", "突っ張る浅指屈筋腱"], "*": ["Superficial flexor tendon", "浅指屈筋腱"] },
  toeFlexor: { "*": ["Flexor digitorum longus tendon", "長趾屈筋腱"] },
  triggerThumb: { d8705c: ["Flexor pollicis longus tendon", "長母指屈筋腱"], e8dcc0: ["Pulleys", "滑車"], f2cf5b: ["Radial digital nerve", "橈側の指神経"] },
  inducedMembrane: { "*": ["Membrane formed around the cement", "セメントのまわりにできた膜"] },
  superficialisSling: { "*": ["Slip of the flexor digitorum superficialis", "浅指屈筋腱の片方の束"] },
  extensorHood: { "7fb6d6": ["Lateral bands", "側索"], "*": ["Central slip", "中央索"] },
  terminalExtensor: { f0c6ac: SKIN, "*": ["Extensor tendon", "伸筋腱"] },
  thumbExtensor: { "7fb6d6": ["Extensor indicis tendon", "示指伸筋腱"], "*": ["Extensor pollicis longus tendon", "長母指伸筋腱"] },
  thumbUcl: ["Ulnar collateral ligament of the thumb", "母指の尺側側副靱帯"],
  thumbVolarPlate: { efe6d2: SESAMOID, "*": VOLAR },
  mcpVolarPlate: VOLAR,
  thumbRadialFlap: ["Rebuilt radial ligament", "作り直した橈側の靱帯"],
  extraThumb: ["Extra thumb", "余った母指"],
  boneLesion: { c9a67c: ["Cavity left after scraping", "掻き出したあとの空洞"], d9c27a: ["Bone graft", "移植骨"], eadfc4: ["Specks of calcification", "石灰化の粒"], b23a3f: ["Blood-filled chambers", "血のたまった部屋"], e6d3a3: ["Layers of new periosteal bone", "骨膜の新しい骨の層"], b8925a: ["Layers of new periosteal bone", "骨膜の新しい骨の層"] },
  haloVest: { cfdbe6: ["Vest", "ベスト"] },
  floatingThumb: { f0c6ac: SKIN },
  palmarCord: ["Cord in the palmar fascia", "手掌腱膜の索"],
  scapholunate: ["Scapholunate ligament", "舟状月状骨靱帯"],
  lunotriquetral: ["Lunotriquetral ligament", "月状三角骨靱帯"],
  tfcc: { d8705c: ["Triangular fibrocartilage", "三角線維軟骨"], dfe9f2: ["Ulnocarpal and lunotriquetral ligaments", "尺骨手根靱帯と月状三角骨靱帯"], f0ece2: ["Torn ligament", "切れた靱帯"], d8482f: ["Worn part of the disc", "円板のすり減った所"], ffb020: ["Worn cartilage", "すり減った軟骨"], f2a922: ["Worn cartilage", "すり減った軟骨"] },
  vickers: ["Vickers ligament", "Vickers 靱帯"],
  flexorCarpiRadialis: ["Flexor carpi radialis tendon", "橈側手根屈筋腱"],
  cmcTendonStrip: ["Strip of the tendon", "腱の半分"],
  cmcTendonBall: ["Rolled tendon", "丸めた腱"],
  sttFiller: { eadfc4: ["Rolled tendon", "丸めた腱"] },
  siliconeMcp: ["Silicone implant", "シリコンの人工関節"],
  siliconePip: ["Silicone implant", "シリコンの人工関節"],
  wristProsthesis: PE,
  phalangealEnchondroma: { "9fc4e0": ["Enchondroma", "内軟骨腫"], e6d9bd: ["Calcified spots", "石灰化の点"], c9a67c: ["Cavity left after scraping", "掻き出したあとの空洞"] },
  syndactyly: { vertex: SKIN, f2b8a0: ["Bone joining the fingertips", "指先の骨のつながり"], "4a2a8c": ["Lines of the cuts and sutures", "切る線と縫った線"], f0a04b: ["Skin flap", "皮弁"] },
  constrictionRing: { vertex: SKIN, "4a2a8c": ["Lines of the cuts and sutures", "切る線と縫った線"] },
  macrodactyly: { vertex: SKIN },
  glomusTumor: { vertex: ["Skin and nail bed", "皮膚と爪床"], fbe6df: ["Nail plate", "爪"], "8a2350": ["Glomus tumor", "グロムス腫瘍"], "4a2a8c": SUTURE },
};

/** 骨そのものに付けた色。分類の図以外で、色だけで意味が決まるもの */
const BONE: Record<string, Name> = {
  "8a6f9c": ["Dead bone", "壊死した骨"],
  a9a3c4: ["Fibrous tissue replacing bone", "骨に置き換わった線維の組織"],
  c8321f: ["Fracture line", "骨折線"],
  d9824a: GRAFT,
  "9fc6d8": PE,
  "9fc4dc": ["Ceramic talus", "セラミックの人工距骨"],
  f2f6fa: ["Bone cement", "骨セメント"],
  "7fb6d6": ["Cartilage", "軟骨"],
  ff4d4f: CUT,
  f2b8a0: ["Damaged bone", "傷んだ骨"],
  "9cc48f": ["Vertebrae fused from birth", "生まれつきつながった椎骨"],
};

const PARS: Name = ["Defect in the pars", "分離部"];
const LINE: Name = ["Fracture line", "骨折線"];
const CRATER: Name = ["Crater left in the bone", "骨の抜けた跡"];
const HOLLOW: Name = ["Gap where the bone was crushed", "骨がつぶれてできたすき間"];

/** 部品の色の意味が、その症例だけ違うもの */
const LEGEND_OWN: Record<string, Record<string, Name | Record<string, Name>>> = {
  "discoid-meniscus-saucerization": { menisci: { e0716f: ["Part to be removed", "切り取る部分"], "*": ["Meniscus", "半月板"] } },
};

/** 骨の色の意味が症例ごとに違うもの。ここにない分類の図の色は「骨片」とする */
export const LEGEND_CASES: Record<string, Record<string, Name>> = {
  "isthmic-spondylolisthesis": { ff4d4f: PARS },
  "high-grade-spondylolisthesis": { ff4d4f: PARS },
  "meyerding-classification": { ff4d4f: PARS },
  "high-grade-reduction-fusion": { ff4d4f: ["Defect in the pars and bone to be removed", "分離部と、切り取る骨"] },
  "odontoid-fracture": { ff4d4f: LINE },
  "odontoid-screw": { ff4d4f: LINE },
  "hangman-fracture": { ff4d4f: LINE },
  "jefferson-fracture": { ff4d4f: LINE },
  "olecranon-plating": { e9b949: ["Olecranon fragment", "肘頭の骨片"], "5fa8d3": ["Joint fragment (front)", "関節面の骨片 (前)"], d98e73: ["Back fragment", "うしろの骨片"] },
  "talar-lateral-process-fracture": { e9b949: ["Fracture fragment", "骨片"] },
  "talar-lateral-process-fixation": { e9b949: ["Fracture fragment", "骨片"] },
  "calcaneal-anterior-process-fracture": { e9b949: ["Fracture fragment", "骨片"] },
  "calcaneal-anterior-process-fixation": { e9b949: ["Fracture fragment", "骨片"] },
  "os-acromiale": { e9b949: ["Unfused bone at the tip of the acromion", "癒合しなかった肩峰の先の骨"] },
  "os-acromiale-fixation": { e9b949: ["Unfused bone at the tip of the acromion", "癒合しなかった肩峰の先の骨"] },
  "crescent-fracture": { e9b949: ["Crescent fragment of the ilium", "腸骨の三日月形の骨片"] },
  "crescent-fracture-fixation": { e9b949: ["Crescent fragment of the ilium", "腸骨の三日月形の骨片"] },
  "t-type-acetabular-fracture": { e9b949: ["Posterior fragment", "後ろ側の骨片"] },
  "t-type-acetabular-fixation": { e9b949: ["Posterior fragment", "後ろ側の骨片"] },
  "scaphoid-fracture": { e9b949: ["Distal fragment of the scaphoid", "舟状骨の遠位の骨片"] },
  "scaphoid-screw": { e9b949: ["Distal fragment of the scaphoid", "舟状骨の遠位の骨片"] },
  "scaphoid-nonunion": { e9b949: ["Distal fragment of the scaphoid", "舟状骨の遠位の骨片"] },
  "scaphoid-nonunion-grafting": { e9b949: ["Distal fragment of the scaphoid", "舟状骨の遠位の骨片"] },
  "fragility-h-fracture": { e9b949: ["Upper sacrum separated from the pelvis", "骨盤から切り離された上位仙骨"] },
  "double-transsacral-fixation": { e9b949: ["Upper sacrum separated from the pelvis", "骨盤から切り離された上位仙骨"] },
  "hoffa-fracture": { e9b949: ["Fracture fragment", "骨片"] },
  "hoffa-fracture-fixation": { e9b949: ["Fracture fragment", "骨片"] },
  "radial-head-fracture": { e9b949: ["Fracture fragment", "骨片"] },
  "radial-head-fixation": { e9b949: ["Fracture fragment", "骨片"] },
  "capitellar-fracture": { e9b949: ["Fracture fragment", "骨片"] },
  "capitellar-fracture-fixation": { e9b949: ["Fracture fragment", "骨片"] },
  "sever-disease": { c8321f: ["Painful growth plate", "痛みの出る成長軟骨"] },
  "herbert-classification": { ff4d4f: ["Fracture line or gap", "骨折線やすき間"] },
  "cuboid-nutcracker-fracture": { ff4d4f: HOLLOW },
  "cuboid-bone-graft-plating": { ff4d4f: HOLLOW },
  "capitellar-ocd": { ff4d4f: CRATER },
  "capitellar-osteochondral-transplantation": { ff4d4f: CRATER },
  "lumbar-spondylolysis": { ff4d4f: PARS },
  "pars-repair": { ff4d4f: PARS },
  "modic-classification": { e0604f: ["Edema (type 1)", "浮腫 (1 型)"], f2cf45: ["Fat (type 2)", "脂肪 (2 型)"], ffffff: ["Sclerosis (type 3)", "硬化 (3 型)"] },
  "wiltse-classification": { e59a3c: ["Cause of the slip", "すべりの原因の場所"], b5463c: ["Cause of the slip", "すべりの原因の場所"] },
  "nash-moe-classification": { e9b949: ["Pedicle on the convex side", "凸側の椎弓根"], "6fb1d6": ["Pedicle on the concave side", "凹側の椎弓根"] },
  "castellvi-classification": { e9b949: ["Enlarged process, or one forming a joint", "大きくなったか、関節を作る横突起"], d98e73: ["Bony fusion", "骨でつながった所"] },
  "lenke-classification": { "7fb069": ["Proximal thoracic curve", "上位胸椎のカーブ"], e9b949: ["Main thoracic curve", "主胸椎のカーブ"], "5b9bd5": ["Thoracolumbar or lumbar curve", "胸腰椎・腰椎のカーブ"] },
  "denis-classification": { "8fc1e3": ["Zone I", "ゾーン I"], e9b949: ["Zone II", "ゾーン II"], d98e73: ["Zone III", "ゾーン III"] },
  "risser-classification": { e9b949: ["Ossified part of the apophysis", "骨化した骨端"], "9cc9e6": ["Part that is still cartilage", "まだ軟骨の部分"] },
  "pelvic-resection-classification": { "5fa8d3": ["Type I: ilium", "I 型: 腸骨"], e9b949: ["Type II: around the acetabulum", "II 型: 寛骨臼のまわり"], "7fb77e": ["Type III: pubis and ischium", "III 型: 恥骨・坐骨"], c98bb9: ["Type IV: one side of the sacrum", "IV 型: 仙骨の片側"] },
  "patella-lower-pole-fracture": { e9b949: ["Fragment", "骨片"], "5b9bd5": ["Fragment", "骨片"], "7fb069": ["Fragment", "骨片"] },
  "partial-patellectomy": { e9b949: ["Fragment", "骨片"], "5b9bd5": ["Fragment", "骨片"], "7fb069": ["Fragment", "骨片"] },
  "tile-classification": { "8fc1e3": ["Fragment that leaves the ring stable", "骨盤の輪が安定した骨片"], e9b949: ["Side unstable in rotation", "回旋に不安定な側"], d9776c: ["Side also unstable vertically", "上下にも不安定な側"] },
  "letournel-classification": { d9534f: ["Posterior wall", "後壁"], "5b9bd5": ["Posterior column", "後柱"], b07cc6: ["Anterior wall", "前壁"], e8a33d: ["Anterior column", "前柱"], "7bbf6a": ["Lower half of a transverse fracture", "横骨折の下半分"] },
  "young-burgess-classification": { e9b949: ["Crescent fragment of the ilium", "腸骨の三日月形の骨片"] },
  "thompson-epstein-classification": { e9b949: ["Fragments of the rim", "縁の骨片"], d9534f: ["Broken floor of the acetabulum", "割れた臼底"], "7fb069": ["Fragment of the femoral head", "骨頭の骨片"], "8fc1e0": ["Femur (see-through)", "大腿骨 (透かした)"] },
  "acetabular-posterior-wall-fracture": { e9b949: ["Fragment of the rim", "縁の骨片"], "8fc1e0": ["Femur (see-through)", "大腿骨 (透かした)"] },
  "evans-jensen-classification": { e9b949: ["Head side", "骨頭の側"], "5b9bd5": ["Greater trochanter", "大転子"], d9534f: ["Lesser trochanter", "小転子"] },
  "pauwels-classification": { e9b949: ["Head side", "骨頭の側"] },
  "delbet-classification": { e9b949: ["Head fragment", "骨頭の側の骨片"] },
  "slip-angle-classification": { e9b949: ["Epiphysis", "骨端"] },
  "sinding-larsen-johansson": { e9b949: ["Bone fragments at the lower tip", "分かれた下の端の骨"] },
  "transient-hip-osteoporosis": { "8fb7d9": ["Marrow edema on MRI", "MRI で見える骨髄のむくみ"] },
  "arco-classification": { "8fb7d9": ["Necrosis visible only on MRI", "MRI だけで見える壊死"] },
  "tonnis-classification": { c98f3f: ["Sclerosis", "骨硬化"], "7d2b26": ["Cysts", "嚢胞"] },
  "catterall-classification": { "9cc9e6": ["Epiphysis that survives", "生きている骨端"] },
  "salter-thompson-classification": { "9cc9e6": ["Epiphysis that survives", "生きている骨端"], e0453a: ["Fracture line under the surface", "軟骨下の骨折線"] },
  "waldenstrom-classification": { d3e6b4: ["New bone", "新しい骨"], "8fbf6b": ["New bone", "新しい骨"] },
  "herring-classification": { e9b949: ["Lateral pillar", "外側柱"] },
  "stulberg-classification": { e9b949: ["Epiphysis", "骨端"] },
  "dorr-classification": { f2dc9a: ["Marrow canal", "髄腔"] },
  "paprosky-classification": { d9603b: ["Lost bone", "失われた骨"] },
  "pipkin-classification": { f2a35c: ["Fragment of the femoral head", "骨頭の骨片"], "7cc4f0": ["Fragment of the acetabulum", "臼蓋の骨片"] },
  "fraser-classification": { e9b949: ["Part between the two fractures", "2 つの骨折の間の部分"], d9534f: ["Fragments of the joint surface", "関節面の骨片"] },
  "coxa-vara": { "7fb6d6": PHYSIS },
  "coxa-vara-valgus-osteotomy": { "7fb6d6": PHYSIS },
  "ahlback-classification": { e9b949: ["Worn surface", "すり減った面"] },
  "crawford-classification": { e58b84: ["Marrow canal", "髄腔"], "7fb8e6": ["Cyst", "嚢胞"] },
  "lamont-classification": { "8fd3c0": PHYSIS, "6fa8dc": ["Defect that looks lucent on radiographs", "X 線で抜けて見える所"] },
  "cierny-mader-classification": { f2dc9a: ["Marrow cavity", "髄腔"], d4574e: ["Infected bone", "感染した骨"] },
  "hemophilic-arthropathy-classification": { "7d2b26": ["Cysts in the bone", "骨の中の嚢胞"] },
  "knee-microfracture": { "8fc7e8": ["Cartilage", "軟骨"], b8433a: ["Blood clot", "血のかたまり"], a9cf9a: ["Fibrocartilage", "線維軟骨"] },
  "icrs-classification": { "8fc7e8": ["Cartilage", "軟骨"] },
  "brodsky-classification": { e07a5f: ["Where the bones and joints break down", "骨と関節がこわれる場所"] },
  "eichenholtz-classification": { e08a78: ["Inflamed bones", "炎症のある骨"], dd6f5a: ["Inflamed bones", "炎症のある骨"], eabf9c: ["Bones as the swelling settles", "腫れが引いてきた骨"] },
  "lawrence-botte-classification": { d9534f: ["Zone 1", "ゾーン 1"], e8a33d: ["Zone 2", "ゾーン 2"], "5b9bd5": ["Zone 3", "ゾーン 3"] },
  "torg-classification": { e58b84: ["Marrow canal", "髄腔"], "4f8fd0": ["Hardened bone in the canal", "髄腔の硬くなった骨"] },
  "myerson-classification": { e9b949: ["Rays displaced outward", "外側へずれた列"], "5fa8d3": ["Rays displaced inward", "内側へずれた列"] },
  "hawkins-classification": { e9b949: ["Body of the talus", "距骨体"], "5fa8d3": ["Head of the talus", "距骨頭"] },
  "congenital-vertical-talus": { f0a58a: ["Talus", "距骨"], "9cc4e4": ["Navicular", "舟状骨"] },
  "vertical-talus-dobbs": { f0a58a: ["Talus", "距骨"], "9cc4e4": ["Navicular", "舟状骨"] },
  "neer-classification": { e9b949: ["Head", "骨頭"], "5fa8d3": ["Greater tuberosity", "大結節"], "7cc27a": ["Lesser tuberosity", "小結節"], e8e0cf: ["Shaft", "骨幹"] },
  "distal-clavicle-plating": { e9b949: ["Lateral fragment", "外側の骨片"] },
  "proximal-humerus-reverse-arthroplasty": { e9b949: ["Head", "骨頭"], "5fa8d3": ["Greater tuberosity", "大結節"], "7cc27a": ["Lesser tuberosity", "小結節"], e8e0cf: ["Shaft", "骨幹"] },
  "samilson-prieto-classification": { e9b949: SPUR },
  "rockwood-classification": { e9b949: ["Clavicle", "鎖骨"] },
  "bigliani-classification": { e9b949: ["Front of the acromion", "肩峰の前方"] },
  "ideberg-classification": { d9534f: ["Rim of the glenoid", "関節窩の縁"], "5b9bd5": ["Lower part of the glenoid", "関節窩の下の部分"], e8a33d: ["Upper part of the glenoid", "関節窩の上の部分"], "7bbf6a": ["Scapular body", "肩甲骨体"], b07cc6: ["Small fragments", "細かい骨片"] },
  "dubberley-classification": { e9b949: ["Capitellum", "上腕骨小頭"], "6fa8dc": ["Trochlea", "滑車"], e07b6a: ["Broken bone at the back", "後ろの砕けた骨"] },
  "frykman-classification": { e9b949: ["Distal fragment", "遠位の骨片"], "5b9bd5": ["Fragment entering the radiocarpal joint", "橈骨手根関節に及ぶ骨片"], "7fb069": ["Fragment entering the distal radioulnar joint", "遠位橈尺関節に及ぶ骨片"], d9534f: ["Ulnar styloid", "尺骨茎状突起"] },
  "scaphocapitate-syndrome": { "8fc3e8": ["Capitate", "有頭骨"] },
  "scaphocapitate-fixation": { "8fc3e8": ["Capitate", "有頭骨"] },
  "cleft-hand-reconstruction": { f0bd8c: ["Index ray that is moved", "移す示指"] },
  "macrodactyly-ray-resection": { f0bd8c: ["Index ray that is moved", "移す示指"] },
  "nalebuff-thumb-classification": { e9b949: ["Proximal phalanx of the thumb", "母指の基節骨"] },
  "lichtman-classification": { "8fb7d9": ["Changes visible only on MRI", "MRI だけで見える変化"] },
  "mayfield-classification": { e9b949: ["Scaphoid", "舟状骨"], d9534f: ["Lunate", "月状骨"], "5b9bd5": ["Capitate", "有頭骨"], "7fb069": ["Triquetrum", "三角骨"] },
  "nalebuff-swan-neck-classification": { e9b949: ["Middle and distal phalanges", "中節骨と末節骨"] },
  "fielding-hawkins-classification": { f0bd8c: ["Atlas (C1)", "環椎 (C1)"], "9db7d5": ["Axis (C2)", "軸椎 (C2)"] },
  "atlantoaxial-rotatory-fixation": { f0bd8c: ["Atlas (C1)", "環椎 (C1)"] },
  "atlantoaxial-traction-reduction": { f0bd8c: ["Atlas (C1)", "環椎 (C1)"] },
  "traynelis-classification": { f0bd8c: ["Atlas (C1)", "環椎 (C1)"] },
};

/** 部品 (描いた画面から集めた名前) と色から、その名前を引く。決めていない組は undefined */
export function legendName(id: string, part: string, color: string, classification: boolean): Localized<string> | undefined {
  const own = part === "bone" ? (fragmentName(id, color) ?? LEGEND_CASES[id]?.[color] ?? BONE[color] ?? (classification ? FRAGMENTS : undefined)) : (LEGEND_OWN[id]?.[part] ?? LEGEND_PARTS[part] ?? LEGEND_PARTS[part.split("-")[0]]); // `cyst-facet` のような名前は前の語で引く
  const name = own && !Array.isArray(own) ? ((own as Record<string, Name>)[color] ?? (own as Record<string, Name>)["*"] ?? COMMON[color]) : (own ?? COMMON[color]);
  return name && { en: (name as Name)[0], ja: (name as Name)[1] };
}

/** その症例の図で、骨以外のもの、色を付けた骨、作図の線が何かの一覧。金属のインプラントは入れない。色を付けたものがなければ空 */
export function caseLegend(s: { id: string; classification?: boolean; before?: SceneSpec; steps?: SceneSpec[]; after?: SceneSpec }): LegendItem[] {
  const byColor = new Map<string, Localized<string>[]>();
  const cut: LegendItem[] = [];
  for (const key of LEGEND_COLORS[s.id]?.split(" ") ?? []) {
    const [part, color] = key.split(":");
    const name = legendName(s.id, part, color, !!s.classification);
    if (!name) continue;
    if (part === "cutline") {
      cut.push({ colors: [`#${color}`], name, line: true });
      continue;
    }
    const names = byColor.get(color) ?? [];
    if (!names.some((n) => n.en === name.en)) names.push(name);
    byColor.set(color, names);
  }
  const items: LegendItem[] = [];
  for (const [color, names] of byColor) {
    const name = { en: names.map((n) => n.en).join(", "), ja: names.map((n) => n.ja).join("、") };
    const same = items.find((x) => x.name.en === name.en);
    if (color === "vertex") items.push({ colors: [], name });
    else if (same) same.colors.push(`#${color}`);
    else items.push({ colors: [`#${color}`], name });
  }
  const lines = new Map<string, Localized<string>[]>();
  for (const kind of new Set([s.before, ...(s.steps ?? []), s.after].flatMap((x) => x?.overlays ?? [])))
    for (const [color, en, ja] of LINE_LEGEND[kind]) {
      const names = lines.get(color) ?? [];
      if (!names.some((n) => n.en === en)) lines.set(color, [...names, { en, ja }]);
    }
  for (const [color, names] of lines) items.push({ colors: [`#${color}`], name: { en: names.map((n) => n.en).join(" / "), ja: names.map((n) => n.ja).join(" / ") }, line: true });
  items.push(...cut);
  return items;
}
