import type { ClawStage } from "./clawHand";
import type { BoneLesion } from "./boneLesions";
import type { EnnekingStage } from "./ennekingStage";
import type { EnnekingMargin } from "./ennekingMargin";
import type { CalfStage } from "./calfStrain";
import type { MorelStage } from "./morelLavallee";
import type { HealingStage } from "./fractureHealing";
import type { LodwickType } from "./lodwick";
import type { MeniscalTear } from "./meniscalTears";
import type { CampanacciGrade } from "./campanacci";
import type { GrafType } from "./graf";
import type { ForearmStage } from "./forearmCompartments";
import type { BilskyGrade, DiscShape, EllmanType, GoutallierStage, LeeGrade, SchizasGrade } from "./crossSection";
import type { CamptodactylyStage } from "./camptodactyly";
import type { MacrodactylyStage } from "./macrodactyly";
import type { FemoralCutaneousStage } from "./lateralFemoralCutaneous";
import type { FlailSpec } from "./flail";
import type { SternumSpec } from "./sternum";
import type { ScmId, TorticollisSpec } from "./torticollis";
import type { GlomusStage } from "./glomusTumor";
import type { ConstrictionStage } from "./constrictionRing";
import type { SyndactylyStage } from "./syndactyly";
import type { KneeContracture } from "./kneeContracture";
import type { PrepatellarBursaState } from "./prepatellarBursa";
import type { FlexorSheathState } from "./flexorSheath";
import type { OlecranonBursaState } from "./olecranonBursa";
import type { TophusState } from "./tophus";
import type { SymphysisState } from "./symphysis";
import type { TgctState } from "./tgct";
import type { HipCapsuleState } from "./hipCapsule";
import type { PiriformisState } from "./piriformis";
import type { MilgramStage } from "./kneePouch";
import type { WasselType } from "./polydactyly";
import type { MovedMuscle } from "./trapeziusPalsy";
import type { AclRevisionStage } from "./aclRevision";
import type { Posture } from "./radialPalsy";
import type { ToePosture } from "./lesserToe";
import type { TriggerThumb } from "./triggerThumb";
import type { BrookerStage } from "./brooker";
import type { PalmerType } from "./palmer";
import type { QuadrilateralStage } from "./quadrilateralSpace";
import type { GruberType } from "./thoracicOutlet";
import type { GustiloType } from "./compartments";
import type { CutPlane } from "./deform";
import type { Pose } from "./pose";
import type { Side } from "./types";

/*
 * 疾患・術式を「状態」として宣言的に書くための型。three.js には依存しない。
 * AtlasViewer.applyScene() / animateScene() がこれを描画する。
 */

// ------------------------------------------------------------ 骨の変形 (骨折など)

export type MorphKind = "wedge" | "biconcave" | "crush" | "burst" | "erosion" | "hemivertebra" | "narrowCanal";

export interface MorphSpec {
  bone: string;
  kind: MorphKind;
  /** 椎体高の減少率 (0–1)。wedge は前壁、biconcave は中央、crush / burst は全体。 */
  amount: number;
  /** narrowCanal (軟骨無形成症。椎弓根が短く、左右の間が狭い): 脊柱管の横径の半分 (mm)。amount は、椎弓が前へ寄る量 / 脊柱管の前後径 */
  halfWidth?: number;
  /** burst: 後壁骨片の脊柱管内への突出 (mm) */
  retropulsion?: number;
  /** erosion (感染による終板破壊): 壊れる側の終板。amount はいちばん深い所の深さ / 椎体高。省略で "sup" */
  endplate?: "sup" | "inf";
  /** hemivertebra (半椎体。先天性の楔形の椎骨): 育っている側 (側弯の凸側)。amount は 1 で半分が無い形。省略で "R" */
  side?: Side;
  /** hemivertebra: 切除したあとに隙間を閉じた割合 (0–1)。1 で、上の椎骨が半椎体の高さだけ下がり、傾きが無くなる */
  closed?: number;
}

// ------------------------------------------------------------ 骨切り・除圧

export type CutKind =
  | "laminectomy" // 椎弓切除 (椎弓と棘突起)
  | "hemilaminectomy" // 片側椎弓切除
  | "laminotomy" // 開窓 (上位椎弓の下半分 / 下位椎弓の上縁)
  | "tubular" // 円筒レトラクターの延長上の骨を削る (MED)
  | "facetectomy" // 椎間関節切除 (TLIF)
  | "ponte" // Ponte 骨切り (SPO): 上下の椎間関節と椎弓の一部
  | "pso" // 椎弓根骨切り術 (楔状)
  | "chance" // Chance 骨折 (水平に割れて屈曲)
  | "corpectomy" // 椎体亜全摘
  | "vcr" // 全脊椎骨切り (椎骨ごと切除)
  | "foraminotomy" // 椎間孔拡大術 (keyhole: 椎間関節の内側だけを丸く削る)
  | "parsDefect" // 分離 (関節突起間部の欠損)
  | "dens" // 歯突起骨折 (Anderson–D'Alonzo II 型。C2 だけ)
  | "hangman" // C2 の両側の関節突起間部骨折 (C2 だけ)
  | "jefferson" // 環椎破裂骨折 (前弓・後弓が両側で折れ、外側塊が外へ開く。C1 だけ)
  | "spinousSplit" // 棘突起縦割: 棘突起を正中で割り、付け根で椎弓から離して左右へよける
  | "laminoplastyOpen" // 片開き式椎弓形成術 (平林法)
  | "laminoplastyFrench"; // 棘突起縦割式椎弓形成術 (黒川法)

export interface CutSpec {
  bone: string;
  kind: CutKind;
  /** 片側の処置の側 / 片開きの開く側 / corpectomy の進入側 (側方から。前方の殻と反対側の壁を残す) */
  side?: Side;
  /** laminotomy / tubular / facetectomy / ponte / foraminotomy: 上位椎の下部 ("inferior") か下位椎の上部 ("superior") か。腰椎の laminectomy の "inferior" は、頭側の椎弓を左右つながったまま残す */
  part?: "inferior" | "superior";
  /**
   * laminectomy / corpectomy: 正中から切除する幅 (mm)。
   * 省略で、laminectomy は腰椎では関節突起間部を 5 mm 残す幅・ほかは椎弓の外側縁まで、corpectomy は椎体の幅の全部
   */
  halfWidth?: number;
  /** 椎弓形成: 開いた所のスペーサーを描く (既定 true) */
  spacer?: boolean;
  /** parsDefect: 裂け目に骨を移植する */
  graft?: boolean;
  /** tubular: 円筒の外径 (mm、既定 16) */
  diameter?: number;
  /** laminotomy: 棘突起の付け根を残さず、左右をつないだ 1 つの窓にする (棘突起縦割のあと。side は要らない) */
  midline?: boolean;
  /** laminotomy: 片側 (side) から入り、棘突起の付け根をくぐって反対側の椎弓の内側も削る (片側進入両側除圧) */
  overTheTop?: boolean;
  /** pso の矯正角・chance の開大角・椎弓形成の開大角・spinousSplit で外へ倒す角・dens の屈曲 (+) / 伸展 (−) (度) */
  angle?: number;
  /** dens: 歯突起の前方 (+) / 後方 (−) への転位、jefferson: 片側の外側塊の外方への転位、spinousSplit: 片側の棘突起を外へよける距離 (mm) */
  displacement?: number;
}

// ------------------------------------------------------------ 椎骨以外の骨折

/** 骨片。数値は骨の局所座標 (l: 外側, u: 近位, a: 前。`limbAxes`)、mm と度。 */
export interface FragmentSpec {
  /** 骨片の範囲: すべての平面の表側 (n·p > k)。空なら残り全部 */
  planes: CutPlane[];
  /** 回転の中心 (既定は局所座標の原点) */
  pivot?: [l: number, u: number, a: number];
  /** l・u・a 軸まわりの回転。u +: 前面が外側へ (外旋)、a +: 外側が近位へ (骨頭側の骨片なら内反) */
  rotate?: [l: number, u: number, a: number];
  shift?: [l: number, u: number, a: number];
  /** 1 つのモデルに離れた骨が並ぶとき (指骨)、重心が範囲に入る骨を、平面で切らずに丸ごとこの骨片にする */
  whole?: boolean;
  /** 切除する (赤い半透明で残す) */
  removed?: boolean;
  /** 骨ではなく人工関節の部品や、詰めた移植骨、壊死した骨、軟骨として描く (もとの骨の形のまま、材料だけを変える) */
  material?: "metal" | "polyethylene" | "graft" | "necrotic" | /** 線維性骨異形成の骨 */ "fibrous" | "cartilage" | "stress" | "cement" | "ceramic";
  /** 骨片の色 (#rrggbb)。分類の図で、どの部分が動いたかを見分けるため */
  tint?: string;
  /** tint の色を付けた骨片を透かす (中の人工関節などが見えるように) */
  clear?: boolean;
  /** 骨切りの前からあった骨片 (内反股の三角形の骨片など)。境目に、切った印の赤い線を引かない */
  native?: boolean;
}

/** 四肢の骨の骨折。fragments は前のものほど優先する。 */
export interface FractureSpec {
  bone: string;
  /** 別の骨の局所座標で書くとき、その骨 (鎖骨骨折で、外側の骨片と一緒に動く肩甲骨と上腕骨など) */
  frame?: string;
  /** 骨片に分ける前に、骨を前額面で滑らかに曲げる (内反膝など)。from から to (u 座標) の間で曲がり、angle +: 遠位が外側へ (外反)。fine: 曲がる所の面を細かく割る */
  bend?: { from: number; to: number; angle: number; fine?: boolean };
  /** bend より先に当てる、2 つ目の曲がり (大腿骨と脛骨の両方が曲がるくる病で、脛骨の曲がりに使う)。at: 支点の l 座標 */
  bow?: { from: number; to: number; angle: number; at: number };
  /** 骨片に分ける前に、原点のまわりを前額面で滑らかに回す (寛骨臼形成不全など)。原点から from までは angle だけ回り、to で 0 になる。angle +: 上の点が内側へ */
  turn?: { from: number; to: number; angle: number };
  /**
   * 骨頭と頸部の境の膨らみ (cam 型)。原点 (骨頭の中心) から dir の向きを中心に half 度までの範囲で、
   * center があれば原点の代わりにそこから測る (踵骨の後上方の突出など)。
   * 面を半径 radius − 4 から radius + rise まで (中心ほど高く) 埋める。もとから外にある面は動かない。amount: 0 でもとの形、1 で膨らんだ形
   */
  bump?: { center?: [number, number, number]; dir: [number, number, number]; half: number; radius: number; rise: number; amount: number; /** 円錐の範囲を球に膨らませるかわりに、center (骨の表面) から radius までを dir の向きへなだらかに厚くする (half は使わない) */ swell?: boolean; /** 骨の面が粗い所で、膨らむ範囲だけを細かく割って滑らかにする */ fine?: boolean; /** swell をもう 1 か所にも同じ向き・広さで当てる (両側の横突起など) */ twin?: { center: [number, number, number]; amount: number } };
  /**
   * 骨頭を平たくする (ペルテス病)。center: 骨頭の中心、base: center からの高さ (mm)。これより上を縮める。
   * loss: 高さの減る割合、lateral: 外側の柱でさらに減る割合、widen: 外側と前後へ広がる割合。amount: 0 でもとの形、1 で平たい形
   */
  flatten?: { center: [number, number, number]; base: number; loss: number; lateral: number; widen: number; amount: number };
  /**
   * 成長軟骨の一部が早く閉じて、その側だけ短く育った形 (マーデルング変形)。u 座標が from から to へ向けて効き、
   * edge (l, a) から内側へ 1 mm ごとに slope[0]、掌側へ 1 mm ごとに slope[1] だけ近位へ寄る。amount: 0 でもとの形、1 で変形した形
   */
  tether?: { from: number; to: number; edge: [number, number]; slope: [number, number]; amount: number };
  /** 骨幹の一部がやせて細くなった形 (先天性脛骨偽関節など)。at: 骨幹の中心、half: 上下に効く長さ (mm)、amount: いちばん細い所で減る太さの割合 (0〜1。負の値は膨らむ割合) */
  waist?: { at: [number, number, number]; half: number; amount: number };
  /** 骨の長軸のまわりのねじれ (大腿骨の前捻の過大など)。u 座標が from から to へ向けてねじれ、to より遠位は angle 度回る。+: 遠位の前面が外側へ (外旋) */
  twist?: { from: number; to: number; angle: number };
  /** 骨の長さの違い (脚長差)。zones: [上の端の u 座標, 下の端, 伸ばす長さ mm (負なら縮む)]。その範囲を一様に伸ばし、下の端より遠位はそのままずれる。amount: 0 でもとの長さ、1 で zones のとおり */
  stretch?: { zones: [number, number, number][]; amount: number };
  /** 骨全体の小ささ (母指形成不全)。center から測って、長さ (u) と太さ (l・a) を何倍にするか */
  shrink?: { center: [number, number, number]; length: number; width: number };
  /** 大腿骨の頸部の曲がり (小児の内反股)。pivot: 頸部の付け根、dir: 骨頭への向き、その向きに from から to (mm) の間で曲がり、先は angle 度回る。angle +: 骨頭が下がる (内反) */
  neck?: { pivot: [number, number, number]; dir: [number, number, number]; from: number; to: number; angle: number };
  /**
   * 寛骨臼の底が骨盤の内側へ押し出された形 (寛骨臼底突出)。原点 (骨頭の中心) から dir の向きの 66 度以内を depth mm ずらし、100 度までと、
   * 原点から 38 mm より外 (75 mm まで) へ向けてなだらかに消す。amount: 0 でもとの形、1 で押し出された形
   */
  protrude?: { dir: [number, number, number]; depth: number; amount: number };
  /** 関節面のすり減り。center を中心とする半径 radius の球 (すり減らす相手の骨頭) の内側に入る面を、dir の向きへ球の面まで後退させる。near の範囲の点だけに効く */
  hollow?: { center: [number, number, number]; radius: number; dir: [number, number, number]; near: { center: [number, number, number]; radius: number }; amount: number };
  fragments: FragmentSpec[];
  /** 骨折ではなく骨切り (推定値の書き方が変わり、まだ動いていない骨片の境目に赤い線を引く)。"shape": 図を作るために分けただけで、切った線を引かない。"cut": 動きにかかわらず、はじめの骨片の切り口の縁に引く (除いた分だけ寄せて、つながって見える骨) */
  osteotomy?: boolean | "shape" | "cut";
}

// ------------------------------------------------------------ 軟部組織・靱帯骨化

export type HerniaLocation = "central" | "paracentral" | "foraminal" | "extraforaminal";

export interface HerniaSpec {
  /** 椎間 (上位椎 ID) */
  joint: string;
  location: HerniaLocation;
  side?: Side;
  /** 大きさ (mm) */
  size?: number;
  /** 頭側 (+) / 尾側 (−) への移動 (mm) */
  migration?: number;
  /** 石灰化 (胸椎ヘルニアに多い)。骨化と同じ色で描く */
  calcified?: boolean;
}

/** 腫瘍・膿瘍のかたまり。椎体の大きさに合わせて置く。 */
export interface MassSpec {
  bone: string;
  /** hemangioma: 血管腫。body に置くと、太くなった縦の骨梁も描く */
  tissue: "tumor" | "hemangioma" | "abscess" | "cyst" | "pannus" | "contusion" | "vacuum";
  /** body: 椎体の中 / epidural: 椎体後面から脊柱管へ / paravertebral: 椎体の横 (side で片側) / disc: 下の椎間 / facet: 下の椎間関節の内側から脊柱管へ (side で左右) / intradural: 硬膜の内、脊髄の横 (side で左右。脊髄は反対側へ押される) / dens: 歯突起の後ろから C1 の脊柱管へ (bone は C2。脊髄は後ろへ押される) / intramedullary: 脊髄の中の、中心の傷 (断面で見える) / sacral: 下部仙骨から骨盤の中へ (bone は sacrum) / cleft: 椎体の中の、前へ広がる横長のすき間 / dumbbell: 下の椎間孔でくびれ、脊柱管の中と外の両側へふくらむ (side で左右) / interspinous: 下の椎骨との棘突起の間 / paraspinal: 下の椎間関節の中と、その後ろの筋の中 (side で左右) */
  site: "body" | "epidural" | "paravertebral" | "disc" | "facet" | "intradural" | "dens" | "intramedullary" | "sacral" | "cleft" | "dumbbell" | "interspinous" | "paraspinal";
  side?: Side;
  /** 大きさの倍率 (既定 1)。epidural と dens は厚み (mm、既定 5) */
  size?: number;
}

export type OpllType = "continuous" | "segmental" | "mixed" | "circumscribed";

export interface OpllSpec {
  from: string;
  to: string;
  type: OpllType;
  /** 最大の厚み (mm) */
  thickness: number;
}

/** 硬膜の後ろ (椎弓との間) に縦に広がる血腫・膿瘍 */
export interface EpiduralSpec {
  from: string;
  to: string;
  tissue: "hematoma" | "abscess";
  /** 最大の厚み (mm) */
  thickness: number;
}

/** 脊髄の中に髄液がたまった空洞 (脊髄空洞症)。from から to まで脊髄の中心に沿う */
export interface FilumSpec {
  /** 脊髄の下端の高さ。L1 の椎体の下のほうから下へ、椎骨いくつ分か (0.35: L1/2 の椎間、2.5: L3/4 の椎間) */
  conus: number;
  /** 終糸の太さ (直径 mm) */
  thickness: number;
  /** 切ったあとの、断端の間のすき間 (mm) */
  gap?: number;
}

export interface SyrinxSpec {
  from: string;
  to: string;
  /** 脊髄の太さに対する空洞の太さ (0–1) */
  width: number;
}

/** 小脳扁桃。大後頭孔より上なら正常、5 mm 以上下がるとキアリ奇形 I 型 */
export interface TonsilSpec {
  /** 大後頭孔の前後の縁を結ぶ線 (McRae 線) から先端までの距離 (mm)。負で線より上 */
  descent: number;
}

export interface LigamentSpec {
  /** 椎間 (上位椎 ID) */
  joint: string;
  /** 厚み (mm) */
  thickness: number;
  /** true で骨化 (OYL)、false で肥厚 (黄色靱帯肥厚) */
  ossified?: boolean;
  /** 片側だけ残す (反対側は切除済み: TLIF など)。省略で両側 */
  side?: Side;
}

/**
 * 神経根。硬膜管を出て外側陥凹を通り、椎弓根の下 (胸椎・腰椎) / 上 (頸椎) から椎間孔を出る。
 * 描けるのは C3–C8・T1–L5 と S1 (仙骨管に入る所まで)。
 */
export interface RootSpec {
  /** 根の名前 ("L5"、"C6"、"C8"、"S1") */
  root: string;
  /** 省略で両側 */
  side?: Side;
  /**
   * 圧迫される場所。橙色にして扁平にする。
   * hernia: 同じ側のヘルニアに押されて曲がる / recess: 外側陥凹 / foramen: 椎間孔
   */
  compressed?: "hernia" | "recess" | "foramen";
  /** 名前を表示する (両側のときは左だけに付ける) */
  label?: boolean;
  /** 名前を出す向き。CSS2DObject の center (0, 0 で点の右下。省略で中央) */
  labelCenter?: [number, number];
}

/** 骨のまわりの構造: 大腰筋、腹部大動脈と腸骨動脈、下大静脈と腸骨静脈、椎骨動脈、後頭骨 (環椎と一緒に動く) */
export type StructureId = "iliacus_L" | "sartorius_L" | "psoas_L" | "psoas_R" | "arteries" | "veins" | "vertebral_artery_L" | "vertebral_artery_R" | "occiput" | "sternum" | "first_ribs" | "trachea" | "chest_arteries" | "chest_veins" | "ribs" | "serratus_L" | "skull" | "teres_minor_L" | "teres_major_L" | "triceps_long_L" | "circumflex_artery_L" | ScmId | MovedMuscle;

/** 股関節の軟骨と骨棘。すり減ると、骨頭は 外上方へ動く (`HIP_MIGRATION`。fractures に `shiftedFemur` で書く) */
export interface HipJointSpec {
  side: Side;
  /** 外上方の軟骨のすり減り (0: 正常 – 1: ほとんどない) */
  wear?: number;
  /** 骨頭の縁の骨棘 (0–1) */
  femurSpurs?: number;
  /** 臼蓋の縁の骨棘 (0–1) */
  rimSpurs?: number;
}

/** 椎間板変性の Pfirrmann 分類 (1: 正常 〜 5: つぶれる) */
export type PfirrmannGrade = 1 | 2 | 3 | 4 | 5;

export interface SoftTissueSpec {
  /** 椎間板を表示 (既定 true) */
  discs?: boolean;
  /**
   * 切除した椎間板 (上位椎 ID)。描かない。
   * ケージ・人工椎間板・椎体置換ケージの椎間はビューアが自動で加える (replacedDiscs)
   */
  removed?: string[];
  /** 骨性に癒合した椎間 (強直性脊椎炎など)。上位椎 ID のリスト */
  ankylosed?: string[];
  /** 癒合した椎間の色 (椎骨に `tint` を付けたとき、そろえるため)。省略で骨の色 */
  ankylosedTint?: string;
  /** 変性して色が変わった椎間板 */
  degenerated?: string[];
  /** 椎間板を T2 強調像の信号の濃淡で描く (上位椎 ID → Pfirrmann の度数)。線維輪・髄核を分けて描くので、断面で使う */
  discSignal?: Record<string, PfirrmannGrade>;
  /** 脊髄・硬膜管を表示 (既定 true) */
  cord?: boolean;
  /** 脊髄の圧迫 (高位 → 残存径の割合 0–1) */
  cordCompression?: Record<string, number>;
  hernias?: HerniaSpec[];
  /** 腫瘍・膿瘍 */
  masses?: MassSpec[];
  /** 神経根 (既定では描かない) */
  roots?: RootSpec[];
  /** 骨のまわりの構造 (既定では描かない) */
  structures?: StructureId[];
  /** 名前を付ける高さ (椎骨の ID)。省くと構造ごとの既定の高さ */
  structureLabelAt?: string;
  opll?: OpllSpec;
  /** 脊柱管の後方に縦に広がる硬膜外の血腫・膿瘍 */
  epidural?: EpiduralSpec;
  /** 脊髄の中の空洞 */
  syrinx?: SyrinxSpec;
  /** 終糸 (脊髄の下端と仙骨をつなぐ糸)。指定すると、脊髄の下端の高さもここで決まる */
  filum?: FilumSpec;
  /** 小脳扁桃 */
  tonsils?: TonsilSpec;
  /** 大後頭孔の減圧: 後縁から後頭骨を切り取る (structures に occiput が要る) */
  craniectomy?: boolean;
  /** 歯突起と後頭顆をつなぐ翼状靱帯。fractured: その側の後頭顆の内側が靱帯に引かれて裂離する (structures に occiput が要る) */
  condyles?: { fractured?: Side; /** Anderson–Montesano 分類の型。1: 縦の力でつぶれる、2: 頭蓋底の骨折が伸びる、3: 裂離 (既定) */ type?: 1 | 2 | 3 };
  /** 環椎に対する後頭骨のずれ (mm。左・上・前)。環椎後頭関節の脱臼 (structures に occiput が要る) */
  occiputShift?: [number, number, number];
  /** この側の第1肋骨の中ほどを切り取る (structures に first_ribs が要る) */
  ribResection?: Side;
  /** 動揺胸郭。左の第4〜7肋骨を 2 か所で折る (structures に ribs が要る) */
  flail?: FlailSpec;
  /** 胸骨体の骨折 (structures に sternum が要る) */
  sternum?: SternumSpec;
  /** 筋性斜頸の、縮んだ胸鎖乳突筋 (structures にその側の sternocleidomastoid が要る) */
  torticollis?: TorticollisSpec;
  /** 麻痺して薄く色のあせた筋として描く構造 */
  paralysed?: StructureId[];
  /** 付着を肩甲棘へ移した筋 (Eden-Lange 変法) */
  transferred?: MovedMuscle[];
  /** 大後頭孔から環椎の高さの硬膜を開き、継ぎ当てを縫い付けて広げる */
  duraplasty?: boolean;
  /** 黄色靱帯骨化 / 肥厚 */
  flavum?: LigamentSpec[];
  /** DISH: 前縦靱帯の連続した骨化 (右前方) */
  dish?: { from: string; to: string };
  /** 股関節 (既定では描かない) */
  hips?: HipJointSpec[];
}

// ------------------------------------------------------------ インプラント

export type ScrewTechnique = "pedicle" | "cbt" /* 皮質骨軌道 (L4・L5) */ | "lateralMass" | "S1" | "S2AI" | "iliac";

export type CageType = "PLIF" | "TLIF" | "LLIF" | "OLIF" | "ALIF" | "ACDF" | "TDR";

export type ApproachKind =
  | "posterior" // 後方 (正中)
  | "posteriorBilateral" // 後方 両側傍正中 (PLIF)
  | "posterolateral" // 後外側 (TLIF)
  | "lateral" // 側方 経腰筋 (XLIF/LLIF)
  | "oblique" // 斜め前側方 (OLIF)
  | "anterior" // 前方 (ALIF / 頸椎前方)
  | "transforaminal" // 経椎間孔 (FESS/PELD)
  | "interlaminar"; // 椎弓間 (MED)

export type ImplantSpec =
  | { kind: "screw"; bone: string; side: Side; technique?: ScrewTechnique; diameter?: number; /** 正しい軌道から内側へずらす量 (mm。負で外側)。椎弓根の壁を破る逸脱を見せる */ medialShift?: number; /** 経皮的スクリューのスリーブ (皮膚まで伸びる筒) を描く */ sleeve?: boolean }
  | { kind: "odontoidScrew"; diameter?: number }
  | { kind: "parsScrew"; bone: "L5"; side: Side; diameter?: number } // 分離部を貫くスクリュー (Buck 法)
  | { kind: "occipitalPlate" } // 後頭骨のプレートと正中のスクリュー。左右の受けに rod がつながる (soft.structures に occiput が要る)
  | { kind: "rod"; side: Side; diameter?: number; /** 途中の椎骨には留めず、椎弓のうしろを渡す成長ロッド。中央に磁石で伸びる筒が付く */ growing?: boolean }
  | { kind: "tetherScrew"; bone: string; side: Side } // 椎体テザリングのスクリュー。凸側の横から椎体を貫く
  | { kind: "tether"; side: Side } // その頭をつなぐポリエチレンのひも
  | { kind: "cage"; joint: string; type: CageType; side?: Side; lordosis?: number }
  | { kind: "plate"; from: string; to: string }
  | { kind: "corpectomyCage"; above: string; below: string; /** 入れる向き (動きの見せ方だけ)。省略で前方 */ approach?: "anterior" | "lateral" | "posterolateral" }
  | { kind: "interspinous"; joint: string } // 棘突起間スペーサー
  | { kind: "epiphysisScrew"; side: Side; length: number } // 大腿骨頭すべり症の in situ 固定。骨端の中心を、成長軟板に直角に通る
  | { kind: "femoralNeckScrew"; side: Side; /** 1: 下 (内側皮質の上), 2: 上後方, 3: 上前方 */ index: 1 | 2 | 3 } // 頸部骨折のスクリュー
  | { kind: "hipStem"; side: Side; /** ステムの先で折れたとき、近位の骨片に付いたままにする */ proximal?: boolean; /** long: 骨折を越える長い先細りのステム (再置換用) */ long?: boolean; /** ゆるんで大腿骨から離れ、骨盤の側に残る */ loose?: boolean } // 人工骨頭・人工股関節の大腿骨ステム
  | { kind: "hipHead"; side: Side; proximal?: boolean; /** 直径 mm。既定はもとの骨頭と同じ (人工骨頭) */ diameter?: number; /** ゆるんだステムと一緒に骨盤の側に残る */ loose?: boolean; /** デュアルモビリティ: 小さな骨頭を包む、動くポリエチレンの大きな球の直径 mm */ dual?: number }
  | { kind: "acetabularCup"; side: Side; /** ゆるんでずれた量 (mm。l: 外側, u: 上, a: 前) */ shift?: [number, number, number]; /** 外転角・前捻角 (度、X 線像での定義。既定 40・15) */ inclination?: number; anteversion?: number; /** 組み合わせる骨頭の直径 mm */ head: number; /** デュアルモビリティ: 内側を磨いた金属の殻だけのカップ (head はポリエチレンの球の直径) */ dual?: boolean; label?: boolean } // 人工股関節の臼蓋カップとライナー
  | { kind: "femoralNail"; side: Side } // 大腿骨の短い髄内釘
  /** 骨形成不全症の、伸びる髄内ロッド (大転子と遠位の骨端にねじ込む) */ | { kind: "telescopicRod"; side: Side }
  | { kind: "elasticNail"; side: Side; from: "lateral" | "medial" } // 小児の大腿骨骨幹部骨折の弾性髄内釘。膝の上の外側か内側から入れる
  | { kind: "femoralShaftNail"; side: Side } // 大腿骨骨幹部の長い髄内釘
  | { kind: "femoralShaftLock"; side: Side; /** 1: 近位 (斜め), 2・3: 遠位 */ index: 1 | 2 | 3 } // その横止めスクリュー
  | { kind: "cmcTendonStrip"; side: Side } // 第1中手骨の骨孔に通した橈側手根屈筋腱の半分
  | { kind: "cmcTendonBall"; side: Side } // 大菱形骨を取った所に入れる、丸めた腱
  | { kind: "sinusTarsiImplant"; side: Side } // 足根洞にねじ込む部品 (距骨下関節制動術)
  | { kind: "heelSlideScrew"; side: Side } // 踵骨の内側移動骨切りのスクリュー
  | { kind: "ankleFusionScrew"; side: Side; at: "medial" | "lateral" | "posterior" } // 足関節固定術のスクリュー (脛骨から距骨へ)
  | { kind: "ankleProsthesis"; side: Side; part: "tibia" | "talus" | "insert" } // 人工足関節の部品
  | { kind: "femoralCerclage"; side: Side; /** 1: 上, 2: 下 */ index: 1 | 2 } // 転子下骨折を束ねる締結ワイヤー
  | { kind: "femoralLag"; side: Side } // 髄内釘を通って骨頭へ入るラグスクリュー
  | { kind: "hipScrewPlate"; side: Side } // スライディングヒップスクリューの、筒の付いたプレートと骨幹のスクリュー 4 本 (骨頭へ入る太いスクリューは femoralLag)
  | { kind: "femoralLock"; side: Side } // 髄内釘の遠位の横止めスクリュー
  | { kind: "tibialNail"; side: Side; /** 入れ替えた太い釘 */ thick?: boolean; /** このあと抜く釘 */ loose?: boolean } // 脛骨の髄内釘
  | { kind: "tibialLock"; side: Side; /** 1・2: 近位, 3・4: 遠位 */ index: 1 | 2 | 3 | 4; /** このあと抜くもの */ loose?: boolean } // その横止めスクリュー
  | { kind: "paoScrew"; side: Side; index: 1 | 2 | 3 } // 腸骨稜から寛骨臼の骨片へのスクリュー
  | { kind: "fibularPlate"; side: Side } // 腓骨遠位の外側プレートとスクリュー
  | { kind: "fibularLag"; side: Side } // 腓骨の骨折面を締めるラグスクリュー
  | { kind: "malleolarStressScrew"; side: Side; index: 1 | 2 } // 内果の疲労骨折のスクリュー
  | { kind: "malleolarScrew"; side: Side; index: 1 | 2 } // 内果のスクリュー
  | { kind: "lateralTibialPlate"; side: Side } // 脛骨高原骨折の外側プレートと骨幹のスクリュー
  | { kind: "raftScrews"; side: Side } // その近位で関節面を下から支えるスクリュー (4 本)
  | { kind: "mtp1Plate" | "mtp1LagScrew"; side: Side } // 母趾 MTP 関節固定術の背側プレートと、引き寄せスクリュー
  | { kind: "scarfScrews"; side: Side } // 第 1 中足骨のスカーフ法の 2 本のスクリュー
  | { kind: "chevronScrew"; side: Side } // 第 1 中足骨のシェブロン法の、頭のないスクリュー
  | { kind: "distalClaviclePlate"; side: Side } // 鎖骨遠位端の上面のプレートとスクリュー
  | { kind: "metatarsal1Plate"; side: Side } // 第 1 中足骨の近位骨切りの内側のプレートとスクリュー
  | { kind: "calcanealPlate"; side: Side } // 踵骨骨折の外側のプレートとスクリュー
  | { kind: "calcanealFacetScrews"; side: Side } // 後距踵関節面のすぐ下を、載距突起へ向かうスクリュー (2 本)
  | { kind: "metacarpalScrew"; side: Side; diameter?: number } // 第5中手骨頸部骨折の、髄内の頭のないスクリュー
  | { kind: "capitateScrew"; side: Side } // 有頭骨の頸部骨折のヘッドレススクリュー
  | { kind: "scaphoidScrew"; side: Side; diameter?: number } // 舟状骨骨折の、骨に埋まる頭のないスクリュー
  | { kind: "talarScrew"; side: Side; at: "medial" | "lateral" } // 距骨頸部のスクリュー (骨頭の縁から距骨体へ)
  | { kind: "lisfrancScrew"; side: Side } // 内側楔状骨から第2中足骨の基部へのスクリュー
  | { kind: "tmtPlate"; side: Side; ray: 2 | 3 } // 足根中足関節をまたぐ背側プレート
  | { kind: "tmtWire"; side: Side; ray: 4 | 5 } // 中足骨から立方骨への鋼線
  | { kind: "forearmPlate"; side: Side; bone: "radius" | "ulna"; for?: "monteggia" | "galeazzi" | "shortening" } // 前腕の骨幹部骨折のプレートとスクリュー (for: 尺骨の近位 / 橈骨の遠位寄りに当てる)
  | { kind: "wristProsthesis"; side: Side; part: "radius" | "carpus" | "insert" } // 人工手関節の部品 (特定の製品ではない)
  | { kind: "metatarsalCallus"; side: Side } // 第2中足骨の疲労骨折のまわりの仮骨 (大きさと形は推定)
  | { kind: "glenoidPlate"; side: Side } // 関節窩の骨折 (Ideberg II 型) で、外側縁のうしろに当てるプレート
  | { kind: "coracoidScrew"; side: Side } // 烏口突起の基部の骨折を頸部へ留めるスクリュー
  | { kind: "acWire"; side: Side } // 肩峰から鎖骨へ通し、肩鎖関節を仮止めする鋼線
  | { kind: "glenoidLagScrew"; side: Side } // 関節窩の下の骨片を頸部へ引き寄せるスクリュー
  | { kind: "gluteusAnchors"; side: Side } // 中殿筋腱を大転子に縫い付けるアンカーと糸
  | { kind: "scapularBodyPlate"; side: Side; border: "lateral" | "medial" } // 肩甲骨体部骨折の、外側縁・内側縁のうしろのプレート
  | { kind: "scapularNeckPlate"; side: Side } // 肩甲骨頸部骨折の、外側縁のうしろのプレート
  | { kind: "claviclePlate"; side: Side } // 鎖骨骨幹部骨折の上面のプレートとスクリュー
  | { kind: "glenoidBaseplate"; side: Side } // 反転型人工肩関節: 関節窩のベースプレートとスクリュー
  | { kind: "glenosphere"; side: Side } // 反転型人工肩関節: 関節窩側の球
  | { kind: "anatomicHead"; side: Side } // 解剖学的人工肩関節: 上腕骨のステムと骨頭
  | { kind: "glenoidLiner"; side: Side } // 解剖学的人工肩関節: 関節窩のポリエチレンの部品
  | { kind: "rootTunnel" | "rootSuture"; side: Side } // 内側半月板の後根の引き抜き縫合: 脛骨の骨孔と、通した糸・ボタン
  | { kind: "discoidSutures"; side: Side } // 形を整えた円板状半月の、ゆるい前の縁を関節包に縫い留める糸
  | { kind: "elbowProsthesis"; side: Side; part: "humeral" | "ulnar" } // 連結型 (半拘束型) の人工肘関節
  | { kind: "lesserRayWires"; side: Side } // 第2〜5列を趾の先から中足骨まで貫く鋼線 (リウマチの前足部)
  | { kind: "hammertoeWire"; side: Side } // 第2趾の PIP 関節固定の鋼線
  | { kind: "charcotBeam"; side: Side; column: "medial" | "lateral" } // 足の柱を縦に貫くボルト
  | { kind: "salterGraft"; side: Side } // Salter 骨盤骨切りの開いた所に入れるくさび形の骨
  | { kind: "salterWire"; side: Side; index: 1 | 2 }
  | { kind: "adductusGraft"; side: Side } // 内転足の骨切りで開いた内側楔状骨にはめる骨
  | { kind: "adductusWires"; side: Side } // 内側楔状骨と立方骨の骨切りを留める鋼線
  | { kind: "radiusWedgeGraft"; side: Side } // 橈骨遠位の矯正骨切りで開いた所に入れる骨
  | { kind: "cubitusPin"; side: Side; index: 1 | 2 | 3 } // 内反肘の矯正骨切りの鋼線
  | { kind: "posteriorMalleolarPlate"; side: Side } // 後果の骨片をうしろから支えるプレート
  | { kind: "metacarpalPlate"; side: Side } // 第4中手骨の背側のプレート
  | { kind: "elbowSpur"; side: Side; at: "olecranon" | "coronoid" | "olecranon_fossa" | "coronoid_fossa" | "loose" } // 変形性肘関節症の骨棘と遊離体 (loose。3 個)。入れる物ではなく病変
  | { kind: "ankleSpur"; side: Side; at: "tibia" | "talus" } // 足関節の前方インピンジメントの骨棘 (脛骨の前の縁と距骨の頸部)。入れる物ではなく病変
  | { kind: "acSpur"; side: Side; at: "clavicle" | "acromion" } // 肩鎖関節症の、下へ伸びる骨棘。入れる物ではなく病変
  | { kind: "calcificNeedle"; side: Side } // 石灰性腱炎: 棘上筋腱の石灰に刺した針
  | { kind: "tuberosityCerclage"; side: Side } // 骨折の反転型人工肩関節: 大結節と小結節をステムの首に束ねる糸
  | { kind: "reverseStem"; side: Side } // 反転型人工肩関節: 上腕骨のステムと受け皿
  | { kind: "humeralPlate"; side: Side } // 上腕骨近位の外側プレートと骨幹のスクリュー
  | { kind: "humeralHeadScrews"; side: Side } // その骨頭へのロッキングスクリュー (6 本)
  | { kind: "volarPlate"; side: Side } // 橈骨遠位の掌側プレートと骨幹のスクリュー
  | { kind: "volarPegs"; side: Side } // その遠位のロッキングスクリュー (4 本)
  | { kind: "medialTibialTray"; side: Side; part: "tray" | "insert" } // 単顆置換の脛骨の受け皿 / ポリエチレン
  | { kind: "protrusioGraft"; side: Side } // 沈みこんだ寛骨臼の底に詰めた移植骨 (切り取った骨頭を砕いたもの)
  | { kind: "pectoralisButtons"; side: Side } // 大胸筋腱を縫い付ける 3 個の皮質ボタンと糸
  | { kind: "radioulnarBridge"; side: Side } // 橈骨と尺骨の近位をつなぐ骨 (先天性橈尺骨癒合症)。骨を切ると遠位は前腕と一緒に回る
  | { kind: "synostosisWires"; side: Side } // 癒合部の骨切りを留める 2 本の鋼線
  | { kind: "trabeculae"; side: Side; part: "pelvis" | "head" | "neck" } // 主圧縮骨梁の向きを示す線 (骨盤・骨頭・頸部)
  | { kind: "osteoidOsteoma"; side: Side } // 大腿骨頸部の類骨骨腫の芯と、まわりの硬くなった骨
  | { kind: "ablationNeedle"; side: Side } // 芯まで進めた針 (外筒)
  | { kind: "ablationElectrode"; side: Side } // 芯に入れた電極の先と、焼ける範囲
  | { kind: "femoralMetastasis"; side: Side } // 大腿骨の転子下の外側の皮質を溶かす転移
  | { kind: "femoralTumor"; side: Side } // 大腿骨遠位の骨幹端の骨腫瘍と、骨の外へ出たかたまり (大きさと形は推定)
  | { kind: "distalFemoralReplacement"; side: Side } // 大腿骨遠位置換: 関節の部品と骨幹をつなぐ金属の胴と、髄腔に入れるステム
  | { kind: "tibialKeel"; side: Side; loose?: boolean } // 人工膝関節の脛骨コンポーネントのキール (受け皿は fractures の material で描く)
  | { kind: "tibialPlate"; side: Side } // 高位脛骨骨切り術の内側プレート
  | { kind: "posteriorIliacScrew"; side: Side } // 三日月骨折: 上後腸骨棘の近くから下前腸骨棘へ向かう、頭のある中空スクリュー
  | { kind: "iliosacralScrew"; side: Side; diameter?: number } // 腸骨の外側から S1 の椎体へ入るスクリュー
  | { kind: "transsacralScrew"; diameter?: number; /** 通す高さ (既定は S1) */ level?: "S1" | "S2" } // 左の腸骨から仙骨の椎体を通って右の腸骨へ抜けるスクリュー
  | { kind: "distalFemoralPlate"; side: Side } // 大腿骨遠位の外側ロッキングプレート
  | { kind: "condyleScrews"; side: Side } // そのプレートの顆部のスクリュー
  | { kind: "aclTunnels"; side: Side } // 前十字靱帯の再建の骨孔 (管で示す)
  | { kind: "eminenceTunnel" | "eminenceSuture"; side: Side } // 脛骨の顆間隆起骨折: 骨端の中だけを通る 2 本の骨孔と、骨片を押さえて骨孔から前へ引き出す糸
  | { kind: "meniscusSutures"; side: Side; /** 糸の本数 (既定 5)。0 なら、戻した裂け目の線だけ */ count?: number } // 内側半月板の断裂を縫い合わせる縦の糸
  | { kind: "mpflAnchors" | "mpflGraft"; side: Side } // 内側膝蓋大腿靱帯の再建: 膝蓋骨のアンカーと、大腿骨の孔に留めた移植腱
  | { kind: "retinaculumAnchors" | "retinaculumSutures"; side: Side } // 上腓骨筋支帯の縫着: 外果のうしろの縁のアンカー 3 本と、支帯に掛けた糸
  | { kind: "ankleAnchors" | "ankleSutures"; side: Side } // 足関節の外側靱帯の修復 (Broström 法): 腓骨のアンカーと、靱帯に掛けた糸
  | { kind: "heelAvulsionScrew"; side: Side; index: 1 | 2 } // 踵骨結節の裂離骨折を留める、ワッシャー付きの海綿骨スクリュー
  | { kind: "achillesSuture"; side: Side } // アキレス腱の縫合糸 (Krackow 法)。同じ側の jointLigaments の achilles が torn なら、離れた断端に掛けただけの形になる
  | { kind: "heelAnchors" | "heelSutures"; side: Side } // アキレス腱の付着部を付け直す 4 本のアンカーと、その間に掛けて腱を押さえる糸
  | { kind: "radialHeadScrew"; side: Side; index: 1 | 2; diameter?: number } // 橈骨頭の、頭を埋めたスクリュー
  | { kind: "radialHeadProsthesis"; side: Side } // 人工橈骨頭 (金属の頭と、頸部の中へ入る軸)
  | { kind: "hamateScrews"; side: Side } // 有鈎骨体部の背側の骨片を留める細いスクリュー 2 本
  | { kind: "metacarpalBaseWire"; side: Side } // 第5・第4・第3中手骨の底を横に貫く鋼線
  | { kind: "navicularPlate"; side: Side } // 足の舟状骨の背側の小さなプレート
  | { kind: "cuboidPlate"; side: Side } // 立方骨の外側の小さなプレート
  | { kind: "coronoidScrew"; side: Side } // 尺骨の後ろから鉤状突起の骨片を留めるスクリュー
  | { kind: "luclAnchor"; side: Side } // 外側上顆のアンカーと、外側尺側側副靱帯を引き寄せる糸
  | { kind: "hipLabrumAnchors"; side: Side } // 寛骨臼の縁に打つ 3 本のアンカーと、関節唇を回す糸
  | { kind: "coreDecompression"; side: Side } // 大腿骨頭の圧迫除去: 大転子の下の外側から壊死部へあけた 3 本の孔
  | { kind: "slapAnchors" | "slapSutures"; side: Side } // 上方の関節唇の修復: 二頭筋腱の付け根よりうしろのアンカー 2 本 / 関節唇を回す糸
  | { kind: "labrumAnchors" | "labrumSutures"; side: Side } // バンカート修復: 関節窩の縁のアンカー 3 本 / 関節唇を回す糸
  | { kind: "haloRing" | "haloVest" | "haloRods" } // ハローベスト: 頭の輪とピン / ベスト / 支柱
  | { kind: "hipFusionScrews"; side: Side } // 股関節固定術: 大腿骨から骨頭を貫いて腸骨へ入れる 3 本
  | { kind: "resurfacingHead"; side: Side } // 股関節の表面置換の骨頭の覆いと、頸部へ入る細い芯
  | { kind: "boneLesion"; side: Side; lesion: BoneLesion; /** 掻き出したあとの空洞、詰めた移植骨 */ filled?: "cavity" | "graft" } // 骨腫瘍・腫瘍に似た病変 (`boneLesions.ts`)
  | { kind: "tmtGraft"; side: Side } // 第2・3足根中足関節に詰めた骨の粒 (一次固定術)
  | { kind: "closingWedgePlate"; side: Side } // 外側楔状閉鎖式の高位脛骨骨切りの外側のプレート
  | { kind: "tibialFixatorPins" | "tibialFixatorBar"; side: Side } // 脛骨の骨幹の創外固定: ピン / つなぐ棒
  | { kind: "distalRadiusWires"; side: Side } // 橈骨遠位端骨折の鋼線 3 本
  | { kind: "patellaPlates"; side: Side } // 膝蓋骨の前の 2 枚の小さなプレート
  | { kind: "wristFixatorPins" | "wristFixatorBar"; side: Side } // 手関節をまたぐ創外固定: 橈骨と第2中手骨のピン / つなぐ棒
  | { kind: "retrogradeFemoralNail" | "retrogradeFemoralLocks"; side: Side } // 大腿骨の逆行性髄内釘 / 横止めスクリュー
  | { kind: "dorsalBridgePlate" | "dorsalBridgeScrews"; side: Side } // 橈骨の背側から第3中手骨までまたぐプレート / そのスクリュー
  | { kind: "c1RingRod" } // 環椎の左右の外側塊スクリューを横につなぐロッド (スクリューのあとに書く)
  | { kind: "fibularNail" | "fibularNailLocks"; side: Side } // 外果の先から入れる腓骨の髄内釘 / 横止めスクリュー
  | { kind: "phalanxFixatorPins" | "phalanxFixatorBar"; side: Side } // 示指の基節骨の創外固定: 橈背側から入れた 4 本のピン / つなぐ棒と留め具
  | { kind: "ankleFixatorPins" | "ankleFixatorBars"; side: Side } // 足関節をまたぐ創外固定: 脛骨の 2 本と踵骨を貫く 1 本のピン / ピンをつなぐ棒と留め具
  | { kind: "pilonPlate"; side: Side; face: "anterolateral" | "medial" } // ピロン骨折のプレート (前外側は関節面を支えるスクリューつき)
  | { kind: "blountWires"; side: Side } // ブラント病の脛骨の骨切りを留める、交差する 2 本の鋼線
  | { kind: "radialElasticNail"; side: Side; /** 先端が骨折部の手前にある (橈骨頭に入れる前) */ short?: boolean } // 小児の橈骨頸部骨折の弾性髄内釘 (橈骨の遠位から)
  | { kind: "ulnarElasticNail"; side: Side } // 小児の前腕両骨骨折の、尺骨の弾性髄内釘 (肘頭の外側から)
  | { kind: "humeralElasticNail"; side: Side; index: 1 | 2 } // 上腕骨の弾性髄内釘 (外側顆の上から)
  | { kind: "freibergWires"; side: Side } // フライバーグ病の楔状骨切りを留める 2 本の鋼線
  | { kind: "phalanxGraft"; side: Side } // 内軟骨腫を掻き出したあとの空洞に詰める移植骨
  | { kind: "antibioticBeads"; side: Side } // ブロディ膿瘍を掻き出したあとの空洞に詰める、抗菌薬入りのビーズ
  | { kind: "condylarCement"; side: Side } // 骨巨細胞腫を掻き出したあとの空洞に詰めるセメント
  | { kind: "tibialCone"; side: Side } // 人工膝関節の再置換で、脛骨の骨幹端の欠損を埋める多孔質の金属の筒
  | { kind: "revisionStem"; side: Side; bone: "femur" | "tibia" } // 人工膝関節の再置換で、骨幹まで届かせる長いステム
  | { kind: "lesserTuberosityFractureScrews"; side: Side } // 小結節骨折を留める 2 本のスクリューと座金
  | { kind: "lesserTuberosityScrews"; side: Side } // 骨頭のへこみへ移した小結節を留める 2 本のスクリュー
  | { kind: "drujPins"; side: Side } // 遠位橈尺関節を整復した位置で留める 2 本の鋼線
  | { kind: "capitellarScrew"; side: Side; index: 1 | 2 } // 上腕骨小頭の骨片を前から留める、ヘッドのないスクリュー
  | { kind: "syndesmoticScrew"; side: Side; index: 1 | 2 } // 遠位脛腓関節を留める、腓骨から脛骨へのスクリュー
  | { kind: "transferScrew"; side: Side; index: 1 | 2; /** 粗面を下げた分だけ下に入れる (mm) */ drop?: number } // 移した脛骨粗面を留めるスクリュー
  | { kind: "tibiofibularButton"; side: Side } // 近位脛腓関節をまたぐ糸と、両端のボタン
  | { kind: "segondScrew"; side: Side } // Segond 骨折の骨片を外側から留めるスクリュー
  | { kind: "pclChipScrew"; side: Side } // 後十字靱帯の付着部の骨片を、うしろから留めるスクリュー
  | { kind: "hoffaScrew"; side: Side; index: 1 | 2 } // 大腿骨外側顆の後ろの骨片を、前から留めるスクリュー
  | { kind: "asisScrew"; side: Side; index: 1 | 2 } // はがれた上前腸骨棘の骨端を留めるスクリュー
  | { kind: "aiisScrew"; side: Side; index: 1 | 2 } // はがれた下前腸骨棘の骨端を留めるスクリュー
  | { kind: "osAcromialeFixation"; side: Side; part: "screws" | "wire" } // 肩峰骨を留める 2 本の中空スクリューと、中を通して 8 の字に締めた鋼線
  | { kind: "trochlearTape"; side: Side } // 滑車形成術で、軟骨の板を新しい溝へ押さえるテープとアンカー
  | { kind: "trapeziumScrew"; side: Side; index: 1 | 2 } // 大菱形骨の割れ目をまたぐヘッドレススクリュー
  | { kind: "weilScrew"; side: Side } // ワイル骨切りを留めるスクリュー
  | { kind: "plantarPlateSutures"; side: Side } // 足底板を基節骨へ縫い付ける糸
  | { kind: "kneeSpurs"; side: Side; size: number } // 膝の関節の縁の骨棘。size: 半径の目安 (mm)
  | { kind: "cmcSpurs"; side: Side; size: number } // 母指 CM 関節の縁の骨棘。size: 半径の目安 (mm)
  | { kind: "sttSpurs"; side: Side } // STT 関節の縁の骨棘
  | { kind: "sttStaple"; side: Side; at: "trapezium" | "trapezoid" } // STT 関節の固定に使うステープル
  | { kind: "sttFiller"; side: Side; graft?: boolean } // 舟状骨の遠位を切り取ったすき間に詰めた腱 (graft は固定に使う移植骨)
  | { kind: "olecranonStressScrew"; side: Side; index: 1 | 2 } // 肘頭の疲労骨折のヘッドレススクリュー
  | { kind: "ischialScrew"; side: Side; index: 1 | 2 } // はがれた坐骨結節の骨端を留めるスクリュー
  | { kind: "hamstringAnchors"; side: Side } // ハムストリングの腱を坐骨結節に縫い付けるアンカーと糸
  | { kind: "femoralAugmentationPlate"; side: Side } // 髄内釘を残して外側に足すプレートと、釘をよけるスクリュー
  | { kind: "tibialRod"; side: Side } // 先天性脛骨偽関節に通す細い髄内のロッド
  | { kind: "tibialCuffGraft"; side: Side } // 先天性脛骨偽関節のつなぎ目を包む移植骨
  | { kind: "ringFixator"; side: Side; transport?: boolean } // 下腿の輪状の創外固定 (輪・鋼線・ねじ棒)。transport: 骨移送用に、中間の骨片にも輪を付ける
  | { kind: "tibialRegenerate"; side: Side; mature?: boolean } // 脛骨の骨切りの隙間にできる新しい骨。骨片の開きに合わせて伸びる。mature: 硬くなった骨 (やわらかい骨に重ねる)
  | { kind: "kneeFixatorPins" | "kneeFixatorBars"; side: Side } // 膝をまたぐ創外固定: 大腿骨と脛骨に 2 本ずつのピン / ピンをつなぐ棒と留め具
  | { kind: "supracondylarPin"; side: Side; index: 1 | 2 | 3 } // 上腕骨顆上骨折を外側から留める鋼線。1: 外側の柱、2・3: 内側の柱へ
  | { kind: "centralizationWire"; side: Side } // 内反手の中心化術: 尺骨から第3中手骨まで通す鋼線
  | { kind: "epiphysiodesisScrews"; side: Side } // 膝の上下の成長軟骨を縦に貫き、成長を止める 4 本のスクリュー
  | { kind: "growthPlate"; side: Side; at?: "humerus" | "femur" | "femurSplit" | "femurThrough" | "femurBar" | "tibia" | "radius" | "tillaux" | "triplane" | "tubercle"; /** 広がった成長軟骨 (くる病) */ wide?: boolean; crushed?: boolean } // 成長軟骨 (crushed: つぶれて薄くなった状態。骨の面からすこしはみ出す薄い板)。既定は橈骨遠位、ほかは移行期の脛骨遠位
  | { kind: "femoralHeadScrew"; side: Side; index: 1 | 2 } // 大腿骨頭骨折の骨片を留める、頭のないスクリュー
  | { kind: "accessoryNavicular"; side: Side; /** つなぎ目の軟骨が傷んでいる */ inflamed?: boolean } // 外脛骨 (II 型)。舟状骨結節に薄い軟骨でつながる小さな骨
  | { kind: "accessoryNavicularAnchor"; side: Side } // 外脛骨を取ったあと、後脛骨筋腱を舟状骨に縫い付けるアンカーと糸
  | { kind: "navicularScrew"; side: Side; index: 1 | 2 } // 足の舟状骨の疲労骨折を留めるスクリュー
  | { kind: "kneeOcdScrew"; side: Side; index: 1 | 2 } // 膝離断性骨軟骨炎のかけらを留める、頭のないスクリュー
  | { kind: "hindfootNail"; side: Side } // 脛骨・距骨・踵骨の固定術の髄内釘 (足底から逆行性に)
  | { kind: "hindfootLock"; side: Side; at: "calcaneal" | "talar" | "tibial1" | "tibial2" } // その横止めスクリュー
  | { kind: "drujScrew"; side: Side; index: 1 | 2 } // 尺骨頭を橈骨に留めるスクリュー (ソーヴェ・カパンジー法)
  | { kind: "chopartWire"; side: Side; at: "talonavicular1" | "talonavicular2" | "calcaneocuboid" } // ショパール関節の脱臼を留める鋼線。通り道は tripleScrew と同じ
  | { kind: "tripleScrew"; side: Side; at: "talonavicular1" | "talonavicular2" | "calcaneocuboid" } // 三関節固定術で、距骨下関節のほかの 2 つの関節を留める
  | { kind: "subtalarFusionScrew"; side: Side; index: 1 | 2 } // 距骨下関節固定術。踵の後ろから距骨の頸部 (1) と体部 (2) へ
  | { kind: "wornJoint"; side: Side; at: "styloid" | "scaphoidFossa" | "scaphocapitate" | "capitolunate" | "trapezium" | "metacarpal1" | "plafond" | "dome" | /** 内果と距骨の間 */ "malleolusGutter" | "talusGutter" | /** 足関節の外側の半分 */ "plafondLateral" | "domeLateral" | "subtalarCalcaneus" | "subtalarTalus" | "glenoid" | "drujRadius" | "drujUlna" | "impactionLunate" | "radiolunate" | "impactionUlna" | "patella" | "trochlea" | "elbowTrochlea" | "elbowCapitellum" | "elbowRadius" | "acClavicle" | "sttScaphoid" | "sttTrapezium" | "sttTrapezoid" } // 手関節・足関節・膝蓋大腿関節の傷んだ関節面 (骨の面を赤く塗る)
  | { kind: "fourCornerScrew"; side: Side; at: "capitolunate" | "triquetrocapitate" } // 四隅固定術のスクリュー
  | { kind: "wristFusionPlate"; side: Side } // 手関節の全固定術で、橈骨の背側から第3中手骨まで渡るプレート
  | { kind: "wristFusionGraft"; side: Side } // 手関節の全固定術で、骨のすき間に詰める移植骨
  | { kind: "lunotriquetralScrew"; side: Side; index: 1 | 2 } // 月状三角骨固定術の頭のないスクリュー (三角骨から月状骨へ)
  | { kind: "lunotriquetralGraft"; side: Side } // そのすき間に詰める移植骨
  | { kind: "fourCornerGraft"; side: Side } // 四隅固定術で骨のすき間に詰める移植骨
  | { kind: "tubercleScrew"; side: Side; index: 1 | 2 } // 脛骨結節の裂離骨折を前から後ろへ留めるスクリュー
  | { kind: "tibialPhysisPin"; side: Side; index: 1 | 2 } // 脛骨近位骨端線損傷を、骨幹端の内側 (1) と外側 (2) から留める鋼線
  | { kind: "canalSection"; grade: SchizasGrade } // L4/5 の輪切りに描く硬膜管・馬尾・黄色靱帯・脂肪 (Schizas 分類)。入れる物ではなく体の一部
  | { kind: "foramenSection"; grade: LeeGrade } // 左の L4/5 椎間孔の縦の断面に描く根・脂肪・椎間板・黄色靱帯 (Lee 分類)。体の一部
  | { kind: "bilskySection"; grade: BilskyGrade } // T10 の輪切りに描く腫瘍・硬膜管・脊髄 (Bilsky 分類)。体の一部
  | { kind: "discSection"; shape: DiscShape } // L4/5 の正中の縦断に描く椎間板と硬膜管 (ヘルニアの形)。体の一部
  | { kind: "campanacciSection"; grade: CampanacciGrade } // 左の大腿骨遠位の前額断に描く皮質と骨巨細胞腫 (Campanacci 分類)。体の一部
  | { kind: "calfSection"; stage: CalfStage } // ふくらはぎの矢状断に描く、腓腹筋・ヒラメ筋・アキレス腱と、肉離れの血腫
  | { kind: "morelSection"; stage: MorelStage } // 股関節の外側の前額断に描く、皮膚・脂肪・筋膜・筋と、はがれた所の液 (モレル・ラバレー病変)
  | { kind: "healingSection"; stage: HealingStage } // 大腿骨の骨幹の縦断に描く、骨折の治り方の模式図 (仮骨・プレートなど)
  | { kind: "lodwickSection"; type: LodwickType } // 同じ断面に描く、骨の壊れ方の型 (Lodwick 分類)。体の一部
  | { kind: "ennekingSection"; margin: EnnekingMargin } // 同じ断面に描く、腫瘍の切除縁の 4 つの型。体の一部と切る線
  | { kind: "ennekingStageSection"; stage: EnnekingStage } // 同じ断面に描く、骨の肉腫の病期。体の一部
  | { kind: "grafSection"; type: GrafType } // 乳児の左の股関節の超音波の模式図 (Graf 分類)。骨のモデルは隠して使う
  | { kind: "tendonSection"; tear?: EllmanType } // 左の棘上筋腱の縦の断面と、部分断裂の裂け目 (Ellman 分類)。体の一部
  | { kind: "forearmSection"; stage: ForearmStage } // 左の前腕の輪切りに描く筋区画・筋膜・皮膚・神経・血管。これも体の一部
  | { kind: "cuffSection"; stage: GoutallierStage } // 左の肩甲骨の輪切りに描く棘上筋と脂肪 (Goutallier 分類)。これも体の一部
  | { kind: "physealBar"; side: Side; fat?: boolean } // 大腿骨遠位の成長軟骨の外側をまたぐ骨の橋 (fat: 橋を削った穴に詰めた脂肪)。成長軟骨の残りは growthPlate の femurBar
  | { kind: "ringFdpAnchor" | "ringFdpSuture"; side: Side } // 薬指の深指屈筋腱の付け直し: 末節骨のアンカーと、腱に掛けた糸
  | { kind: "tricepsTunnels" | "tricepsSutures"; side: Side } // 上腕三頭筋腱の縫着: 肘頭を貫いて交差する 2 本の孔 / 腱にかがって孔に通し、尺骨のうしろで結ぶ糸
  | { kind: "guidedGrowthPlate"; side: Side; bone?: "femur"; /** 外側に置く (内反を治す) */ lateral?: boolean } // 脛骨近位 (bone: "femur" なら大腿骨遠位)の内側の成長軟骨をまたぐ 2 穴のプレートとスクリュー (成長を抑えて外反を治す)
  | { kind: "metaphysealScrew"; side: Side; index: 1 | 2 } // 大腿骨遠位の骨幹端の骨片を、成長軟骨に平行に留めるスクリュー
  | { kind: "hemiHamateScrew"; side: Side; index: 1 | 2 } // 中節骨にはめた有鈎骨の移植骨を留めるスクリュー
  | { kind: "triplaneScrew"; side: Side; at: "metaphysis" | "epiphysis" } // 三平面骨折のスクリュー
  | { kind: "epiphysealScrew"; side: Side } // 脛骨遠位の骨端を、成長軟骨に平行に留めるスクリュー
  | { kind: "siliconeMcp"; side: Side; finger: 2 | 3 | 4 | 5 } // MP 関節のシリコン人工関節
  | { kind: "madelungPin"; side: Side; index: 1 | 2 } // マーデルング変形のドーム状骨切りを留める鋼線
  | { kind: "radiusPhysisPin"; side: Side; index: 1 | 2 } // 橈骨遠位骨端線損傷を茎状突起から留める鋼線
  | { kind: "lateralCondylePin"; side: Side; index: 1 | 2 } // 上腕骨外側顆骨折を外側から留める鋼線。1: 斜め上へ、2: 滑車へ
  | { kind: "rolandoPlate" | "rolandoScrews"; side: Side } // ローランド骨折の T 字プレート (骨幹のスクリュー付き) / 関節面の 2 つの骨片を寄せるスクリュー
  | { kind: "cleftWires"; side: Side } // 裂手で中指の位置へ移した示指の中手骨を留める 2 本の鋼線
  | { kind: "pollexWire"; side: Side } // 示指の母指化術で、中手骨の底から骨頭を通り基節骨へ入る鋼線
  | { kind: "polydactylyWire"; side: Side } // 母指多指症の再建で、母指の先から第1中手骨へ通す鋼線
  | { kind: "bennettWire"; side: Side; index: 1 | 2 } // ベネット骨折の鋼線。1: 第1中手骨から大菱形骨へ、2: 第1中手骨から第2中手骨へ
  | { kind: "phalanxWire"; side: Side; index: 1 | 2 } // 示指の基節骨骨折を留める交差鋼線。1: 橈側から、2: 尺側から
  | { kind: "dipFusionScrew"; side: Side } // 示指の DIP 関節固定の埋め込み型スクリュー (指先から中節骨へ)
  | { kind: "radialStyloidScrew"; side: Side; index: 1 | 2 } // 橈骨茎状突起の骨折を留める中空スクリュー
  | { kind: "talarBodyScrew"; side: Side; index: 1 | 2 } // 距骨体部骨折をまたぐヘッドレススクリュー
  | { kind: "talarProcessScrew"; side: Side; index: 1 | 2 } // 距骨外側突起の骨折を留める小径のスクリュー
  | { kind: "calcanealProcessScrew"; side: Side; index: 1 | 2 } // 踵骨前方突起の骨折を留める小径のスクリュー
  | { kind: "halluxPhalanxWire"; side: Side; index: 1 | 2 } // 母趾の基節骨骨折を留める交差鋼線。1: 内側から、2: 外側から
  | { kind: "buddyTape"; side: Side } // 第5趾を第4趾にまとめて巻くテープ
  | { kind: "metatarsalWire"; side: Side; ray: 2 | 3 | 4 } // 中足骨の骨幹部骨折を、根元の背側から骨頭まで髄腔を通して留める鋼線
  | { kind: "siliconePip"; side: Side } // 示指の PIP 関節のシリコン人工関節
  | { kind: "inducedMembrane"; side: Side } // 骨セメントのまわりにできた膜 (脛骨の欠損)
  | { kind: "olecranonPlate"; side: Side } // 肘頭のプレート (砕けた肘頭骨折)
  | { kind: "kneeFusionNail"; side: Side } // 膝関節固定術の長い髄内釘 (大転子から下腿まで)
  | { kind: "remplissageAnchors" | "remplissageSutures"; side: Side } // Hill–Sachs 損傷のくぼみに打つアンカーと、棘下筋腱を留める糸
  | { kind: "tendonTransferScrew"; side: Side } // 外側楔状骨の孔で、移した後脛骨筋腱を留めるスクリュー
  | { kind: "akinScrew"; side: Side } // 母趾の基節骨のくさび形の骨切りを留めるスクリュー
  | { kind: "shoulderFusionScrew"; side: Side; index: 1 | 2 | 3 | 4 } // 肩関節固定のスクリュー (1〜3: 骨頭から関節窩、4: 肩峰から骨頭)
  | { kind: "clavicleNail"; side: Side } // 鎖骨の弾性髄内釘 (内側の端の前から)
  | { kind: "meniscalTunnels" | "meniscalPlugs" | "meniscalGraftSutures"; side: Side } // 内側半月板移植の、脛骨の骨孔・移植した半月板の両端の骨栓・縁の糸
  | { kind: "lapidusScrew"; side: Side; index: 1 | 2 } // 第1足根中足関節の固定のスクリュー
  | { kind: "slingAnchor"; side: Side } // スワンネック変形の腱固定で、基節骨の掌側に入れるアンカー
  | { kind: "centralSlipAnchor" | "centralSlipSuture" | "pipWire"; side: Side } // 中央索の修復 (示指): 中節骨の付け根のアンカー / 腱にかけた糸 / 伸ばした PIP 関節を斜めに貫く鋼線
  | { kind: "malletBlockWire" | "malletJointWire"; side: Side } // 骨性槌指 (示指): 骨片のすぐ近位から中節骨の頭へ入れる鋼線 / 指先から DIP 関節を貫く鋼線
  | { kind: "flexorCoreSuture" | "flexorEdgeSuture"; side: Side } // 示指の屈筋腱の縫合: 腱の芯を通る糸 / 縁をぐるりと縫う糸
  | { kind: "plcTunnels" | "plcGraft"; side: Side } // 膝の後外側支持組織の再建: 大腿骨 2・腓骨 1・脛骨 1 の骨孔と、スクリューで留めた 2 本の移植腱
  | { kind: "mclTunnels" | "mclGraft"; side: Side } // 内側側副靱帯の再建: 大腿骨と脛骨の骨孔と、スクリューで留めた移植腱
  | { kind: "patellarTunnels" | "patellarSuture" | "quadricepsSuture"; side: Side } // 膝蓋腱・大腿四頭筋腱の縫合: 膝蓋骨に縦に通した孔と、腱にかがって孔に通し反対の端で結んだ糸
  | { kind: "scapholunateWires" | "lunotriquetralWire" | "scapholunateAnchor" | "scapholunateSuture"; side: Side } // 舟状月状骨靱帯の修復: 舟状骨から月状骨・有頭骨への鋼線 (lunotriquetralWire は三角骨から月状骨へ) と、舟状骨のアンカー・糸
  | { kind: "tfccTunnel" | "tfccSuture"; side: Side } // 三角線維軟骨の縫い付け: 尺側から小窩への 2 本の骨孔と、通した糸
  | { kind: "deltoidAnchor" | "deltoidSuture"; side: Side } // 三角靱帯の修復: 内果に打つアンカーと、靱帯にかがる糸
  | { kind: "thumbUclAnchor" | "thumbUclSuture"; side: Side } // 母指の尺側側副靱帯の修復: 基節骨の底に打つアンカーと、靱帯にかがる糸
  | { kind: "bicepsTenodesisAnchor" | "bicepsTenodesisSuture"; side: Side } // 長頭腱の固定: 上腕骨の溝の下のアンカーと、腱を留める糸
  | { kind: "cavusScrew"; side: Side; at: "heel" | "ray" } // 凹足の骨切りのスクリュー: heel は踵骨、ray は第1中足骨の付け根
  | { kind: "bicepsTunnel" | "bicepsButton"; side: Side } // 上腕二頭筋遠位腱の縫着: 橈骨粗面の孔と、反対側の皮質に掛けたボタン・糸
  | { kind: "epicondyleScrew"; side: Side } // 上腕骨内側上顆の骨折を留めるスクリュー
  | { kind: "uclTunnels" | "uclGraft"; side: Side } // 肘の内側側副靱帯の再建 (ドッキング法): 尺骨と上腕骨の骨孔と、通した移植腱・糸
  | { kind: "tuberosityAnchors" | "tuberositySutures"; side: Side } // 大結節骨折を挟んで打つアンカー (骨片の内側と下) と、骨片を押さえる糸
  | { kind: "cuffAnchors" | "cuffSutures"; side: Side } // 腱板修復術のアンカー (内側列と外側列) と、腱を押さえる糸
  | { kind: "jonesScrew"; side: Side } // 第5中足骨基部骨折の髄内スクリュー
  | { kind: "valgusOsteotomyPlate"; side: Side } // 小児の内反股の外反骨切りのプレートとスクリュー
  | { kind: "varusOsteotomyPlate"; side: Side } // 大腿骨近位の内反骨切りのプレートとスクリュー
  | { kind: "humeralNail" | "humeralNailLocks"; side: Side; /** 近位部の骨折に使う短い釘 */ short?: boolean } // 上腕骨の順行性の髄内釘と、上下の横止めスクリュー
  | { kind: "humeralShaftPlate"; side: Side } // 上腕骨骨幹部のうしろのプレートとスクリュー
  | { kind: "trapeziusGraft" | "trapeziusGraftSutures" | "trapeziusWeave"; side: Side } // 下部僧帽筋の移行術: 大結節へつなぐ移植腱、大結節で押さえる糸、筋の腱と縫い合わせる糸
  | { kind: "capsuleGraft" | "capsuleAnchors" | "capsuleSutures"; side: Side } // 上方関節包再建術: 関節窩の上から大結節へ張る移植した膜、関節窩のアンカー、大結節側で膜を押さえる糸
  | { kind: "subscapularisAnchors" | "subscapularisSutures"; side: Side } // 肩甲下筋腱の修復: 小結節の 2 本のアンカーと、腱を押さえる糸
  | { kind: "pclTunnels" | "pclGraft"; side: Side } // 後十字靱帯の再建の骨孔と移植腱
  | { kind: "aclGraft"; side: Side } // 骨孔に通した移植腱と、大腿骨の外側のボタン、脛骨のスクリュー
  | { kind: "sternoclavicularGraft"; side: Side } // 鎖骨の内側端と胸骨柄の孔に 8 の字に通した移植腱 (soft.structures に sternum が要る)
  | { kind: "ccButtons"; side: Side } // 鎖骨と烏口突起の孔に通したテープと、両端のボタン
  | { kind: "latarjetScrews"; side: Side } // 移した烏口突起を関節窩の前縁に留める 2 本のスクリュー
  | { kind: "brimPlate"; side: Side } // 骨盤の分界線に沿うプレート (仙腸関節の前から恥骨体)
  | { kind: "anteriorColumnScrew"; side: Side } // 関節の上の腸骨の外側から、前柱を通って恥骨上枝へ入るスクリュー
  | { kind: "columnScrews"; side: Side } // 後柱のスクリューと、前下腸骨棘から関節の上を通るスクリュー
  | { kind: "distalHumeralPlate"; side: Side; face: "medial" | "lateral" } // 上腕骨遠位の内側の柱 / 外側の柱の後面のプレート
  | { kind: "distalHumeralScrews"; side: Side } // 上腕骨遠位の関節の高さのスクリュー
  | { kind: "tensionBand"; bone: "patella" | "olecranon"; side: Side } // 引き寄せ締結法: 2 本のピンと 8 の字の鋼線
  | { kind: "posteriorWallPlate"; side: Side } // 寛骨臼の後壁を外から押さえるプレートと、坐骨・腸骨へのスクリュー
  | { kind: "posteriorWallLag"; side: Side } // 後壁の骨片を留めるスクリュー (2 本)
  | { kind: "pelvicFixatorPin"; side: Side } // 骨盤の前方創外固定: 寛骨臼の上のピン
  | { kind: "pelvicFixatorBars" } // 左右のピンをつなぐ棒と留め具
  | { kind: "symphysealPlate" } // 恥骨結合の上面のプレートとスクリュー
  | { kind: "siImplant"; side: Side } // 仙腸関節を貫く三角柱のインプラント (3 本)
  | { kind: "cement"; bone: string; fill?: number }
  | { kind: "tube"; joint: string; approach: ApproachKind; side?: Side; diameter?: number };

export interface ArrowSpec {
  joint: string;
  approach: ApproachKind;
  side?: Side;
  label?: string;
}

// ------------------------------------------------------------ 状態

/** 局所後弯の作図を描ける範囲 (上の椎体の上面と、下の椎体の下面) */
export const KYPHOSIS_RANGES = ["T12-L2", "L1-L3", "T11-T12", "L3-L4", "T12-L1", "T11-L1", "T9-T11"] as const;
export type OverlayKind = `LK-${(typeof KYPHOSIS_RANGES)[number]}` | "femoralVersionL" | "cobbT12L2" | "symphysis" | "ulnarVarianceL" | "legLength" | "meyerding" | "croweL" | "ihdiL" | "tonnisDdhL" | "pauwels1L" | "pauwels2L" | "pauwels3L" | "lateralWallA1L" | "lateralWallA2L" | "pelvic" | "lordosis" | "kyphosis" | "sva" | "coronal" | "cervical" | "atlantoaxial" | "mcrae" | "neckShaftL" | "tipApexL" | "legAxisL" | "centerEdgeL" | "ilioischialL" | "ilioischialBrokenL" | "kleinL" | "alphaL" | "radiocapitellarL" | "humeralLineL" | "wristL" | "humeralNeckL" | "carryingL" | "patellaHeightL" | "boehlerL" | "halluxL" | "acromiohumeralL" | "coracoclavicularL" | "shoulderCenterL";

/** 骨どうしをつなぐ靱帯と腱、半月板。partial: 幅の半分だけ切れた状態 (acLigament・ccLigaments)。acLigament: 肩鎖靱帯、ccLigaments: 烏口鎖骨靱帯 (菱形靱帯と円錐靱帯)。sternoclavicular: 胸鎖関節の前後の靱帯と肋鎖靱帯 (soft.structures に sternum と first_ribs が要る)。thoracicOutlet: 前斜角筋・中斜角筋と腕神経叢 (swollen: 筋が厚くなって神経を押した状態、moved: 肩を引き下げて鎖骨の下でも押された状態、released: 筋を第1肋骨から切り離した状態、rib: 頸肋の Gruber 分類の型)。longThoracicNerve: 長胸神経 (torn: 傷んだ状態)。omovertebralBone: 肩甲骨の上の角と頸椎をつなぐ骨 (左だけ)。brodieAbscess: 脛骨近位の膿瘍と肉芽・硬くなった骨 (torn: 掻き出したあと)。trapezius: 僧帽筋の全体 (torn: 麻痺した状態。左だけ)。radialPalsy: 手首と指の伸筋・橈骨神経と、移す 3 本の筋 (torn: 神経が麻痺した状態)。pectoralisTransfer: 肩甲骨の下角へ移した大胸筋の胸骨頭と、延長の腱。lunotriquetral: 月状三角骨靱帯の掌側の部分。thumbVolarPlate: 母指の MP 関節の掌側板と 2 つの種子骨 (torn: 中手骨から裂けて骨頭の先にかかった状態、moved: 関節にはさまった状態)。posteriorFlap: 下腿切断のふくらはぎの筋の皮弁 (moved: 骨の端をくるんで前へ折り返した状態)。adductorMagnus: 大内転筋 (moved: 大腿骨の切った端の外側へ縫い付けた状態)。pectoralisMajor: 大胸筋の鎖骨頭と胸骨頭 (torn: 胸骨頭の腱が上腕骨から剥がれて縮んだ状態、moved: もとの位置へ引き寄せた状態)。mcpVolarPlate: 示指の MP 関節の掌側板 (moved: 関節にはさまった状態、released: 縦に割った状態)。thumbExtensor: 長母指伸筋腱と示指伸筋腱 (青) (torn: リスター結節の所で切れて縮んだ状態、moved: 示指伸筋腱を母指へ移した状態)。elbowFlexors: 内側上顆から起こる円回内筋と橈側手根屈筋 (torn: 付け根が傷んだ状態、released: 傷んだ所を取り除いた状態、moved: 取り除いたあとを縫い合わせた状態)。ringFlexor: 薬指の屈筋腱と滑車 (torn: 深指屈筋腱が末節骨から剥がれ、PIP 関節まで戻った状態)。triceps: 上腕三頭筋の下の端と腱 (torn: 肘頭から剥がれて縮んだ状態)。pesAnserinus: 鵞足をつくる縫工筋・薄筋・半腱様筋の下の端 (swollen: 脛骨との間の滑液包が腫れた状態)。snappingBand: 大転子の上を通る腸脛靱帯の厚い部分 (moved: 股関節を曲げて大転子の前へ移った位置、swollen: 大転子との間の滑液包が腫れた状態、released: 大転子の上をひし形に切り取った状態)。iliotibialBand: 腸脛靱帯の下半分 (moved: 膝を 30° 曲げた位置、swollen: 外側上顆との間の組織が腫れた状態、released: うしろの縁を三角に切り取った状態)。radialForearm: 肘の橈骨神経の浅枝・後骨間神経と回外筋 (swollen: 回外筋の入口でつぶれた状態、released: 入口と浅い頭を切り開いた状態)。medianForearm: 肘の正中神経と前骨間神経、まわりの帯と、透かした 2 本の筋 (swollen: 円回内筋の 2 つの頭の間でつぶれた状態、torn: 前骨間神経が傷んだ状態、released: 帯を切り開いた状態)。iliopsoas: 腸腰筋だけ (付着部は小転子の骨片に付いていく)。asisMuscles: 縫工筋と大腿筋膜張筋 (moved は、はがれた上前腸骨棘に付いていく)。flexorCarpiRadialis: 第2中手骨の基部に付く橈側手根屈筋腱 (released は半分を採ったあとの細い状態)。hipMuscles: 腸腰筋と中殿筋 (大腿骨の骨片の動きに合わせて結び直す)。kneeEffusion: 感染した膝にたまった膿と、腫れた滑膜。tarsalTunnel: 内果のうしろの脛骨神経・後脛骨動脈と、それを覆う屈筋支帯 (swollen はガングリオンが神経を押した状態、released は支帯を開いた状態)。halluxSesamoids: 母趾の種子骨と、それを包む短母趾屈筋の腱、間を通る長母趾屈筋腱 (torn は内側の種子骨の骨折、released は内側を摘出して腱がとぎれた状態、moved はその腱を縫い合わせた状態)。bakerCyst: 膝窩のベーカー嚢胞 (moved は弁を切って中の液が抜けた状態)。posteromedialMuscles: その両わきの、腓腹筋内側頭と半膜様筋の腱。tubercleOssicles: オスグッド病で膝蓋腱の裏に残る骨片 (patellarTendon の swollen は、その前で持ち上がって腫れた腱)。tibialShaftCallus: 脛骨骨幹部の偽関節の、張り出した仮骨。humeralBoneCyst: 上腕骨近位の単純性骨嚢腫 (液のたまった袋)。phalangealEnchondroma: 示指の基節骨の内軟骨腫 (torn は、掻き出したあとの空洞の壁)。femoralGiantCellTumor: 大腿骨外側顆の骨巨細胞腫 (torn は、掻き出したあとの空洞の壁)。femoralOsteochondroma: 大腿骨遠位の内側から伸びる骨軟骨腫 (torn は、根元で切り離して外へ出したところ)。keelMembrane: ゆるんだ人工膝関節の脛骨の部品のキールを包む線維の膜。tibialHamartoma: 先天性脛骨偽関節のまわりの、厚くなった骨膜と線維の組織。wristGanglion: 手関節背側のガングリオンと茎 (torn は袋だけを取り、茎が残った状態)。stemMembrane: ゆるんだ人工股関節のステムのまわりの、骨が溶けたすき間と線維の膜。femoralShaftCallus: 大腿骨骨幹部の偽関節の、つながらない仮骨 (torn は外側をプレートの幅だけ削った状態)。rectusFemoris: 大腿直筋 (moved は、起始が下前腸骨棘の骨片に付いて動く)。plantarPlate: 第2趾の MTP 関節の足底板 (torn は基節骨の付け根で切れた状態)。hamstrings: ハムストリングと坐骨神経 (torn は坐骨結節からはがれて縮んだ状態)。gluteusMedius: 大転子に付く中殿筋だけ (torn は腱がはがれて縮んだ状態)。tibialisPosterior: 内果のうしろを回って舟状骨に付く後脛骨筋腱 (swollen は傷んで太くなった状態、accessory は外脛骨に付く状態)。flexorDigitorum: そのすぐうしろを通る長趾屈筋腱 (moved は切り離して舟状骨の孔へ通した状態)。どちらも足の骨の動きに合わせて結び直す。peroneusBrevis: 外果のうしろを回って第5中足骨の基部に付く短腓骨筋腱。tarsalCoalition: 踵骨と舟状骨をつなぐ骨の橋 (released は橋を切除したすき間に脂肪をはさむ)。mortonNerve: 第3・4 趾のあいだの底側の趾神経と深横中足靱帯 (swollen は神経が靱帯のすぐ先でこぶになる。torn は神経を切除したあとで、切り口は手前へ引っ込む。released は第3・4 のあいだの靱帯を切る)。plantarFascia: 足底腱膜の 5 本の帯 (swollen は踵の近くが厚くなる。released は内側の 2 本を踵の近くで切る)。firstCompartment: 手首の背側第1区画の 2 本の腱と支帯・橈骨神経浅枝 (swollen は支帯が厚くなり腱がふくらむ。released は支帯を縦に切り開く)。peronealTendons: 外果のうしろの腓骨筋腱と上腓骨筋支帯 (torn は、支帯がはがれて長腓骨筋腱が外果の外へ脱臼した状態。released は、支帯を開いて腱を溝へ戻した状態)。palmarCord: 薬指へ向かう手掌腱膜の縦の束 (swollen は、デュピュイトラン拘縮で太く縮んだ索。released は索を切り取り、手首側の端だけ残った状態)。radialNerve: 上腕の橈骨神経。骨片の動きに合わせて曲がる (swollen は骨片に押されて傷んだ状態、moved はプレートの上を越える状態)。lowerTrapezius: 下部僧帽筋 (released は肩甲棘から外した状態、moved は大結節へ向けて移した状態)。retracted: 棘上筋・棘下筋の断端が関節窩まで縮んだ広範囲断裂。menisci: 内側と外側の半月板 (torn は、内側半月板の縦に裂けた部分が顆間へ外れたバケツ柄状断裂。retracted は、内側半月板の後根が切れて内側へはみ出した状態、moved は後根を引き寄せて留めた状態。swollen は外側の円板状半月で、torn を足すと切り取る中央が赤くなり、released を足すと縁だけ残した状態)、mpfl: 内側膝蓋大腿靱帯、mcl: 内側側副靱帯 (浅層)、elbowUcl: 肘の内側側副靱帯 (前斜走線維)、elbowLucl: 肘の外側尺側側副靱帯 (torn は外側上顆から剥がれた状態)、scapholunate: 舟状月状骨靱帯の背側の部分、tfcc: 三角線維軟骨、thumbUcl: 母指の MP 関節の尺側側副靱帯 (torn は基節骨の付着部の近くでの断裂)、distalBiceps: 上腕二頭筋と遠位の腱 (torn は橈骨粗面から剥がれて筋が縮んだ状態)、patellarTendon: 膝蓋腱と大腿四頭筋 (torn は膝蓋骨の下端での膝蓋腱の断裂)、quadricepsTendon: 同じものを描き、torn が大腿四頭筋腱の断裂、lateralAnkle: 前距腓靱帯と踵腓靱帯、achilles: 下腿三頭筋とアキレス腱 (swollen は付着部症: 付着部が太くなり、中に石灰化がある状態)、heelBursa: 踵骨とアキレス腱の間の、腫れた滑液包、supraspinatus: 棘上筋の筋腹と腱 (torn は大結節から外れて骨頭の上まで引き込まれた状態、swollen は腱の中に石灰がたまった状態、swollen と released は石灰を吸い出して小さく残った状態)、subscapularis: 肩甲下筋の筋腹と腱 (torn は小結節から外れて関節窩の前まで引き込まれた状態)、terminalExtensor: 示指の伸筋腱 (末節骨の背側に付く)、fingerFlexor: 示指の深指・浅指屈筋腱と輪状滑車 (torn は A2 と A3 の間で両方が切れ、中枢の端が手のひらへ引き込まれた状態。flexorCoreSuture があれば引き寄せてつながった状態で、A3 は開いてある。swollen は、ばね指: A1 滑車が厚くなり腱にこぶがある状態。released は A1 滑車を縦に切り開いた状態)、posterolateral: 膝の外側側副靱帯・膝窩筋腱・膝窩腓骨靱帯 (torn は 3 つとも切れた状態)、longBiceps: 上腕二頭筋の長頭・短頭と長頭腱 (torn は長頭腱が切れて長頭の筋腹が下がった状態。bicepsTenodesisSuture があれば、腱を関節の中で切ってアンカーに留めた状態)、acl: 前十字靱帯 (前内側束と後外側束)、pcl: 後十字靱帯 (前外側束と後内側束)。hipLabrum: 股関節の関節唇 (torn は、前上方が寛骨臼の縁から剥がれた状態)、labrum: 肩の関節唇 (torn は、前下方が関節窩から剥がれたバンカート損傷。superior は、二頭筋長頭腱の付け根も描き、torn を上方の剥離 (SLAP 損傷) にする)、poplitealArtery: 膝窩動脈 (torn は、引き伸ばされて内膜が傷つき、先へ血が流れない状態)、carpalTendons: 手根管を通る 9 本の屈筋腱 (swollen は腱を包む滑膜がむくんだ状態)、medianNerve: 正中神経 (swollen は支帯に押されて平たくなり、手前がふくらんだ状態)、legCompartments: 下腿の 4 つの筋区画と筋膜・皮膚・神経・動脈 (swollen は中の圧が上がってふくらんだ状態、released は前外側と後内側から筋膜を切り開いた状態)、flexorRetinaculum: 屈筋支帯 (横手根靱帯。torn は尺側で縦に切り開いた状態)、ulnarNerve: 肘の尺骨神経 (swollen は Osborne 靱帯の下でつぶれ、手前がふくらんだ状態。moved は内側上顆の前へ移した状態)、aitfl: 前下脛腓靱帯、wristExtensors: 長・短橈側手根伸筋と総指伸筋 (torn は短橈側手根伸筋の付け根が傷んだ状態、released はそこを取り除いて外側上顆の皮質を削った状態)、osborne: 肘部管の屋根になる Osborne 靱帯 (torn は切り開いた状態)。torn: 大腿骨側で切れて、断端が下へ垂れる */
export type JointLigamentSpec = { kind: /** 第2趾の長趾屈筋腱。torn で切ったあと */ "toeFlexor" | /** 尺骨神経麻痺の鷲手の浅指屈筋腱と A1 滑車 */ "clawHand" | "acLigament" | "ccLigaments" | "sternoclavicular" | "thoracicOutlet" | "longThoracicNerve" | "radialPalsy" | "axillaryNerve" | "heterotopicBone" | /** シャルコー足の骨のかけらと、癒合した骨のかたまり */ "charcotPieces" | /** 肩甲骨の上の角と胸郭の間の、腫れた滑液包 */ "scapulothoracicBursa" | /** 上腕二頭筋の長頭腱と、溝の入り口でそれを支える上関節上腕靱帯 */ "bicepsPulley" | /** 外側大腿皮神経と鼠径靱帯 */ "lateralFemoralCutaneous" | /** 環椎横靱帯と、歯突起のまわりの石灰化 (side は使わない) */ "crownedDens" | /** 長掌筋腱と手掌腱膜の帯。released: 手のひらから起こした。moved: 母指の MP 関節の橈側へ移した (Camitz 法) */ "palmarisLongus" | /** 足関節の内側の三角靱帯。torn: 内果の近くで切れた */ "deltoid" | "macrodactyly" | "camptodactyly" | "triggerThumb" | "volkmann" | "aclRevision" | "trapezius" | "omovertebralBone" | "extraThumb" | "thumbRadialFlap" | "brodieAbscess" | "pectoralisTransfer" | "lunotriquetral" | "thumbVolarPlate" | "posteriorFlap" | "adductorMagnus" | "pectoralisMajor" | "mcpVolarPlate" | "thumbExtensor" | "acl" | "pcl" | "anterolateral" | "vickers" | "extensorHood" | /** 浅指屈筋腱の橈側の束 (示指)。released: 近位で切った。moved: その端を基節骨へ留めた (スワンネック変形の腱固定) */ "superficialisSling" | "shoulderCapsule" | "supraspinatus" | /** 棘下筋。moved: 腱を Hill–Sachs 損傷のくぼみに縫い込んだ */ "infraspinatus" | "lowerTrapezius" | "subscapularis" | "longBiceps" | "menisci" | "mpfl" | "mcl" | "terminalExtensor" | "labrum" | "hipLabrum" | "poplitealArtery" | "carpalTendons" | "legCompartments" | "openWound" | "aitfl" | "wristExtensors" | "elbowFlexors" | "medianForearm" | "radialForearm" | "iliotibialBand" | "snappingBand" | "pesAnserinus" | "triceps" | "ringFlexor" | "medianNerve" | "peroneusBrevis" | "tibialisPosterior" | "flexorDigitorum" | "palmarCord" | "peronealTendons" | "plantarFascia" | "plantarPlate" | "mortonNerve" | "tarsalCoalition" | "firstCompartment" | "hipMuscles" | "flexorCarpiRadialis" | "kneeEffusion" | "synovialChondromatosis" | "tarsalTunnel" | "halluxSesamoids" | "interosseousMembrane" | "osTrigonum" | "annularLigament" | "subacromialBursa" | "acromialSpur" | "suprascapularNerve" | "transverseScapularLigament" | "commonPeronealNerve" | "peronealTunnel" | "bakerCyst" | "posteromedialMuscles" | "tubercleOssicles" | "tibialShaftCallus" | "humeralBoneCyst" | "phalangealEnchondroma" | "femoralGiantCellTumor" | "femoralOsteochondroma" | "keelMembrane" | "tibialHamartoma" | "wristGanglion" | "stemMembrane" | "femoralShaftCallus" | "hamstrings" | "piriformis" | "floatingThumb" | "syndactyly" | "constrictionRing" | "glomusTumor" | "kneeContracture" | "prepatellarBursa" | "flexorSheath" | "olecranonBursa" | "tophus" | "symphysis" | "hipCapsule" | "tgct" | "rectusFemoris" | "asisMuscles" | "iliopsoas" | "gluteusMedius" | "ulnarNerve" | "guyonNerve" | "guyonCanal" | "radialNerve" | "osborne" | "flexorRetinaculum" | "fingerFlexor" | "posterolateral" | "elbowUcl" | "elbowLucl" | "distalBiceps" | "thumbUcl" | "scapholunate" | "tfcc" | "patellarTendon" | "quadricepsTendon" | "lateralAnkle" | "achilles" | "heelBursa"; side: Side; /** 巨指症の段階 */ giant?: MacrodactylyStage; /** 屈指症の段階 */ claw?: ClawStage; campto?: CamptodactylyStage; /** lateralFemoralCutaneous: 正常・靱帯に押さえられた状態・靱帯を切って広げた状態 */ lfcn?: FemoralCutaneousStage; /** kneeEffusion: 断面で見せる症例。骨の切り口に袋の縁の線が出ないよう、奥へずらして描く */ sectioned?: boolean; /** アキレス腱断裂の Kuwada 分類 (achilles) */ /** アキレス腱延長の 3 か所の半切。cut: 切っただけ、slid: 足を起こして滑らせた */ hemi?: "cut" | "slid"; kuwada?: "I" | "II" | "III" | "IV"; /** 肩甲下筋腱断裂の Lafosse 分類 (subscapularis)。0 は正常 */ lafosse?: 0 | 1 | 2 | 3 | 4 | 5; /** 上腕二頭筋長頭腱の滑車損傷の Habermeyer 分類 (bicepsPulley)。0 は正常 */ pulley?: 0 | 1 | 2 | 3 | 4; /** 外側円板状半月の Watanabe 分類 (menisci)。none は正常 */ watanabe?: "none" | "complete" | "incomplete" | "wrisberg"; /** 内側半月板の裂け方の型 (menisci)。none は正常 */ tear?: MeniscalTear; /** 槌指の Doyle 分類の型 (terminalExtensor)。書くと、指の背側の皮膚も描く */ doyle?: "intact" | "I" | "II" | "III" | "IVA" | "IVB" | "IVC"; torn?: boolean; partial?: boolean; /** menisci: 内側半月板を縁だけ残して失った状態と、移植した状態 */ graft?: "absent" | "placed"; /** infraspinatus: 下の骨のくぼみが見えるように透かす */ clear?: boolean; /** ringFlexor: 深指屈筋腱の裂離の Leddy–Packer 分類 (0 は正常、4 は Smith が足した型)。深指屈筋腱だけを描く */ avulsion?: 0 | 1 | 2 | 3 | 4; /** 円錐靱帯だけ切れた状態 (ccLigaments) */ conoidTorn?: boolean; /** menisci: 結晶が沈着して石灰化している。crownedDens: 歯突起のまわりに石灰化がある */ calcified?: boolean; retracted?: boolean; swollen?: boolean; /** firstCompartment: 手首を反らす腱と交わる所の腱と腱鞘の腫れ (腱交叉症候群) */ crossing?: boolean; released?: boolean; moved?: boolean; superior?: boolean; /** 上方の関節唇損傷の Snyder 分類 (labrum。superior と一緒に使う) */ snyder?: 1 | 2 | 3 | 4; /** 棘上筋の断端の引き込み (Patte 分類) */ patte?: 1 | 2 | 3; accessory?: boolean; /** openWound: Gustilo–Anderson 分類の型 */ wound?: GustiloType; /** syndactyly: 中指と環指の合指症の皮膚 */ syndactyly?: SyndactylyStage; /** constrictionRing: 中指と環指の絞扼輪症候群の皮膚 */ constriction?: ConstrictionStage; /** triggerThumb: 小児の強剛母指の長母指屈筋腱・滑車・橈側の指神経 */ /** toeFlexor の趾の関節の角度 */ toe?: ToePosture; trigger?: TriggerThumb; /** axillaryNerve: 四辺形間隙を通る腋窩神経と、それを押さえる線維の束 */ axillary?: QuadrilateralStage; /** heterotopicBone: 股関節のまわりの異所性骨化 (Brooker 分類の 1〜4 度。cut は切除のために分けた状態) */ heterotopic?: BrookerStage; /** 三角線維軟骨の Palmer 分類の型 (tfcc)。円板のほかに、尺骨手根靱帯と月状三角骨靱帯も描く。"0" は正常 */ palmer?: PalmerType; /** Eichenholtz 分類の期 (charcotPieces) */ eichenholtz?: 1 | 2 | 3; /** glomusTumor: 環指の爪の下のグロムス腫瘍 */ glomus?: GlomusStage; /** kneeContracture: 大腿四頭筋と癒着。angle は膝を曲げた角度 */ contracture?: KneeContracture; /** prepatellarBursa: 膝蓋骨の前の滑液包の状態 (既定は normal) */ prepatellar?: PrepatellarBursaState; /** flexorSheath: 示指の屈筋腱の腱鞘の感染 (既定は infected) */ sheath?: FlexorSheathState; /** olecranonBursa: 肘頭の滑液包の状態 (既定は normal) */ bursa?: OlecranonBursaState; /** tophus: 母趾の痛風結節 (residual: 切り取ったあと、骨のくぼみに残った分) */ tophus?: TophusState; /** symphysis: 恥骨結合の状態 (inflamed: 恥骨結合炎、curetted: 軟骨を掻き出したあと、graft: 移植骨を詰めたあと) */ symphysis?: SymphysisState; /** tgct: 膝の腱滑膜巨細胞腫の広がり (posterior: 前の部分を切り取ったあと) */ tumor?: TgctState; /** hipCapsule: 股関節の関節包の状態 (effusion: 膿がたまる、opened: 前から開ける、drained: 管を入れる) */ capsule?: HipCapsuleState; /** piriformis: 梨状筋の状態 (tight: 硬く太い、released: 腱を切った) */ piriformis?: PiriformisState; /** aclRevision: 失敗した前十字靱帯の再建と、古い骨孔の段階 */ revision?: AclRevisionStage; /** volkmann: 深い屈筋の状態 (infarcted: 硬く縮む、detached: 起始をはがす、slid: 遠位へずらす) */ flexors?: "infarcted" | "detached" | "slid"; /** radialPalsy・volkmann: 手首と指の形 */ posture?: Posture; /** radialPalsy: 移し終えた腱の数 */ transfers?: 0 | 1 | 2 | 3; /** thoracicOutlet: 頸肋の型 */ rib?: GruberType; /** trapezius: 棘突起の起始を下へ縫い直した量 (mm) */ lowered?: number; /** extraThumb: 母指多指症の Wassel 分類の型 */ wassel?: WasselType; /** synovialChondromatosis: Milgram の病期 */ stage?: MilgramStage };

/** 1 本の指の関節の角度。骨の位置は `fractures` に書き (`fingerPosture`)、これは動きの間に角度を補うために使う */
export interface FingerSpec {
  side: Side;
  finger: 2 | 3 | 4 | 5;
  posture: { wrist: number; mp: number; pip?: number; dip?: number };
  /** PIP 関節の破壊 (0〜1) */
  worn?: number;
}

export interface SceneSpec {
  finger?: FingerSpec;
  pose?: Pose;
  morphs?: MorphSpec[];
  cuts?: CutSpec[];
  /** 四肢の骨の骨折 */
  fractures?: FractureSpec[];
  soft?: SoftTissueSpec;
  implants?: ImplantSpec[];
  /** 関節の靱帯 */
  jointLigaments?: JointLigamentSpec[];
  arrows?: ArrowSpec[];
  overlays?: OverlayKind[];
  /** 骨の色 (例: 骨折椎を赤く) */
  tint?: Record<string, string>;
  /** 半透明にする骨 (中の軟部組織・インプラントを見せる) */
  ghost?: string[];
  /** 見せる部分の正面が、体の正面から患者の左へ向く角度 (度。足など)。前後左右の視点をこの分だけ回す */
  heading?: number;
  /** 前後左右の視点を、この角度 (度) だけ下からのぞく向きに傾ける (曲がった指先の爪など) */
  pitch?: number;
  /** 上から見るとき、体の前 (足ではつま先、手では手のひら) を画面の上にする */
  toesUp?: boolean;
  /** 横から見るとき、体のうしろ (前腕では手の甲) を画面の上にする */
  backUp?: boolean;
  /** 切除した骨を半透明の赤で残す (既定 true) */
  showResected?: boolean;
}

/** An axial section: everything above the plane is cut away (`viewer.setSection`). */
export interface SectionSpec {
  /** the plane passes through this landmark (+ `offset` mm upward) */
  landmark: string;
  offset?: number;
  /** tilt the plane to contain this landmark too, e.g. along an endplate like an axial MRI slice. Default: horizontal */
  toward?: string;
  /** `coronal`: cut away the part in front of the landmark (+ `offset` mm forward) instead. `sagittal`: the part to its left (+ `offset` mm to the left). Default: horizontal or `toward` */
  plane?: "coronal" | "sagittal";
  /** turn a coronal or sagittal plane about the vertical axis (degrees, same sense as `heading`), e.g. to follow a foot that points outwards */
  turn?: number;
  /** draw the cut faces of bone, disc, cord and implants as solid */
  fill?: boolean;
}

/** 椎体の高さ方向のインプラント寸法の既定値 (mm)。 */
export const SCREW_DIAMETER: Record<string, number> = {
  cervicalPedicle: 3.5,
  lateralMass: 3.5,
  odontoid: 3.5,
  pars: 4.5,
  cbt: 3.8, // 軸。描くネジ山を含めた外径が 4.5
  thoracic: 5.5,
  lumbar: 6.5,
  S1: 7.0,
  S2AI: 8.0,
  iliac: 8.0,
};

/** 両側の椎弓根スクリュー。 */
export function bilateralScrews(bones: string[], technique?: ScrewTechnique): ImplantSpec[] {
  return bones.flatMap((bone) =>
    (["L", "R"] as const).map((side): ImplantSpec => ({ kind: "screw", bone, side, technique: technique ?? (bone === "sacrum" ? "S1" : undefined) })),
  );
}

/** 両側のロッド。 */
export const bilateralRods = (diameter?: number): ImplantSpec[] => [
  { kind: "rod", side: "L", diameter },
  { kind: "rod", side: "R", diameter },
];
