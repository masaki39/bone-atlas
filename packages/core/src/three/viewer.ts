import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CSS2DObject, CSS2DRenderer } from "three/addons/renderers/CSS2DRenderer.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { fromLocal, vertebraFrame, type VertebraFrame } from "../anatomy";
import type { Atlas } from "../atlas";
import { replacedDiscs } from "../discfit";
import { classifyPointAll, cutTree, DOOR_GAP, laminaHinge, laminoplastyHinges, morphPointAll, morphRefinement, morphsByBone, osteotomyHinge, rotateAboutUp, SPLIT_GAP, type CutTree, type PieceLabel } from "../deform";
import { refineMesh } from "../refine";
import { lerpPose, type Pose } from "../pose";
import { handBetween } from "../radialPalsy";
import { fingerBetween } from "../swanNeck";
import { kneeBetween } from "../kneeContracture";
import { toeFlexorBetween } from "../lesserToe";
import { triggerThumbBetween } from "../triggerThumb";
import { bendPoint, fractureTree, fracturedPoint, fragmentAt, fragmentIndex, lerpFractures, type FractureShapes, fractureAxes, moveFragment } from "../fracture";
import type { CutSpec, FractureSpec, MorphSpec, OverlayKind, SceneSpec, SectionSpec, SoftTissueSpec } from "../scene";
import type { PointLookup, Vec3 } from "../types";
import { add, scale } from "../vec";
import type { Locale } from "../i18n";
import { MATERIALS, type SceneContext } from "./context";
import { Implants } from "./implants";
import { matte } from "./matte";
import { layoutLabels } from "./labels";
import {
  addAtlantoaxialOverlays, addMcRaeOverlays,
  addFemoralVersionOverlays,
  addLocalKyphosisOverlays,
  addSymphysisOverlays,
  addUlnarVarianceOverlays,
  addNeckShaftOverlays,
  addPauwelsOverlays,
  addLateralWallOverlays,
  addTipApexOverlays,
  addCenterEdgeOverlays, addAlphaOverlay, addIlioischialOverlay, addKleinOverlay, addMeyerdingOverlay, addCroweOverlay, addDdhOverlay, addRadiocapitellarOverlay, addHumeralLineOverlay,
  addBoehlerOverlays, addPatellaHeightOverlays,
  addAcromiohumeralOverlay, addCoracoclavicularOverlay,
  addHalluxOverlays,
  addShoulderCenterOverlay,
  addCarryingOverlays, addHumeralNeckOverlays,
  addWristOverlays,
  addLegAxisOverlays, addLegLengthOverlays,
  addCervicalOverlays,
  addCoronalCobbOverlays,
  addKyphosisOverlays,
  addLumbarLordosisOverlays,
  addPelvicParameterOverlays,
  addSvaOverlays,
} from "./overlays";
import { Rig } from "./rig";
import { sceneToGlb } from "./exportGlb";
import { SectionCaps } from "./section";
import { SoftTissue } from "./soft";
import { Structures } from "./structures";
import { Dissolve } from "./dissolve";
import { DISSOLVE, dissolveSpan, timeline } from "./timeline";
import { cutLine, cutSolid, cutSolidAll, islands } from "./solid";

export type ViewName = "anterior" | "posterior" | "right" | "left" | "superior" | "inferior";

/** 視点の方向 (注視点からカメラへの向き) と上方向。 */
/** 視線がこれより縦に近いとき (水平から約 55° 以上)、手前をふさぐ立体を描かない */
const STEEP = 0.82;
/** カメラの近い面 (mm) */
const NEAR = 1;

const VIEWS: Record<ViewName, { dir: Vec3; up: Vec3 }> = {
  anterior: { dir: [0, 0, 1], up: [0, 1, 0] },
  posterior: { dir: [0, 0, -1], up: [0, 1, 0] },
  right: { dir: [-1, 0, 0], up: [0, 1, 0] },
  left: { dir: [1, 0, 0], up: [0, 1, 0] },
  superior: { dir: [0, 1, 0], up: [0, 0, -1] },
  inferior: { dir: [0, -1, 0], up: [0, 0, 1] },
};

export interface ViewerOptions {
  /** 背景色。null で透過。 */
  background?: THREE.ColorRepresentation | null;
  boneColor?: THREE.ColorRepresentation;
  /** 透視投影の画角 (度)。小さいほど X 線像に近い見え方になる。 */
  fov?: number;
  /** Language of labels (landmark names, approach arrows). Default "en". */
  locale?: Locale;
  /**
   * Render every frame. Default false: a frame is drawn only when something changed
   * (camera, scene, pose, visibility, markers, overlays, size). Code that edits `viewer.scene`
   * or a material directly must call `requestRender()`, or set this.
   */
  continuous?: boolean;
}

export interface LandmarkStyle {
  color?: THREE.ColorRepresentation;
  /** 半径 (mm) */
  size?: number;
  /** ラベル表示: 日本語名 / 英語名 / ID / なし */
  label?: "ja" | "en" | "id" | false;
}

export interface OverlayStyle {
  color?: THREE.ColorRepresentation;
  dashed?: boolean;
  closed?: boolean;
  /** 線の太さ (px) */
  width?: number;
}

interface Overlay {
  line: Line2;
  points: (get: PointLookup) => Vec3[];
  closed: boolean;
  last: Float32Array | null;
}

interface FloatingLabel {
  obj: CSS2DObject;
  at: (get: PointLookup) => Vec3;
  text?: (get: PointLookup) => string;
  /** この点から離れる側にラベルを伸ばす (骨の上に文字を重ねない) */
  awayFrom?: (get: PointLookup) => Vec3;
  away: THREE.Vector3;
}

export interface PickResult {
  bone: string;
  /** 骨のローカル座標 (= atlas 座標) での位置 */
  local: Vec3;
  world: Vec3;
}

interface Flap {
  bone: string;
  label: "flapL" | "flapR";
  outer: THREE.Group;
  inner: THREE.Group;
  hinge: Vec3;
  up: Vec3;
}

interface Animation {
  from: SceneSpec;
  to: SceneSpec;
  /** 進んだ割合 (0–1) と、最後に進めた時刻 */
  k: number;
  last: number;
  ms: number;
  resolve: () => void;
}

/** 光の強さ (見た目で決めた値)。明るい骨の面でも白く飛ばないようにする */
const SKY_INTENSITY = 1.15;
const KEY_INTENSITY = 1.35;
const ENVIRONMENT_INTENSITY = 0.35;
/** 主光源の向き (視点の座標: 右・上・手前) */
const KEY_DIRECTION: Vec3 = [0.5, 1, 1];

/** 2 つの状態の途中を見せている間の準備済みの組 (animateScene と seekScene が共有する)。 */
interface Tween {
  from: SceneSpec;
  to: SceneSpec;
  /** 移行の時刻 0–1 (seekScene の t) */
  at: number;
  part: "start" | "move" | "end";
  /** 始めと終わりの溶け込みに使う割合 */
  span: number;
}

/** 半透明の骨の濃さ */
const GHOST_OPACITY = 0.3;
/** 再生で 1 コマに進める時間の上限 (ms) */
const MAX_FRAME = 50;
/** 切除した骨の濃さ (MATERIALS.resected と同じ) */
const RESECTED_OPACITY = 0.36;
/** 骨を切った線の色 (骨折線の作図と同じ赤) */
const CUT_LINE = 0xff4d4f;

/**
 * bone-atlas の three.js ビューア。React などのフレームワークに依存しない。
 *
 *   const atlas = await loadAtlas();
 *   const viewer = new AtlasViewer(el);
 *   await viewer.load(atlas, { groups: ["pelvis", "femur", "lumbar"] });
 *   viewer.applyScene({ pose: spondylolisthesis("L4", 20), soft: { cord: true } });
 */
export class AtlasViewer {
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  readonly renderer: THREE.WebGLRenderer;
  readonly labelRenderer = new CSS2DRenderer();
  readonly controls: OrbitControls;
  /** シーンのルート (atlas 座標系) */
  readonly root = new THREE.Group();

  atlas: Atlas | null = null;
  rig: Rig | null = null;
  /** 骨 ID → 主となるメッシュ (切除がなければ骨全体) */
  readonly bones = new Map<string, THREE.Mesh>();

  private readonly container: HTMLElement;
  private readonly boneMaterial: THREE.MeshStandardMaterial;
  private readonly boneMaterials = new Map<string, THREE.MeshStandardMaterial>();
  private readonly restPositions = new Map<string, Float32Array>();
  private readonly pieces = new Map<string, THREE.Mesh[]>();
  private readonly markers = new Map<string, THREE.Mesh>();
  private readonly overlays = new Map<string, Overlay>();
  private readonly labels = new Map<string, FloatingLabel>();
  private annotated = true;
  private readonly frameCallbacks = new Set<() => void>();
  private readonly resizeObserver: ResizeObserver;
  private readonly loader = new GLTFLoader();
  private readonly hidden = new Set<string>();

  private morphs = new Map<string, MorphSpec[]>();
  private cuts: CutSpec[] = [];
  private flaps: Flap[] = [];
  /** 四肢の骨折と、骨片ごとの座標系 */
  private fractures: FractureSpec[] = [];
  private readonly fragments = new Map<string, THREE.Group>();
  private soft: SoftTissue | null = null;
  private implants: Implants | null = null;
  private structures: Structures | null = null;
  private spacers: THREE.Object3D[] = [];
  private readonly sectionCaps: SectionCaps;
  private sceneOverlayOff: (() => void)[] = [];
  /** 今のカメラの向きのもとになった heading (度)。setView の前は null */
  private heading: number | null = null;
  private currentScene: SceneSpec = {};
  private pose: Pose = {};
  private animation: Animation | null = null;
  private tween: Tween | null = null;
  /** 途中ではなく、そのまま描いてある状態 */
  private shown: SceneSpec | null = null;
  private readonly dissolve: Dissolve;
  private resectedMaterial = MATERIALS.resected();
  private tintMaterials = new Map<string, THREE.MeshStandardMaterial>();
  /** 色を付けた骨片の材料 (色ごとに 1 つ) */
  private tintMaterial(tint: string, clear = false): THREE.MeshStandardMaterial {
    const key = clear ? `${tint}/clear` : tint;
    let m = this.tintMaterials.get(key);
    if (!m) {
      m = this.boneMaterial.clone();
      m.color.set(tint);
      if (clear) Object.assign(m, { transparent: true, opacity: 0.45, depthWrite: false });
      this.tintMaterials.set(key, m);
    }
    return m;
  }
  private partMaterials = { metal: MATERIALS.rod(), polyethylene: MATERIALS.insert(), graft: MATERIALS.graft(), cement: MATERIALS.cement(), ceramic: MATERIALS.ceramic(), necrotic: MATERIALS.necrotic(), fibrous: MATERIALS.fibrous(), cartilage: MATERIALS.meniscus(), stress: MATERIALS.stress() };
  /** 分離部に詰めた移植骨 */
  private graftMaterial = MATERIALS.graft();
  private showResected = true;
  /** Language of labels */
  locale: Locale;
  private sceneDirty = false;
  private grafting = false;
  /** 強直した椎間・骨化した黄色靱帯 (どのシーンでも同じ見た目なので使い回す) */
  private readonly fusedMaterial: THREE.MeshStandardMaterial;
  private readonly restBoxes = new Map<string, THREE.Box3>();
  private readonly skyLight = new THREE.HemisphereLight(0xffffff, 0x444444, SKY_INTENSITY);
  private environment: THREE.WebGLRenderTarget | null = null;
  private sectionOn = false;

  // 描画の予定 (変化があったときだけ描く)
  private frameId = 0;
  private renderRequested = false;
  /** 最後に枠に収めた範囲 (`fitBox`) */
  private framed: THREE.Sphere | null = null;
  private clearSight = false;
  /** 真上・真下から見るときに、手前をふさぐので描いていない立体 */
  private readonly outOfSight = new Set<THREE.Object3D>();
  /** 骨・線・ラベルの位置も計算し直す (false なら視点が動いただけ) */
  private stale = true;
  private onScreen = true;
  private disposed = false;
  private isContinuous: boolean;
  private stage = { width: 0, height: 0, dpr: 0 };
  private pixelRatio: number | null = null;
  /** 画像にする間だけ使う大きさ (CSS の px) */
  private captureSize: [number, number] | null = null;
  private readonly visibilityObserver: IntersectionObserver | null = null;
  private readonly labelSizes = new WeakMap<HTMLElement, { text: string; w: number; h: number }>();

  constructor(container: HTMLElement, options: ViewerOptions = {}) {
    this.container = container;
    this.locale = options.locale ?? "en";
    this.isContinuous = !!options.continuous;
    const { width, height } = this.size();
    this.stage = { width, height, dpr: window.devicePixelRatio };

    this.camera = new THREE.PerspectiveCamera(options.fov ?? 25, width / height, NEAR, 20000);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: options.background === null });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.dissolve = new Dissolve(this.renderer, this.labelRenderer.domElement);
    this.renderer.setSize(width, height);
    if (options.background !== null) this.scene.background = new THREE.Color(options.background ?? 0x111418);
    container.appendChild(this.renderer.domElement);

    this.buildEnvironment();
    this.scene.environmentIntensity = ENVIRONMENT_INTENSITY;

    this.labelRenderer.setSize(width, height);
    Object.assign(this.labelRenderer.domElement.style, { position: "absolute", inset: "0", pointerEvents: "none" });
    if (getComputedStyle(container).position === "static") container.style.position = "relative";
    container.appendChild(this.labelRenderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.addEventListener("change", this.schedule);

    // 光はすべて視点に付ける。どの向きから見ても画面の上から当たり、同じ明るさ・陰影になる
    this.scene.add(this.skyLight);
    const key = new THREE.DirectionalLight(0xffffff, KEY_INTENSITY);
    key.position.set(...KEY_DIRECTION);
    this.camera.add(key, key.target);
    this.scene.add(this.camera);

    this.boneMaterial = new THREE.MeshStandardMaterial({ color: options.boneColor ?? 0xe9dfc9, roughness: 0.65, metalness: 0 });
    this.fusedMaterial = this.boneMaterial.clone();

    this.scene.add(this.root);
    this.sectionCaps = new SectionCaps(this.boneMaterial.color);
    this.scene.add(this.sectionCaps.group);
    this.setView("anterior", { target: [0, 60, 0], distance: 1400 });

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    if (typeof IntersectionObserver !== "undefined") {
      this.visibilityObserver = new IntersectionObserver((entries) => {
        this.onScreen = entries[entries.length - 1].isIntersecting;
        if (this.onScreen && (this.renderRequested || this.busy)) this.schedule();
      }, { rootMargin: "100px" });
      this.visibilityObserver.observe(container);
    }
    this.renderer.domElement.addEventListener("webglcontextrestored", this.onContextRestored);
    this.requestRender();
  }

  // ---------------------------------------------------------------- 描画の予定

  /**
   * Draw a frame soon. The viewer's own methods call this; call it after changing
   * `viewer.scene`, a material, `viewer.camera` or `viewer.controls` directly.
   */
  requestRender(): void {
    this.stale = true;
    this.schedule();
  }

  /** Render every frame instead of on demand (see `ViewerOptions.continuous`). */
  get continuous(): boolean {
    return this.isContinuous;
  }

  set continuous(on: boolean) {
    this.isContinuous = on;
    if (on) this.requestRender();
  }

  /** 何も頼まれなくても次のフレームが要るか */
  private get busy(): boolean {
    return this.isContinuous || !!this.animation || this.frameCallbacks.size > 0;
  }

  /** 次のフレームで描く。タブが隠れている間はブラウザが requestAnimationFrame を止める。 */
  private schedule = (): void => {
    this.renderRequested = true;
    if (this.frameId || this.disposed) return;
    // 画面の外では描かない。アニメーションは待っている側のために時間どおり進める
    if (!this.onScreen && !this.animation) return;
    this.frameId = requestAnimationFrame(this.loop);
  };

  private loop = (): void => {
    this.frameId = 0;
    if (this.disposed) return;
    try {
      if (this.onScreen) {
        this.renderRequested = false;
        this.tick();
      } else if (this.animation) {
        this.stepAnimation(performance.now());
      }
    } finally {
      if (this.busy) this.schedule();
    }
  };

  /** 金属を金属らしく見せるための環境光。 */
  private buildEnvironment(): void {
    this.environment?.dispose();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.environment = pmrem.fromScene(room, 0.04);
    this.scene.environment = this.environment.texture;
    room.dispose();
    pmrem.dispose();
  }

  /** 形と材料は three.js が送り直すが、GPU で作った環境光は作り直す。 */
  private onContextRestored = (): void => {
    this.buildEnvironment();
    this.requestRender();
  };

  // ---------------------------------------------------------------- 読み込み

  /** 骨を読み込む。bones / groups を省略するとすべて。 */
  async load(atlas: Atlas, opts: { bones?: string[]; groups?: string[] } = {}): Promise<void> {
    if (this.disposed) return;
    if (this.atlas !== atlas) {
      this.atlas = atlas;
      this.rig = new Rig(atlas, this.root);
      this.structures?.dispose();
      this.structures = new Structures(atlas, async (id) => (await this.loadMesh(id))?.geometry ?? null, () => this.requestRender());
      this.root.add(this.structures.group);
    }
    let ids = opts.bones ?? atlas.manifest.bones.map((b) => b.id);
    if (opts.groups) ids = ids.filter((id) => opts.groups!.includes(atlas.bone(id).group));
    await Promise.all(ids.filter((id) => !this.bones.has(id)).map((id) => this.loadBone(id)));
    if (this.disposed) return;
    // 椎間板と脊髄 (既定のシーン) を付ける
    this.applyScene(this.currentScene);
  }

  /** モデルのファイルを読む。読んでいる間にビューアが閉じられたら null */
  private async loadMesh(id: string): Promise<THREE.Mesh | null> {
    const buffer = await this.atlas!.modelData(id);
    if (this.disposed) return null;
    const gltf = await this.loader.parseAsync(buffer, "");
    if (this.disposed) return null;
    let mesh: THREE.Mesh | null = null;
    gltf.scene.traverse((o) => {
      if (!mesh && (o as THREE.Mesh).isMesh) mesh = o as THREE.Mesh;
    });
    if (!mesh) throw new Error(`no mesh in ${id}`);
    return mesh;
  }

  private async loadBone(id: string): Promise<void> {
    const m = await this.loadMesh(id);
    if (!m) return;
    let geom = m.geometry;
    if (!geom.index) geom = geom.clone();
    geom.computeVertexNormals();
    this.restPositions.set(id, new Float32Array((geom.getAttribute("position") as THREE.BufferAttribute).array));
    geom.computeBoundingBox();
    this.restBoxes.set(id, geom.boundingBox!.clone());
    const mat = this.boneMaterial.clone();
    if (this.sectionOn) mat.side = THREE.DoubleSide;
    this.boneMaterials.set(id, mat);
    const full = new THREE.Mesh(geom, mat);
    full.name = id;
    full.userData.bone = id;
    this.bones.set(id, full);
    this.pieces.set(id, [full]);
    this.rig!.frameOf(id).add(full);
  }

  /** 読み込み済みの骨。 */
  get loadedBones(): string[] {
    return [...this.bones.keys()];
  }

  // ---------------------------------------------------------------- 骨の表示

  setBoneVisible(id: string, visible: boolean): void {
    if (visible) this.hidden.delete(id);
    else this.hidden.add(id);
    for (const m of this.pieces.get(id) ?? []) m.visible = visible;
    // 椎間板・脊髄は表示中の骨にだけ付くので作り直す
    if (this.soft) this.sceneDirty = true;
    this.requestRender();
  }

  setGroupVisible(group: string, visible: boolean): void {
    for (const id of this.bones.keys()) if (this.atlas?.bone(id).group === group) this.setBoneVisible(id, visible);
  }

  isBoneVisible(id: string): boolean {
    return this.bones.has(id) && !this.hidden.has(id);
  }

  /** 色・不透明度を変える。color を省略すると元の色に戻す。 */
  setBoneStyle(id: string, style: { color?: THREE.ColorRepresentation; opacity?: number }): void {
    const mat = this.boneMaterials.get(id);
    if (!mat) return;
    mat.color.set(style.color ?? this.boneMaterial.color);
    const op = style.opacity ?? 1;
    mat.opacity = op;
    mat.transparent = op < 1;
    mat.depthWrite = op >= 1;
    mat.needsUpdate = true;
    this.requestRender();
  }

  // ---------------------------------------------------------------- 姿勢

  /** 骨盤 (と脊柱) を股関節軸まわりに傾ける。正 = 前傾 (度)。 */
  setPelvicTilt(deg: number): void {
    this.setPose({ ...this.pose, pelvicTilt: deg });
  }

  /** 脊柱・骨盤のポーズを当てる。 */
  setPose(pose: Pose): void {
    this.shown = null;
    this.pose = pose;
    this.currentScene = { ...this.currentScene, pose };
    this.rig?.applyPose(pose);
    this.requestRender();
  }

  getPose(): Pose {
    return this.pose;
  }

  /**
   * 断面より上を描かない。高さ y (atlas 座標, mm) か、ランドマークを通る面 (`SectionSpec`) で指定する。null で解除。
   * 切り口は中が見えるように裏面も描く。fill で骨・椎間板・脊髄・インプラントの切り口に面を張る。
   */
  setSection(section: number | SectionSpec | null, opts: { fill?: boolean } = {}): void {
    this.sectionOn = section !== null;
    let plane: THREE.Plane | null = null;
    if (section !== null) {
      this.root.updateMatrixWorld(true);
      const up = new THREE.Vector3(0, 1, 0);
      const p = new THREE.Vector3();
      if (typeof section === "number") p.y = section;
      else {
        p.set(...this.landmarkWorld(section.landmark));
        if (section.plane === "coronal") up.set(0, 0, 1);
        else if (section.plane === "sagittal") up.set(1, 0, 0);
        else if (section.toward) {
          // 2 点を通り、左右方向に水平な面
          const d = new THREE.Vector3(...this.landmarkWorld(section.toward)).sub(p);
          up.crossVectors(d, new THREE.Vector3(1, 0, 0)).normalize();
          if (up.y < 0) up.negate();
        }
        if (section.plane && section.turn) up.applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(section.turn));
        p.addScaledVector(up, section.offset ?? 0);
      }
      plane = new THREE.Plane().setFromNormalAndCoplanarPoint(up.negate().transformDirection(this.root.matrixWorld), this.root.localToWorld(p));
    }
    const fill = opts.fill ?? (typeof section === "object" && !!section?.fill);
    this.renderer.clippingPlanes = plane ? [plane] : [];
    this.sectionCaps.setPlane(fill ? plane : null);
    const side = plane ? THREE.DoubleSide : THREE.FrontSide;
    for (const m of this.boneMaterials.values()) {
      if (m.side === side) continue;
      m.side = side;
      m.needsUpdate = true;
    }
    this.requestRender();
  }

  // ---------------------------------------------------------------- ランドマーク

  /** 椎骨の局所座標系 (静止姿勢)。 */
  boneFrame = (bone: string): VertebraFrame | null => (this.atlas ? vertebraFrame(this.atlas, bone) : null);

  /** ランドマークの (変形後の) 骨ローカル座標。 */
  landmarkLocal = (id: string): Vec3 => {
    const l = this.atlas!.landmark(id);
    const m = this.morphs.get(l.bone);
    const f = m ? this.boneFrame(l.bone) : null;
    const bent = this.bent(l.bone, l.position);
    return bent === l.position && m && f ? morphPointAll(m, f, l.position) : bent;
  };

  /** 骨の曲がりのあとの骨ローカル座標。 */
  private bent = (bone: string, p: Vec3): Vec3 => {
    const bent = this.fractures.find((x) => x.bone === bone && (x.bend || x.bow || x.turn || x.bump || x.flatten || x.tether || x.twist || x.stretch || x.shrink || x.waist || x.neck || x.protrude || x.hollow));
    const axes = bent ? fractureAxes(this.atlas!, bent) : null;
    return bent && axes ? bendPoint(bent, axes, p) : p;
  };

  /** 骨の上の点が乗っている座標系 (切除で分かれた部分を考える)。 */
  segmentFor = (bone: string, p: Vec3): THREE.Object3D => {
    const rig = this.rig!;
    const fracture = this.fractures.find((x) => x.bone === bone);
    const axes = fracture ? fractureAxes(this.atlas!, fracture) : null;
    if (fracture && axes) return this.segmentForLabel(bone, `frag${fragmentAt(fracture, axes, p)}`);
    if (!this.cuts.some((c) => c.bone === bone)) return rig.frameOf(bone);
    return this.segmentForLabel(bone, classifyPointAll(this.cuts, this.boneFrame, bone, p));
  };

  private segmentForLabel(bone: string, label: PieceLabel): THREE.Object3D {
    const rig = this.rig!;
    switch (label) {
      case "upper":
        return rig.upperFrameOf(bone);
      case "lowerSeg":
        return rig.lowerFrameOf(bone);
      case "flapL":
      case "flapR":
        return this.flaps.find((f) => f.bone === bone && f.label === label)?.inner ?? rig.frameOf(bone);
      default:
        return this.fragments.get(`${bone}:${label}`) ?? rig.frameOf(bone);
    }
  }

  /** 現在の姿勢でのランドマーク位置 (atlas / ワールド座標)。 */
  landmarkWorld = (id: string): Vec3 => {
    const l = this.atlas!.landmark(id);
    const seg = this.segmentFor(l.bone, l.position);
    seg.updateWorldMatrix(true, false);
    const v = new THREE.Vector3(...this.landmarkLocal(id)).applyMatrix4(seg.matrixWorld);
    this.root.worldToLocal(v);
    return [v.x, v.y, v.z];
  };

  /** 計測関数にそのまま渡せる座標の引き方。 */
  get lookup(): PointLookup {
    return this.landmarkWorld;
  }

  showLandmarks(ids: string[], style: LandmarkStyle = {}): void {
    const atlas = this.atlas!;
    for (const id of ids) {
      this.hideLandmarks([id]);
      if (!atlas.landmarks.has(id)) continue;
      const l = atlas.landmark(id);
      const mat = new THREE.MeshBasicMaterial({ color: style.color ?? 0xff4d4f, depthTest: false });
      const marker = new THREE.Mesh(new THREE.SphereGeometry(style.size ?? 2.5, 16, 12), mat);
      marker.renderOrder = 10;
      marker.position.set(...this.landmarkLocal(id));
      marker.userData.landmark = id;
      const label = style.label ?? this.locale;
      if (label) {
        const text = label === "ja" ? l.name_ja : label === "en" ? l.name_en : l.id;
        const obj = new CSS2DObject(makeLabel(text, "landmark"));
        obj.center.set(-0.08, 0.5);
        marker.add(obj);
      }
      this.segmentFor(l.bone, l.position).add(marker);
      this.markers.set(id, marker);
    }
    this.requestRender();
  }

  hideLandmarks(ids?: string[]): void {
    for (const id of ids ?? [...this.markers.keys()]) {
      const m = this.markers.get(id);
      if (!m) continue;
      m.removeFromParent();
      m.traverse((o) => {
        if (o instanceof CSS2DObject) o.element.remove();
      });
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
      this.markers.delete(id);
    }
    this.requestRender();
  }

  /** ランドマーク位置を変更する (エディタ用)。 */
  moveLandmark(id: string, local: Vec3): void {
    const l = this.atlas!.landmark(id);
    l.position = local;
    l.method = "manual";
    this.markers.get(id)?.position.set(...local);
    this.requestRender();
  }

  // ---------------------------------------------------------------- 疾患・術式のシーン

  private get ctx(): SceneContext {
    return {
      atlas: this.atlas!,
      local: this.landmarkLocal,
      bend: this.bent,
      segmentFor: this.segmentFor,
      frame: this.boneFrame,
      morph: (b, p) => {
        const m = this.morphs.get(b);
        const f = m ? this.boneFrame(b) : null;
        return m && f ? morphPointAll(m, f, p) : p;
      },
      visible: (b) => this.isBoneVisible(b),
      root: this.root,
      geometry: (b) => {
        const g = this.bones.get(b)?.geometry;
        return g?.index ? { positions: g.getAttribute("position").array, index: g.index.array } : null;
      },
    };
  }

  /** 状態をまるごと当てる (前の状態は消える)。 */
  applyScene(spec: SceneSpec): void {
    if (this.disposed) return;
    if (!this.atlas || !this.rig) throw new Error("load() first");
    this.animation?.resolve();
    this.animation = null;
    this.dissolve.clear();
    this.buildScene(spec);
    this.shown = spec;
  }

  private buildScene(spec: SceneSpec): void {
    this.clearScene();
    this.tween = null;
    this.turnTo(spec.heading ?? 0);
    this.grafting = false;
    this.graftMaterial.opacity = 1;
    this.sceneDirty = false;
    this.currentScene = spec;
    this.showResected = spec.showResected ?? true;
    this.resectedMaterial.opacity = RESECTED_OPACITY;
    this.morphs = morphsByBone(spec.morphs);
    this.cuts = spec.cuts ?? [];
    this.fractures = spec.fractures ?? [];
    this.updateMorphGeometry();
    this.rebuildPieces();
    this.applyCutAngles(this.cuts);
    this.applyMorphMotion();
    this.setPose(spec.pose ?? {});
    this.drawCutLines();
    this.root.updateMatrixWorld(true);

    const ctx = this.ctx;
    this.soft = new SoftTissue(ctx, this.softSpec(spec), this.fusedMaterial, this.locale);
    this.root.add(this.soft.group);
    const held = [...(spec.implants ?? []), ...(spec.jointLigaments ?? [])];
    if (held.length || spec.arrows?.length) {
      this.implants = new Implants(ctx, held, spec.arrows ?? [], this.locale);
      this.root.add(this.implants.group);
    }
    this.structures?.show(spec.soft?.structures ?? [], this.locale, spec.soft?.structureLabelAt, { craniectomy: spec.soft?.craniectomy, occiputShift: spec.soft?.occiputShift, condyles: spec.soft?.condyles, ribResection: spec.soft?.ribResection, paralysed: spec.soft?.paralysed, transferred: spec.soft?.transferred, torticollis: spec.soft?.torticollis, flail: spec.soft?.flail, sternum: spec.soft?.sternum, showResected: spec.showResected });
    this.addSpacers();
    for (const kind of spec.overlays ?? []) this.sceneOverlayOff.push(this.addSceneOverlay(kind));
    const tint = spec.tint ?? {};
    // 壊死した骨は、もとの骨を半透明にしたときに、中の孔が見えるように透かす
    const see = !!spec.fractures?.some((f) => spec.ghost?.includes(f.bone));
    for (const m of [this.partMaterials.necrotic, this.partMaterials.fibrous]) Object.assign(m, { transparent: see, opacity: see ? 0.55 : 1, depthWrite: !see, needsUpdate: true });
    for (const bone of new Set([...Object.keys(tint), ...(spec.ghost ?? [])])) {
      this.setBoneStyle(bone, { color: tint[bone], opacity: spec.ghost?.includes(bone) ? GHOST_OPACITY : 1 });
    }
    this.refreshMarkers();
  }

  /** 現在の状態。 */
  get currentSceneSpec(): SceneSpec {
    return this.currentScene;
  }

  /**
   * 文字と作図の線を見せるか。消すと絵だけになり、`capture()` で写した画像にも入らない (スライドに自分で文字を入れるときなど)。
   * Shows or hides the labels and the measurement lines, on screen and in `capture()`.
   */
  setAnnotations(shown: boolean): void {
    if (shown === this.annotated) return;
    this.annotated = shown;
    this.dissolve.clear();
    this.labelRenderer.domElement.style.display = shown ? "" : "none";
    for (const o of this.overlays.values()) o.line.visible = shown;
    this.requestRender();
  }

  /** Change the label language and redraw the current scene. */
  setLocale(locale: Locale): void {
    if (locale === this.locale) return;
    this.locale = locale;
    if (this.atlas) this.redrawScene();
  }

  /** 正常 (何もない) 状態に戻す。 */
  resetScene(): void {
    this.applyScene({});
  }

  /**
   * from → to へなめらかに動かす。ポーズ・骨折の潰れ・骨切りの角度・椎弓の開き方を補間し、
   * 新しい骨化・ヘルニア・腫瘍などは少しずつ大きくなり、切除されるものは薄れて消える。
   * 補間できない違い (インプラント・骨の半透明・作図など) は、動きの前と後に画面を溶け込ませて入れ替える。
   * 骨の位置が from と to で同じなら、インプラントは術野の外から入ってくる。セメントは骨の動きに合わせてふくらむ。
   */
  animateScene(from: SceneSpec, to: SceneSpec, ms = 1800): Promise<void> {
    if (this.disposed) return Promise.resolve();
    this.animation?.resolve();
    this.animation = null;
    if (this.shown !== from) this.applyScene(from);
    return new Promise((resolve) => {
      this.animation = { from, to, k: 0, last: performance.now(), ms, resolve };
      this.requestRender();
    });
  }

  /**
   * from と to の間の、時刻 t (0–1) の状態で止める (スライダー用)。animateScene と同じ動き (緩急も付くので、t は時間にそのまま比例させる)。
   * t = 0 / 1 は applyScene(from) / applyScene(to) と同じ。同じ from / to (同一のオブジェクト) で続けて呼ぶ間は、骨や軟部組織をできるだけ作り直さない。
   */
  seekScene(from: SceneSpec, to: SceneSpec, t: number): void {
    if (this.disposed) return;
    this.animation?.resolve();
    this.animation = null;
    this.showBetween(from, to, t);
  }

  /** 移行の途中を見せる。始めと終わりは画面を溶け込ませ、骨と部品はその間に動かす (timeline)。 */
  private showBetween(from: SceneSpec, to: SceneSpec, t: number): void {
    const w = this.tween?.from === from && this.tween.to === to ? this.tween : null;
    if (!(t > 0)) return this.applyScene(from);
    if (t >= 1) {
      if (w?.part !== "end") return this.applyScene(to);
      // もう to を描いてある
      this.tween = null;
      this.shown = to;
      this.dissolve.clear();
      return this.requestRender();
    }
    const span = w?.span ?? DISSOLVE;
    const { part, at } = timeline(t, span);
    if (part === "start" && w?.part !== "start") {
      if (this.shown !== from) this.applyScene(from);
      this.keepPicture();
      this.prepareTween(from, to);
      this.applyTween(0);
    } else if (part === "end" && w?.part !== "end") {
      if (!w) this.prepareTween(from, to);
      this.applyTween(1);
      this.turnTo(to.heading ?? 0);
      const ready = this.tween!;
      this.keepPicture();
      this.buildScene(to);
      this.tween = { from, to, at: t, part, span: ready.span };
    } else if (part === "move") {
      if (!w || w.part === "end") this.prepareTween(from, to);
      this.dissolve.clear();
      this.applyTween(at);
      this.turnTo((from.heading ?? 0) + ((to.heading ?? 0) - (from.heading ?? 0)) * at);
    }
    this.dissolve.set(part === "move" ? 0 : 1 - at);
    Object.assign(this.tween!, { at: t, part });
    // 溶け込みの長さは、組み立ててみて分かる。見込みと違えば見せ直す
    if (this.tween!.span !== span) return this.showBetween(from, to, t);
    this.requestRender();
  }

  /** 今の状態を描いて写し取る。このあと状態を変えても、写した画面から少しずつ移れる。 */
  private keepPicture(): void {
    this.dissolve.clear();
    this.stale = true;
    this.draw();
    this.dissolve.take(this.camera);
  }

  /** 骨片の対応を決めるための骨の形 */
  private get shapes(): FractureShapes {
    return { atlas: this.atlas!, vertices: (bone) => this.restPositions.get(bone) };
  }

  /** 途中を見せる準備: from の部品に、to で加わる切除を足しておく。 */
  private prepareTween(from: SceneSpec, to: SceneSpec): void {
    // 半透明の骨は動いている間も両方の分を見せる
    this.buildScene({ ...from, ghost: [...new Set([...(from.ghost ?? []), ...(to.ghost ?? [])])] });
    // to で新しく加わる切除は最初から見せる (角度は 0 から)
    const extra = (to.cuts ?? []).filter((c) => !(from.cuts ?? []).some((d) => d.bone === c.bone && d.kind === c.kind));
    if (extra.length || to.fractures?.length) {
      this.cuts = [...(from.cuts ?? []), ...extra];
      this.fractures = lerpFractures(from.fractures ?? [], to.fractures ?? [], 0, this.shapes);
      this.rebuildPieces();
      this.applyCutAngles(this.cuts, 0);
      if (JSON.stringify(from.fractures ?? []) === JSON.stringify(to.fractures ?? [])) this.drawCutLines();
      this.refreshMarkers();
    }
    // 移植骨は少しずつ詰まっていく
    const grafted = (to.cuts ?? []).filter((c) => c.graft && (from.cuts ?? []).some((d) => d.bone === c.bone && d.kind === c.kind && !d.graft));
    if (grafted.length) {
      this.cuts = this.cuts.map((c) => (grafted.some((d) => d.bone === c.bone && d.kind === c.kind) ? { ...c, graft: true } : c));
      this.rebuildPieces();
      this.grafting = true;
    }
    this.addEntering(from, to);
    // to で現れるもの (骨化・ヘルニアなど) も作っておき、少しずつ大きくする
    this.soft?.dispose();
    this.soft = new SoftTissue(this.ctx, this.softSpec(from), this.fusedMaterial, this.locale, this.softSpec(to));
    this.root.add(this.soft.group);
    this.tween = { from, to, at: 0, part: "move", span: dissolveSpan(from, to, !!this.implants?.slides) };
  }

  /** 骨の形と位置が同じ 2 つの状態の間では、to で加わるインプラントを術野の外から入れて見せる (applyTween の enter)。 */
  private addEntering(from: SceneSpec, to: SceneSpec): void {
    const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    const still = same(from.pose ?? {}, to.pose ?? {}) && same(from.morphs ?? [], to.morphs ?? []) && same(from.cuts ?? [], to.cuts ?? []) && same(from.fractures ?? [], to.fractures ?? []);
    const had = [...(from.implants ?? []), ...(from.jointLigaments ?? [])];
    // セメントは、椎体が持ち上がるのに合わせてふくらむ
    const entering = (to.implants ?? []).filter((i) => (still || i.kind === "cement") && !had.some((j) => same(i, j)));
    // 骨を分け直すと、骨片に付いていたインプラントも外れるので作り直す
    if (!entering.length && !had.length) return;
    this.implants?.dispose();
    this.implants = new Implants(this.ctx, [...had, ...entering], (entering.length ? to : from).arrows ?? [], this.locale, new Set(entering));
    this.root.add(this.implants.group);
  }

  /** 軟部組織の指定。ケージ・人工椎間板に置き換えた椎間板は描かない。 */
  private softSpec(spec: SceneSpec): SoftTissueSpec {
    return { ...spec.soft, removed: [...new Set([...(spec.soft?.removed ?? []), ...replacedDiscs(spec)])] };
  }

  /** 今の状態を作り直す (骨の表示・言語が変わったとき)。途中で止めているならその位置を保つ。 */
  private redrawScene(): void {
    const w = this.tween;
    if (!w) return this.applyScene(this.currentScene);
    const playing = this.animation;
    this.animation = null;
    this.dissolve.clear();
    this.tween = null;
    this.shown = null;
    this.showBetween(w.from, w.to, w.at);
    this.animation = playing;
  }

  private stepAnimation(now: number): void {
    const a = this.animation!;
    // 描くのに時間のかかったコマの分は待たせる (その間に進めると、動きが飛んで見える)
    a.k = Math.min(1, a.k + Math.min(MAX_FRAME, Math.max(0, now - a.last)) / a.ms);
    a.last = now;
    this.animation = null;
    this.showBetween(a.from, a.to, a.k);
    if (a.k < 1) this.animation = a;
    else a.resolve();
  }

  /** prepareTween した 2 つの状態の間の、割合 e の形にする。 */
  private applyTween(e: number): void {
    const a = this.tween!;
    // 変形の補間
    const [fm, tm] = [a.from.morphs ?? [], a.to.morphs ?? []];
    const like = (x: MorphSpec) => (y: MorphSpec) => x.bone === y.bone && (x.kind === "erosion") === (y.kind === "erosion") && x.endplate === y.endplate;
    const morphs = morphsByBone(
      [...tm, ...fm.filter((x) => !tm.some(like(x)))].map((base) => {
        const [f, t] = [fm.find(like(base)), tm.find(like(base))];
        const mix = (k: "amount" | "retropulsion" | "closed") => (f?.[k] ?? 0) + ((t?.[k] ?? 0) - (f?.[k] ?? 0)) * e;
        return { ...base, amount: mix("amount"), retropulsion: mix("retropulsion"), closed: mix("closed") };
      }),
    );
    this.morphs = morphs;
    this.updateMorphGeometry();
    // 骨切り角の補間
    const cuts = this.cuts.map((c) => {
      const t = a.to.cuts?.find((d) => d.bone === c.bone && d.kind === c.kind);
      const f = a.from.cuts?.find((d) => d.bone === c.bone && d.kind === c.kind);
      const fa = f?.angle ?? 0;
      const ta = t ? t.angle ?? (c.kind === "pso" ? 30 : c.kind === "chance" ? 15 : c.kind === "dens" ? 0 : 35) : 0;
      const [fd, td] = [f?.displacement ?? 0, t?.displacement ?? 0];
      return { ...c, angle: fa + (ta - fa) * e, displacement: fd + (td - fd) * e };
    });
    this.applyCutAngles(cuts);
    const hand = [...handBetween(a.from, a.to, e), ...fingerBetween(a.from, a.to, e)];
    const fractures = lerpFractures(a.from.fractures ?? [], a.to.fractures ?? [], e, this.shapes).map((x) => hand.find((h) => h.bone === x.bone) ?? x);
    // 骨の曲がりが変わる間は、形から作り直す
    const now = (x: FractureSpec) => this.fractures.find((y) => y.bone === x.bone);
    if (fractures.some((x) => x.bend?.angle !== now(x)?.bend?.angle || x.bow?.angle !== now(x)?.bow?.angle || (x.twist?.angle ?? 0) !== (now(x)?.twist?.angle ?? 0) || (x.stretch?.amount ?? 0) !== (now(x)?.stretch?.amount ?? 0) || (x.neck?.angle ?? 0) !== (now(x)?.neck?.angle ?? 0) || (x.waist?.amount ?? 0) !== (now(x)?.waist?.amount ?? 0) || (x.bump?.amount ?? 0) !== (now(x)?.bump?.amount ?? 0) || (x.tether?.amount ?? 0) !== (now(x)?.tether?.amount ?? 0) || (x.protrude?.amount ?? 0) !== (now(x)?.protrude?.amount ?? 0) || JSON.stringify(x.flatten) !== JSON.stringify(now(x)?.flatten) || JSON.stringify(x.shrink) !== JSON.stringify(now(x)?.shrink) || JSON.stringify(x.hollow) !== JSON.stringify(now(x)?.hollow))) {
      this.fractures = fractures;
      this.rebuildPieces();
      this.moveFragments(fractures);
      // 骨片に付いていたインプラントと靱帯も、曲がった骨の上に置き直す
      this.addEntering(a.from, a.to);
    }
    this.moveFragments(fractures);
    // 骨片をまたぐ神経と、骨片を引く筋は、骨片が動くたびに結び直す
    if ((a.from.implants?.some((x) => x.kind === "ringFixator") || a.from.jointLigaments?.some((x) => ["radialNerve", "radialPalsy", "volkmann", "trapezius", "omovertebralBone", "hipMuscles", "iliopsoas", "tibialisPosterior", "flexorDigitorum", "palmarCord", "achilles", "extensorHood", "terminalExtensor"].includes(x.kind) || ((x.kind === "supraspinatus" || x.kind === "hamstrings" || x.kind === "rectusFemoris" || x.kind === "asisMuscles") && x.moved))) && JSON.stringify(a.from.fractures ?? []) !== JSON.stringify(a.to.fractures ?? [])) this.addEntering(a.from, a.to);
    const [off, put] = [a.from, a.to].map((s) => s.soft?.occiputShift ?? [0, 0, 0]);
    if (off.some((x, i) => x !== put[i])) this.structures?.shiftOcciput(off.map((x, i) => x + (put[i] - x) * e) as [number, number, number]);
    const sunk = [a.from, a.to].map((s) => (s.soft?.flail?.stage === "sunken" ? 1 : 0));
    if (sunk[0] !== sunk[1]) this.structures?.sinkFlail(sunk[0] + (sunk[1] - sunk[0]) * e);
    const slid = [a.from, a.to].map((s) => (s.soft?.sternum?.stage === "displaced" ? 1 : 0));
    if (slid[0] !== slid[1]) this.structures?.slideSternum(slid[0] + (slid[1] - slid[0]) * e);
    // 膝に巻き付く大腿四頭筋と母指の腱は、いまの関節の角度で作り直す
    const bent = kneeBetween(a.from, a.to, e) ?? triggerThumbBetween(a.from, a.to, e) ?? toeFlexorBetween(a.from, a.to, e);
    if (bent) this.addEntering(bent, a.to);
    this.applyMorphMotion();
    this.setPose(lerpPose(a.from.pose ?? {}, a.to.pose ?? {}, e));
    this.implants?.enter(e);
    this.soft?.setBlend(e);
    // 取り出した骨 (骨頭など) は、次の段階で見せないなら薄れて消える
    if (a.to.showResected === false) this.resectedMaterial.opacity = RESECTED_OPACITY * (1 - e);
    if (this.grafting) this.graftMaterial.opacity = e;
    this.blendTint(a.from, a.to, e);
    if (this.markers.size) this.refreshMarkers();
  }

  /** 骨の色 (浮腫・感染など) を少しずつ変える。 */
  private blendTint(from: SceneSpec, to: SceneSpec, e: number): void {
    const base = this.boneMaterial.color;
    for (const bone of new Set([...Object.keys(from.tint ?? {}), ...Object.keys(to.tint ?? {})])) {
      const [a, b] = [from.tint?.[bone] ?? base, to.tint?.[bone] ?? base];
      this.boneMaterials.get(bone)?.color.copy(new THREE.Color(a)).lerp(new THREE.Color(b), e);
    }
  }

  private clearScene(): void {
    this.soft?.dispose();
    this.soft = null;
    this.implants?.dispose();
    this.implants = null;
    for (const s of this.spacers) {
      s.removeFromParent();
      (s as THREE.Mesh).geometry?.dispose();
      ((s as THREE.Mesh).material as THREE.Material | undefined)?.dispose();
    }
    this.spacers = [];
    for (const off of this.sceneOverlayOff) off();
    this.sceneOverlayOff = [];
    for (const bone of [...Object.keys(this.currentScene.tint ?? {}), ...Object.keys(this.tween?.to.tint ?? {}), ...(this.currentScene.ghost ?? [])]) this.setBoneStyle(bone, {});
    this.rig?.resetOsteotomies();
  }

  private addSceneOverlay(kind: OverlayKind): () => void {
    switch (kind) {
      case "pelvic":
        return addPelvicParameterOverlays(this);
      case "lordosis":
        return addLumbarLordosisOverlays(this);
      case "kyphosis":
        return addKyphosisOverlays(this);
      case "sva":
        return addSvaOverlays(this);
      case "coronal":
        return addCoronalCobbOverlays(this);
      case "cervical":
        return addCervicalOverlays(this);
      case "atlantoaxial":
        return addAtlantoaxialOverlays(this);
      case "mcrae":
        return addMcRaeOverlays(this);
      case "legLength":
        return addLegLengthOverlays(this);
      case "lateralWallA1L":
        return addLateralWallOverlays(this, "L", "A1");
      case "lateralWallA2L":
        return addLateralWallOverlays(this, "L", "A2");
      case "pauwels1L":
      case "pauwels2L":
      case "pauwels3L":
        return addPauwelsOverlays(this, "L", Number(kind[7]) as 1 | 2 | 3);
      case "cobbT12L2":
        return addCoronalCobbOverlays(this, ["T12", "L2"], true);
      case "symphysis":
        return addSymphysisOverlays(this);
      case "ulnarVarianceL":
        return addUlnarVarianceOverlays(this, "L");
      case "femoralVersionL":
        return addFemoralVersionOverlays(this, "L");
      case "neckShaftL":
        return addNeckShaftOverlays(this, "L");
      case "tipApexL":
        return addTipApexOverlays(this, "L");
      case "legAxisL":
        return addLegAxisOverlays(this, "L");
      case "centerEdgeL":
        return addCenterEdgeOverlays(this, "L");
      case "ilioischialL":
        return addIlioischialOverlay(this, "L");
      case "ilioischialBrokenL":
        return addIlioischialOverlay(this, "L", true);
      case "alphaL":
        return addAlphaOverlay(this, "L");
      case "kleinL":
        return addKleinOverlay(this, "L");
      case "meyerding":
        return addMeyerdingOverlay(this);
      case "croweL":
        return addCroweOverlay(this, "L");
      case "ihdiL":
        return addDdhOverlay(this, "L", "ihdi");
      case "tonnisDdhL":
        return addDdhOverlay(this, "L", "tonnis");
      case "radiocapitellarL":
        return addRadiocapitellarOverlay(this, "L");
      case "humeralLineL":
        return addHumeralLineOverlay(this, "L");
      case "wristL":
        return addWristOverlays(this, "L");
      case "acromiohumeralL":
        return addAcromiohumeralOverlay(this, "L");
      case "coracoclavicularL":
        return addCoracoclavicularOverlay(this, "L");
      case "shoulderCenterL":
        return addShoulderCenterOverlay(this, "L");
      case "halluxL":
        return addHalluxOverlays(this, "L");
      case "patellaHeightL":
        return addPatellaHeightOverlays(this);
      case "boehlerL":
        return addBoehlerOverlays(this, "L");
      case "humeralNeckL":
        return addHumeralNeckOverlays(this, "L");
      case "carryingL":
        return addCarryingOverlays(this, "L");
      default:
        return addLocalKyphosisOverlays(this, ...(kind.slice(3).split("-") as [string, string]));
    }
  }

  private readonly refined = new Set<string>();

  /** 面が粗いと変形の形が出ないので、はじめて変形するときに細かく割っておく (形は変わらない)。 */
  private refineBone(id: string, m: MorphSpec): void {
    const mesh = this.bones.get(id);
    const f = this.boneFrame(id);
    const area = f ? morphRefinement(m, f) : null;
    if (!mesh?.geometry.index || !area || this.refined.has(id)) return;
    this.refined.add(id);
    const { positions, index } = refineMesh({ positions: this.restPositions.get(id)!, index: mesh.geometry.index.array }, area.inside, area.maxEdge);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setIndex(new THREE.BufferAttribute(index, 1));
    g.computeVertexNormals();
    mesh.geometry.dispose();
    mesh.geometry = g;
    this.restPositions.set(id, positions.slice());
  }

  /** 変形を頂点に当てる。 */
  private updateMorphGeometry(): void {
    for (const [id, list] of this.morphs) for (const m of list) this.refineBone(id, m);
    for (const [id, rest] of this.restPositions) {
      const mesh = this.bones.get(id);
      if (!mesh) continue;
      const pos = mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
      const m = this.morphs.get(id);
      const f = m ? this.boneFrame(id) : null;
      const arr = pos.array as Float32Array;
      if (!m || !f) {
        if (mesh.userData.morphed) {
          arr.set(rest);
          pos.needsUpdate = true;
          mesh.geometry.computeVertexNormals();
          mesh.userData.morphed = false;
        }
        continue;
      }
      for (let i = 0; i < rest.length; i += 3) {
        const q = morphPointAll(m, f, [rest[i], rest[i + 1], rest[i + 2]]);
        arr[i] = q[0];
        arr[i + 1] = q[1];
        arr[i + 2] = q[2];
      }
      pos.needsUpdate = true;
      mesh.geometry.computeVertexNormals();
      mesh.geometry.computeBoundingSphere();
      mesh.userData.morphed = true;
      for (const p of this.pieces.get(id) ?? []) if (p.userData.rest) this.morphPiece(p, m, f);
    }
  }

  /** 平面で切った部分 (頂点を骨と共有しない) に変形を当てる。 */
  private morphPiece(piece: THREE.Mesh, m: MorphSpec[], f: VertebraFrame): void {
    const rest = piece.userData.rest as Float32Array;
    const pos = piece.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < rest.length; i += 3) pos.setXYZ(i / 3, ...morphPointAll(m, f, [rest[i], rest[i + 1], rest[i + 2]]));
    pos.needsUpdate = true;
    piece.geometry.computeBoundingSphere();
  }

  /** 変形した椎骨の上の脊柱を、潰れた上終板に乗せる。 */
  private applyMorphMotion(): void {
    const rig = this.rig!;
    for (const [bone, m] of this.morphs) {
      if (this.cuts.some((c) => c.bone === bone && (c.kind === "pso" || c.kind === "chance"))) continue;
      for (const one of m) rig.setMorph(one);
    }
  }

  /** 骨切り・椎弓形成の角度を当てる。 */
  private applyCutAngles(cuts: CutSpec[], override?: number): void {
    const rig = this.rig!;
    for (const c of cuts) {
      const f = this.boneFrame(c.bone);
      if (!f) continue;
      const cut = override === undefined ? c : { ...c, angle: override, displacement: 0 };
      const os = osteotomyHinge(cut, f);
      if (os) rig.setOsteotomy(c.bone, os.hinge, f.left, os.flexion, 0, os.shift);
      for (const h of laminoplastyHinges(cut, f)) {
        const flap = this.flaps.find((x) => x.bone === c.bone && x.label === h.label);
        if (!flap) continue;
        flap.outer.quaternion.setFromAxisAngle(new THREE.Vector3(...f.up), THREE.MathUtils.degToRad(h.rotation));
        flap.outer.position.set(...h.hinge).add(new THREE.Vector3(...(h.shift ?? [0, 0, 0])));
      }
    }
  }

  /** 四肢の骨折の骨片を動かす (骨片の座標系は rebuildPieces が作る)。 */
  private moveFragments(fractures: FractureSpec[]): void {
    for (const spec of fractures) {
      const f = fractureAxes(this.atlas!, spec);
      if (!f) continue;
      spec.fragments.forEach((m, i) => {
        const g = this.fragments.get(`${spec.bone}:frag${i}`);
        if (!g) return;
        const at = (p: Vec3) => new THREE.Vector3(...moveFragment(m, f, p));
        const o = at([0, 0, 0]);
        g.matrix.makeBasis(at([1, 0, 0]).sub(o), at([0, 1, 0]).sub(o), at([0, 0, 1]).sub(o)).setPosition(o);
        g.matrixWorldNeedsUpdate = true;
      });
    }
  }

  /** 切除に合わせて骨を部分に分ける。 */
  private rebuildPieces(): void {
    const rig = this.rig;
    if (!rig) return;
    for (const f of this.flaps) f.outer.removeFromParent();
    this.flaps = [];
    for (const c of this.cuts) {
      const fr = this.boneFrame(c.bone);
      if (!fr) continue;
      for (const h of laminoplastyHinges(c, fr)) {
        const outer = new THREE.Group();
        const inner = new THREE.Group();
        outer.position.set(...h.hinge);
        inner.position.set(-h.hinge[0], -h.hinge[1], -h.hinge[2]);
        outer.add(inner);
        rig.frameOf(c.bone).add(outer);
        this.flaps.push({ bone: c.bone, label: h.label, outer, inner, hinge: h.hinge, up: fr.up });
      }
    }

    for (const line of this.cutLines) {
      line.geometry.dispose();
      line.material.dispose();
    }
    this.cutLines = [];
    for (const g of this.fragments.values()) g.removeFromParent();
    this.fragments.clear();
    for (const spec of this.fractures) {
      spec.fragments.forEach((_, i) => {
        const g = new THREE.Group();
        g.matrixAutoUpdate = false;
        rig.frameOf(spec.bone).add(g);
        this.fragments.set(`${spec.bone}:frag${i}`, g);
      });
    }
    this.moveFragments(this.fractures);

    for (const [id, full] of this.bones) {
      for (const p of this.pieces.get(id) ?? []) {
        if (p !== full) {
          p.removeFromParent();
          p.geometry.dispose();
        }
      }
      const myCuts = this.cuts.filter((c) => c.bone === id);
      if (!myCuts.length && !this.fractures.some((x) => x.bone === id)) {
        rig.frameOf(id).add(full);
        full.visible = !this.hidden.has(id);
        this.pieces.set(id, [full]);
        continue;
      }
      full.removeFromParent();
      const rest = this.restPositions.get(id)!;
      if (this.buildFragments(id, full, rest)) continue;
      if (this.buildSolidPieces(id, full, rest, myCuts)) continue;
      rig.frameOf(id).add(full);
      full.visible = !this.hidden.has(id);
      this.pieces.set(id, [full]);
    }
  }

  /** 骨切りで分けたが、まだ動いていない骨片の境目に赤い線を引く (すき間も色もなく、切ったことが見えないため)。動きの間は引かない */
  private cutLines: LineSegments2[] = [];
  private drawCutLines(): void {
    const draw = (on: THREE.Mesh, segs: number[]) => {
      if (!segs.length) return;
      const mat = new LineMaterial({ color: CUT_LINE, linewidth: 3, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const line = new LineSegments2(new LineSegmentsGeometry().setPositions(segs), mat);
      line.name = "cutline";
      this.fragments.get(on.name)!.add(line);
      this.cutLines.push(line);
    };
    for (const spec of this.fractures) {
      if (!spec.osteotomy || spec.osteotomy === "shape" || this.hidden.has(spec.bone)) continue;
      const plain = (this.pieces.get(spec.bone) ?? []).filter((m) => m.userData.piece !== "removed" && !m.userData.part && this.fragments.has(m.name));
      if (spec.osteotomy === "cut" && plain[0]) draw(plain[0], cutLine(plain[0].geometry));
      else plain.forEach((a, i) => {
        for (const b of plain.slice(i + 1)) {
          const segs = cutLine(a.geometry, b.geometry);
          if (!segs.length) continue;
          const [p, q] = [a, b].map((m) => new THREE.Vector3(segs[0], segs[1], segs[2]).applyMatrix4(this.fragments.get(m.name)!.matrix));
          if (p.distanceTo(q) <= 0.3) draw(a, segs);
        }
      });
    }
  }

  /** 骨ごとの、最後に細かく割った面。動きの間は割る範囲が変わらないので、コマごとに割り直さない */
  private readonly fineBones = new Map<string, { key: string; from: Float32Array; positions: Float32Array; index: Uint32Array; normals: Float32Array }>();

  /** 四肢の骨を骨折面で切り、骨片ごとに分ける。骨折がなければ false。 */
  private buildFragments(id: string, full: THREE.Mesh, rest: Float32Array): boolean {
    const spec = this.fractures.find((x) => x.bone === id);
    const f = spec ? fractureAxes(this.atlas!, spec) : null;
    if (!spec || !f) return false;
    const list: THREE.Mesh[] = [];
    let index: ArrayLike<number> = full.geometry.index!.array;
    let normals: ArrayLike<number> = full.geometry.getAttribute("normal").array;
    if (spec.bend?.angle || spec.bow?.angle || spec.turn?.angle || spec.bump?.amount || spec.bump?.twin?.amount || spec.flatten?.amount || spec.tether?.amount || spec.twist?.angle || spec.stretch?.amount || spec.shrink || spec.waist?.amount || spec.neck?.angle || spec.protrude?.amount || spec.hollow?.amount) {
      const bump = spec.bump?.fine ? spec.bump : spec.hollow ? { center: spec.hollow.near.center, radius: spec.hollow.near.radius / 1.6 } : spec.waist ? { center: spec.waist.at, radius: spec.waist.half } : spec.neck ? { center: add(spec.neck.pivot, scale(spec.neck.dir, (spec.neck.from + spec.neck.to) / 2)), radius: 18 } : spec.bend?.fine ? { center: [0, (spec.bend.from + spec.bend.to) / 2, 0] as [number, number, number], radius: (spec.bend.from - spec.bend.to) / 2 } : null; // 面を細かく割る範囲
      if (bump) {
        const centers = [bump.center ?? ([0, 0, 0] as [number, number, number]), ...(spec.bump?.fine && spec.bump.twin ? [spec.bump.twin.center] : [])].map((x) => fromLocal(f, x));
        const key = JSON.stringify([centers, bump.radius]);
        let fine = this.fineBones.get(id);
        if (fine?.key !== key || fine.from !== rest) {
          const parents: number[] = [];
          const mesh = refineMesh({ positions: rest, index }, (p, half) => Math.min(...centers.map((c) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))) - (half > bump.radius ? half : 0) < 1.6 * bump.radius, bump.radius > 60 ? 2 : 1, parents); // 骨幹の全長のように広い範囲は 2 mm で足りる
          const n = Array.from(normals);
          for (let i = 0; i < parents.length; i += 2) for (let k = 0; k < 3; k++) n.push(n[parents[i] * 3 + k] + n[parents[i + 1] * 3 + k]);
          fine = { key, from: rest, ...mesh, normals: Float32Array.from(n) };
          this.fineBones.set(id, fine);
        }
        ({ positions: rest, index, normals } = fine);
      }
      const src = rest;
      rest = new Float32Array(src.length);
      for (let i = 0; i < src.length; i += 3) rest.set(bendPoint(spec, f, [src[i], src[i + 1], src[i + 2]]), i);
      if (bump) {
        const g = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(rest, 3)).setIndex(Array.from(index));
        g.computeVertexNormals();
        // 動いた所だけ、膨らんだ面の向きにする (ほかは、もとの滑らかな陰影のまま)
        const [raw, smooth, q] = [g.getAttribute("normal").array, normals, new THREE.Vector3()];
        normals = Float32Array.from(raw, (_, i) => {
          const [j, k] = [i - (i % 3), i % 3];
          if (!k) {
            const w = Math.min(1, Math.hypot(rest[j] - src[j], rest[j + 1] - src[j + 1], rest[j + 2] - src[j + 2]) / 0.6);
            q.set(smooth[j], smooth[j + 1], smooth[j + 2]).normalize().multiplyScalar(1 - w).add(new THREE.Vector3(raw[j], raw[j + 1], raw[j + 2]).multiplyScalar(w)).normalize();
          }
          return q.getComponent(k);
        });
      }
    }
    const cut = (index: ArrayLike<number>, tree: CutTree) => [...cutSolid(rest, normals, index, tree, f)];
    let parts: [PieceLabel, THREE.BufferGeometry][];
    if (spec.fragments.some((x) => x.whole)) {
      const others: number[] = [];
      parts = islands(rest, index).flatMap(({ index, center }) => {
        const i = fragmentAt(spec, f, center);
        if (spec.fragments[i]?.whole) return cut(index, `frag${i}`);
        others.push(...index);
        return [];
      });
      parts.push(...cut(others, fractureTree(spec)));
    } else parts = cut(index, fractureTree(spec));
    for (const [label, g] of parts) {
      const part = spec.fragments[fragmentIndex(label)];
      const removed = !!part?.removed;
      if (removed && !this.showResected) continue;
      const mesh = new THREE.Mesh(g, removed ? this.resectedMaterial : part?.material ? this.partMaterials[part.material] : part?.tint ? this.tintMaterial(part.tint, part.clear) : full.material);
      mesh.name = `${id}:${label}`;
      mesh.userData.bone = id;
      mesh.userData.piece = removed ? "removed" : label;
      if (part?.material || part?.tint || part?.native) mesh.userData.part = true;
      mesh.visible = !this.hidden.has(id);
      if (removed) mesh.renderOrder = 3;
      this.segmentForLabel(id, label).add(mesh);
      list.push(mesh);
    }
    this.pieces.set(id, list);
    return true;
  }

  /** 骨を切除の平面で切り、断面にふたのある部分に分ける。切る平面がなければ false。 */
  private buildSolidPieces(id: string, full: THREE.Mesh, rest: Float32Array, cuts: CutSpec[]): boolean {
    const f = this.boneFrame(id);
    if (!f) return false;
    const trees = cuts.map((c) => cutTree(c, f)).filter((t) => t !== null);
    if (!trees.length) return false;
    const french = cuts.some((c) => c.kind === "laminoplastyFrench");
    const graft = cuts.some((c) => c.graft);
    const normals = full.geometry.getAttribute("normal").array;
    const morph = this.morphs.get(id);
    const list: THREE.Mesh[] = [];
    for (const [label, g] of cutSolidAll(rest, normals, full.geometry.index!.array, trees, f)) {
      // 椎弓形成の溝と割れ目は、開いた椎弓に重なるので赤く残さない
      if (label === "removed" && ((!this.showResected && !graft) || french)) continue;
      const mesh = new THREE.Mesh(g, label !== "removed" ? full.material : graft ? this.graftMaterial : this.resectedMaterial);
      mesh.name = `${id}:${label}`;
      mesh.userData.bone = id;
      mesh.userData.piece = graft && label === "removed" ? "graft" : label;
      mesh.userData.rest = new Float32Array(g.getAttribute("position").array);
      mesh.visible = !this.hidden.has(id);
      if (label === "removed" && !graft) mesh.renderOrder = 3;
      if (morph) this.morphPiece(mesh, morph, f);
      this.segmentForLabel(id, label).add(mesh);
      list.push(mesh);
    }
    this.pieces.set(id, list);
    return true;
  }

  /** 水平断の切り口に面を張る対象。 */
  private updateSection(): void {
    if (!this.sectionCaps.active) return;
    const bones = [...this.pieces.values()].flat().filter((m) => m.visible && m.userData.piece !== "removed");
    const solid = this.soft?.solidSectionMeshes ?? [];
    const under = this.soft?.underSectionMeshes ?? [];
    this.sectionCaps.update(
      [...bones, ...(this.spacers as THREE.Mesh[]), ...(this.soft?.sectionMeshes ?? []), ...solid, ...under, ...(this.structures?.sectionMeshes ?? []), ...(this.implants?.sectionMeshes ?? [])],
      new Set(solid),
      new Set(under),
    );
  }

  /** 椎弓形成のスペーサー (最終状態のみ)。 */
  private addSpacers(): void {
    const mat = MATERIALS.cement();
    for (const c of this.cuts) {
      if ((c.kind !== "laminoplastyOpen" && c.kind !== "laminoplastyFrench") || c.spacer === false) continue;
      const f = this.boneFrame(c.bone);
      if (!f) continue;
      const hinges = laminoplastyHinges(c, f);
      const a = f.aCanalPost - 4;
      let p: Vec3, q: Vec3;
      if (c.kind === "laminoplastyOpen") {
        const s = c.side === "R" ? -1 : 1;
        // 外側塊の切り口と、開いた椎弓の切り口のあいだ
        const h = laminaHinge(f);
        p = fromLocal(f, [s * h.l, 0, h.a - 2.5]);
        q = rotateAboutUp(f, hinges[0].hinge, hinges[0].rotation, fromLocal(f, [s * (h.l - DOOR_GAP), 0, h.a - 2.5]));
      } else {
        // 棘突起の基部は椎体の中央より低い
        const u = -0.4 * f.height;
        p = rotateAboutUp(f, hinges[0].hinge, hinges[0].rotation, fromLocal(f, [SPLIT_GAP / 2, u, a - 2]));
        q = rotateAboutUp(f, hinges[1].hinge, hinges[1].rotation, fromLocal(f, [-SPLIT_GAP / 2, u, a - 2]));
      }
      const pv = new THREE.Vector3(...p);
      const qv = new THREE.Vector3(...q);
      const len = Math.max(pv.distanceTo(qv), 2);
      const box = new THREE.Mesh(new THREE.BoxGeometry(len + 1.5, f.height * 0.55, 4.5), mat);
      box.position.copy(pv).add(qv).multiplyScalar(0.5);
      const x = qv.clone().sub(pv).normalize();
      const y = new THREE.Vector3(...f.up);
      const z = new THREE.Vector3().crossVectors(x, y).normalize();
      box.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, new THREE.Vector3().crossVectors(z, x), z));
      box.name = `spacer-${c.bone}`;
      this.rig!.frameOf(c.bone).add(box);
      this.spacers.push(box);
    }
  }

  /** 切除・変形でランドマークの位置や座標系が変わったら表示中のマーカーを付け直す。 */
  private refreshMarkers(): void {
    for (const [id, m] of this.markers) {
      const l = this.atlas!.landmark(id);
      m.position.set(...this.landmarkLocal(id));
      const seg = this.segmentFor(l.bone, l.position);
      if (m.parent !== seg) seg.add(m);
    }
  }

  // ---------------------------------------------------------------- 線・ラベル

  /** 姿勢に合わせて更新される折れ線。points は現在の姿勢でのランドマークから計算する。 */
  addOverlay(id: string, points: (get: PointLookup) => Vec3[], style: OverlayStyle = {}): void {
    this.removeOverlay(id);
    const mat = new LineMaterial({
      color: new THREE.Color(style.color ?? 0x40c4ff).getHex(),
      linewidth: style.width ?? 2.5,
      dashed: !!style.dashed,
      dashSize: 6,
      gapSize: 4,
      depthTest: false,
      transparent: true,
    });
    mat.clipping = false; // 骨を切った断面の手前にあっても、作図の線は見せる
    const line = new Line2(new LineGeometry(), mat);
    line.renderOrder = 9;
    line.frustumCulled = false;
    line.visible = this.annotated;
    this.root.add(line);
    const o: Overlay = { line, points, closed: !!style.closed, last: null };
    this.overlays.set(id, o);
    this.updateOverlay(o);
    this.requestRender();
  }

  removeOverlay(id: string): void {
    const o = this.overlays.get(id);
    if (!o) return;
    o.line.removeFromParent();
    o.line.geometry.dispose();
    (o.line.material as THREE.Material).dispose();
    this.overlays.delete(id);
    this.requestRender();
  }

  /** 姿勢に合わせて位置と文字が更新されるラベル。awayFrom を渡すと、その点から離れる側に文字を伸ばす。 */
  addLabel(id: string, at: (get: PointLookup) => Vec3, text: string | ((get: PointLookup) => string), className = "measure", awayFrom?: (get: PointLookup) => Vec3): void {
    this.removeLabel(id);
    const el = makeLabel(typeof text === "string" ? text : "", className);
    const obj = new CSS2DObject(el);
    this.root.add(obj);
    this.labels.set(id, { obj, at, text: typeof text === "string" ? undefined : text, awayFrom, away: new THREE.Vector3() });
    this.requestRender();
  }

  removeLabel(id: string): void {
    const l = this.labels.get(id);
    if (!l) return;
    l.obj.removeFromParent();
    l.obj.element.remove();
    this.labels.delete(id);
    this.requestRender();
  }

  clearOverlays(): void {
    for (const id of [...this.overlays.keys()]) this.removeOverlay(id);
    for (const id of [...this.labels.keys()]) this.removeLabel(id);
  }

  private updateOverlay(o: Overlay): void {
    let pts: Vec3[];
    try {
      pts = o.points(this.landmarkWorld);
    } catch {
      return;
    }
    if (o.closed && pts.length > 2) pts.push(pts[0]);
    const flat = new Float32Array(pts.flat());
    const last = o.last;
    if (last && last.length === flat.length && last.every((v, i) => v === flat[i])) return;
    o.last = flat;
    const geom = o.line.geometry;
    const start = geom.getAttribute("instanceStart") as THREE.InterleavedBufferAttribute | undefined;
    if (last && last.length === flat.length && start) {
      const seg = start.data.array as Float32Array;
      for (let i = 0; i < pts.length - 1; i++) {
        seg.set(pts[i], i * 6);
        seg.set(pts[i + 1], i * 6 + 3);
      }
      start.data.needsUpdate = true;
      const dist = geom.getAttribute("instanceDistanceStart") as THREE.InterleavedBufferAttribute | undefined;
      if (dist) {
        const d = dist.data.array as Float32Array;
        let acc = 0;
        for (let i = 0; i < pts.length - 1; i++) {
          d[i * 2] = acc;
          acc += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]);
          d[i * 2 + 1] = acc;
        }
        dist.data.needsUpdate = true;
      }
      geom.computeBoundingSphere();
      return;
    }
    geom.setPositions(flat);
    if ((o.line.material as LineMaterial).dashed) o.line.computeLineDistances();
  }

  // ---------------------------------------------------------------- カメラ

  /** 見せる部分の正面の向き (`SceneSpec.heading`) が変わった分だけ、注視点のまわりにカメラを回す。向きは setView で決まるので、その前は何もしない */
  private turnTo(heading: number): void {
    if (this.heading === null || heading === this.heading) return;
    const turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(heading - this.heading));
    this.heading = heading;
    const { target } = this.controls;
    this.camera.position.sub(target).applyQuaternion(turn).add(target);
    this.camera.up.applyQuaternion(turn);
    this.camera.lookAt(target);
    this.controls.update();
  }

  setView(view: ViewName, opts: { target?: Vec3; distance?: number } = {}): void {
    this.heading = this.currentScene.heading ?? 0;
    const t = THREE.MathUtils.degToRad(this.heading);
    // 足はつま先、手の輪切りは手のひらを画面の上にする
    const frontUp = view === "superior" && this.currentScene.toesUp;
    const [dir, up] = [VIEWS[view].dir, frontUp ? ([0, 0, 1] as Vec3) : view === "left" && this.currentScene.backUp ? ([0, 0, -1] as Vec3) : VIEWS[view].up].map(([x, y, z]): Vec3 => [x * Math.cos(t) + z * Math.sin(t), y, z * Math.cos(t) - x * Math.sin(t)]);
    const pitch = THREE.MathUtils.degToRad(this.currentScene.pitch ?? 0);
    if (pitch && VIEWS[view].dir[1] === 0) {
      const [d, u] = [new THREE.Vector3(...dir), new THREE.Vector3(...up)];
      dir.splice(0, 3, ...d.clone().multiplyScalar(Math.cos(pitch)).addScaledVector(u, -Math.sin(pitch)).toArray());
      up.splice(0, 3, ...u.multiplyScalar(Math.cos(pitch)).addScaledVector(d, Math.sin(pitch)).toArray());
    }
    const target = opts.target ?? (this.controls.target.toArray() as Vec3);
    const dist = opts.distance ?? this.camera.position.distanceTo(this.controls.target);
    this.controls.target.set(...target);
    this.camera.up.set(...up);
    this.camera.position.set(target[0] + dir[0] * dist, target[1] + dir[1] * dist, target[2] + dir[2] * dist);
    this.camera.lookAt(...target);
    this.controls.update();
    this.requestRender();
  }

  /**
   * 真上・真下から見るときに、枠に収めた範囲より手前の立体を描かないようにする。
   * はじめから上か下を向いている症例は、隠すものを症例の側で選んであるので使わない (`clearsSight`)
   */
  setClearSight(on: boolean): void {
    this.clearSight = on;
    this.requestRender();
  }

  /** 表示中の骨 (または指定した骨) が収まるようにカメラを合わせる。 */
  frame(ids?: string[], margin = 1.15): void {
    this.fit(ids, margin);
  }

  /** 表示中の骨 (または指定した骨) が収まるようにカメラを合わせる。 */
  fit(ids?: string[], margin = 1.15): void {
    const box = new THREE.Box3();
    this.root.updateMatrixWorld(true);
    for (const [id, list] of this.pieces) {
      if (ids ? !ids.includes(id) : this.hidden.has(id)) continue;
      for (const m of list) if (m.userData.piece !== "removed") box.expandByObject(m);
    }
    this.fitBox(box, margin);
  }

  /**
   * Frame the bones (default: the visible ones) as posed in every one of `specs`, so that nothing leaves
   * the stage between e.g. `before` and `after`. The current scene is left as it is.
   */
  frameScenes(specs: SceneSpec[], ids?: string[], margin = 1.15): void {
    const rig = this.rig;
    if (!rig) return;
    const list = [...this.bones.keys()].filter((id) => (ids ? ids.includes(id) : !this.hidden.has(id)));
    const box = new THREE.Box3();
    const { morphs, cuts } = this;
    const setRig = (m: Map<string, MorphSpec[]>, c: CutSpec[], pose: Pose) => {
      this.morphs = m;
      this.cuts = c;
      rig.resetOsteotomies();
      this.applyCutAngles(c);
      this.applyMorphMotion();
      rig.applyPose(pose);
      this.root.updateMatrixWorld(true);
    };
    for (const s of specs) {
      setRig(morphsByBone(s.morphs), s.cuts ?? [], s.pose ?? {});
      for (const id of list) {
        // 骨切りした骨は上下の部分が離れる
        for (const seg of new Set([rig.frameOf(id), rig.upperFrameOf(id)])) box.union(this.restBoxes.get(id)!.clone().applyMatrix4(seg.matrixWorld));
      }
      for (const id of ids ?? []) {
        const l = this.atlas!.landmarks.get(id);
        if (l) box.expandByPoint(new THREE.Vector3(...fracturedPoint(s.fractures ?? [], this.atlas!, l.bone, l.position)).applyMatrix4(rig.frameOf(l.bone).matrixWorld));
      }
    }
    setRig(morphs, cuts, this.pose);
    if (this.tween) this.applyTween(this.tween.at);
    this.fitBox(box, margin);
  }

  private fitBox(box: THREE.Box3, margin: number): void {
    if (box.isEmpty()) return;
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    const fov = THREE.MathUtils.degToRad(this.camera.fov);
    const fitAngle = Math.min(fov, 2 * Math.atan(Math.tan(fov / 2) * this.camera.aspect));
    const dist = (sphere.radius * margin) / Math.sin(fitAngle / 2);
    const dir = this.camera.position.clone().sub(this.controls.target).normalize();
    this.controls.target.copy(sphere.center);
    this.camera.position.copy(sphere.center).addScaledVector(dir, dist);
    this.framed = sphere;
    this.controls.update();
    this.requestRender();
  }

  // ---------------------------------------------------------------- 操作

  /** 画面座標から骨をピックする (エディタ用)。 */
  pick(clientX: number, clientY: number): PickResult | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(ndc, this.camera);
    const targets = [...this.pieces.values()].flat().filter((m) => m.visible && m.userData.piece !== "removed");
    const hit = ray.intersectObjects(targets, false)[0];
    if (!hit) return null;
    const local = hit.object.worldToLocal(hit.point.clone());
    const bone = hit.object.userData.bone as string;
    return { bone, local: [local.x, local.y, local.z], world: [hit.point.x, hit.point.y, hit.point.z] };
  }

  /** 毎フレーム呼ばれるコールバックを登録する。戻り値で解除。登録している間は毎フレーム描く。 */
  onFrame(cb: () => void): () => void {
    this.frameCallbacks.add(cb);
    this.requestRender();
    return () => this.frameCallbacks.delete(cb);
  }

  /** 大血管などの構造のモデルを読み込んでいる間は true / True while models of extra structures are loading */
  get loading(): boolean {
    return this.structures?.busy ?? false;
  }

  /** 1 フレーム描画して PNG の data URL を返す。 */
  snapshot(): string {
    this.stale = true;
    this.draw();
    return this.renderer.domElement.toDataURL("image/png");
  }

  /**
   * 今の画面をラベルごと 2D のキャンバスに写す (画像・動画の保存用)。target を渡すと、その大きさのまま描き直す。
   * size は CSS の px での大きさ (省略時は画面のまま)。比が違うときも、縦と横に見えている範囲は欠けない。
   * square を付けると、画面の中央の正方形 (frameScenes などで合わせた範囲) だけが欠けないように、大きく描く。transparent で背景を抜く。
   * keepOut: あとから文字を書く範囲 (size の中の px)。ラベルをここに置かない。
   * Copies the current picture, labels included, onto a 2D canvas. Remember the credit for the models.
   */
  capture(target?: HTMLCanvasElement, options: { size?: [width: number, height: number]; transparent?: boolean; square?: boolean; keepOut?: { left: number; top: number; w: number; h: number }[] } = {}): HTMLCanvasElement {
    const { size, transparent, square } = options;
    if (!size) return this.copyStage(target, transparent);
    const [aspect, zoom] = [this.camera.aspect, this.camera.zoom];
    const { width, height } = this.size();
    this.dissolve.clear();
    this.captureSize = size;
    this.keepOut = options.keepOut ?? [];
    const wanted = size[0] / size[1];
    this.camera.zoom = zoom * (square ? Math.min(1, wanted) / Math.min(1, aspect) : Math.min(1, wanted / aspect));
    try {
      this.resize();
      return this.copyStage(target, transparent);
    } finally {
      this.keepOut = [];
      // 大きなキャンバスに枠が押し広げられていることがあるので、枠を測り直さずに元の大きさへ戻す
      this.captureSize = [width, height];
      this.camera.zoom = zoom;
      this.stage.width = 0;
      this.resize();
      this.captureSize = null;
    }
  }

  /**
   * 今の場面で骨以外に描いているものと、色を付けた骨を `部品:rrggbb` で挙げる (骨そのものは `bone`、場所で色の変わるものは `vertex`)。
   * 症例ごとの色の説明 (`legendColors.ts`) を `tools/legend.mjs` が集めるのに使う。
   */
  drawnColors(): string[] {
    const bones = new Set(this.loadedBones);
    const out = new Set<string>();
    this.root.traverseVisible((o) => {
      if (!(o instanceof THREE.Mesh) || !o.geometry.getAttribute("position")) return;
      let part = "";
      for (let a: THREE.Object3D | null = o; a && !part; a = a.parent) part = a.userData.kind ?? "";
      const name = o.name.split(":")[0];
      part ||= bones.has(name) ? "bone" : name.replace(/-(?:[CTL]\d+|S1|sacrum|[LR])\b.*$/, "").replace(/_[LR]$/, "");
      for (const m of [o.material].flat() as THREE.MeshStandardMaterial[]) if (part && m.color && m.colorWrite) out.add(`${part}:${m.vertexColors ? "vertex" : m.color.getHexString()}`);
    });
    return [...out];
  }

  /**
   * 今の画面に見えている立体を glb (glTF 2.0) にする。PowerPoint の「3D モデル」などに入れて回せる。画面の外へ続く骨は画面の縁で切り、
   * 断面もそのまま切る。文字と作図の線は入らない。The BodyParts3D credit is written into the file; show it next to the model as well.
   */
  exportGlb(name = "bone-atlas"): Uint8Array<ArrayBuffer> {
    this.draw(); // 断面のふたを今の形に合わせる
    this.camera.updateMatrixWorld();
    const target = this.controls.target;
    const half = this.camera.position.distanceTo(target) * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) / this.camera.zoom;
    const frame = [half * this.camera.aspect, half].flatMap((r, i) => [1, -1].map((s) => {
      const n = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, i).multiplyScalar(s);
      return { n: n.toArray() as Vec3, d: n.dot(target) + r, cap: true };
    }));
    const section = this.renderer.clippingPlanes.map((p) => ({ n: p.normal.clone().negate().toArray() as Vec3, d: p.constant }));
    return sceneToGlb(this.scene, { frame, section, center: target.toArray() as Vec3, name, copyright: `Bone Atlas (https://bone-atlas.masaki39.net), CC BY 4.0. 3D models: ${this.atlas?.manifest.attribution ?? "BodyParts3D"}` });
  }

  /** 背景だけを変えて描き、画素を読む */
  private pixelsOn(background: number): ImageData {
    const from = this.renderer.domElement;
    this.scene.background = new THREE.Color(background);
    this.stale = true;
    this.draw();
    const g = Object.assign(document.createElement("canvas"), { width: from.width, height: from.height }).getContext("2d", { willReadFrequently: true });
    if (!g) throw new Error("2D canvas is not available");
    g.drawImage(from, 0, 0);
    return g.getImageData(0, 0, from.width, from.height);
  }

  /** 背景を抜いた今の画面 */
  private cutout(): HTMLCanvasElement {
    const { background } = this.scene;
    this.dissolve.clear();
    try {
      const picture = this.pixelsOn(0x000000);
      matte(picture.data, this.pixelsOn(0xffffff).data);
      const canvas = Object.assign(document.createElement("canvas"), { width: picture.width, height: picture.height });
      canvas.getContext("2d")!.putImageData(picture, 0, 0);
      return canvas;
    } finally {
      this.scene.background = background;
      this.stale = true;
      this.draw();
    }
  }

  private copyStage(target?: HTMLCanvasElement, transparent = false): HTMLCanvasElement {
    if (!transparent) {
      this.stale = true;
      this.draw();
    }
    const from = transparent ? this.cutout() : this.renderer.domElement;
    const out = target ?? Object.assign(document.createElement("canvas"), { width: from.width, height: from.height });
    const g = out.getContext("2d");
    if (!g) throw new Error("2D canvas is not available");
    g.clearRect(0, 0, out.width, out.height);
    g.drawImage(from, 0, 0, out.width, out.height);
    const stage = this.labelRenderer.domElement.getBoundingClientRect();
    if (!stage.width || !stage.height) return out;
    g.save();
    g.scale(out.width / stage.width, out.height / stage.height);
    for (const el of this.labelRenderer.domElement.querySelectorAll<HTMLElement>(".bone-atlas-label")) {
      const box = el.getBoundingClientRect();
      if (!box.width || !el.textContent) continue;
      const css = getComputedStyle(el);
      const [x, y] = [box.left - stage.left, box.top - stage.top];
      g.globalAlpha = Number(css.opacity);
      g.fillStyle = css.backgroundColor;
      g.beginPath();
      g.roundRect(x, y, box.width, box.height, parseFloat(css.borderRadius) || 0);
      g.fill();
      g.fillStyle = css.color;
      g.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(el.textContent, x + box.width / 2, y + box.height / 2);
    }
    g.restore();
    return out;
  }

  /** Pixels drawn per CSS pixel, e.g. to capture a sharper picture. `null` follows the screen again (at most 2). */
  setPixelRatio(ratio: number | null): void {
    if (this.disposed) return;
    this.pixelRatio = ratio;
    this.stage.dpr = 0;
    this.resize();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    this.resizeObserver.disconnect();
    this.visibilityObserver?.disconnect();
    this.renderer.domElement.removeEventListener("webglcontextrestored", this.onContextRestored);
    // animateScene を待っている側を止めたままにしない
    this.animation?.resolve();
    this.animation = null;
    this.clearScene();
    this.clearOverlays();
    this.hideLandmarks();
    this.sectionCaps.dispose();
    this.dissolve.dispose();
    this.controls.dispose();
    for (const list of this.pieces.values()) for (const m of list) m.geometry.dispose();
    for (const m of this.bones.values()) m.geometry.dispose();
    for (const m of [...this.boneMaterials.values(), this.boneMaterial, this.fusedMaterial, this.resectedMaterial, this.graftMaterial, ...Object.values(this.partMaterials), ...this.tintMaterials.values()]) m.dispose();
    this.environment?.dispose();
    this.renderer.dispose();
    // ブラウザが同時に持てる WebGL の数には上限があるので、すぐに手放す
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
    this.labelRenderer.domElement.remove();
  }

  // ---------------------------------------------------------------- 内部

  private size() {
    if (this.captureSize) return { width: this.captureSize[0], height: this.captureSize[1] };
    return { width: this.container.clientWidth || 1, height: this.container.clientHeight || 1 };
  }

  private resize(): void {
    const { width, height } = this.size();
    const dpr = window.devicePixelRatio;
    if (width === this.stage.width && height === this.stage.height && dpr === this.stage.dpr) return;
    if (dpr !== this.stage.dpr) this.renderer.setPixelRatio(this.pixelRatio ?? Math.min(dpr, 2));
    this.stage = { width, height, dpr };
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.labelRenderer.setSize(width, height);
    // 大きさを変えるとキャンバスは消えるので、次のフレームを待たずに描く
    this.draw();
  }

  private tick(): void {
    if (this.animation) this.stepAnimation(performance.now());
    else if (this.sceneDirty && this.atlas) this.redrawScene();
    this.controls.update();
    for (const cb of this.frameCallbacks) cb();
    // コールバックが骨やシーンを直接動かすかもしれない
    if (this.isContinuous || this.frameCallbacks.size) this.stale = true;
    this.draw();
  }

  private draw(): void {
    if (this.stale) this.updateFollowers();
    this.stale = false;
    this.skyLight.position.set(0, 1, 0).applyQuaternion(this.camera.quaternion);
    this.scene.environmentRotation.setFromQuaternion(this.camera.quaternion);
    this.clearLineOfSight();
    this.renderer.render(this.scene, this.camera);
    this.dissolve.draw(this.camera);
    this.structures?.faceCamera(this.camera);
    this.labelRenderer.render(this.scene, this.camera);
    this.placeLabels();
    this.dissolve.drawLabels();
  }

  /**
   * 真上や真下から見るとき、見せる範囲とカメラの間にある立体を描かない (足を上から見ると、骨盤が手前に写って足が隠れるため)。
   * 表示の設定 (visible) には触れず、カメラに写らない層 (1) へ移すだけなので、書き出しや骨の一覧には影響しない。
   * 脛骨のように見せる範囲から手前へ長くのびる骨は、範囲のすぐ手前でカメラの近い面を使って切る。
   */
  private clearLineOfSight(): void {
    const { framed } = this;
    const dir = this.camera.position.clone().sub(this.controls.target).normalize().y;
    const side = framed && this.clearSight && Math.abs(dir) > STEEP ? Math.sign(dir) : 0;
    if (!side && !this.outOfSight.size && this.camera.near === NEAR) return;
    for (const m of this.outOfSight) m.layers.set(0);
    this.outOfSight.clear();
    this.setNear(NEAR);
    if (!side || !framed) return;
    this.root.updateMatrixWorld();
    const box = new THREE.Box3();
    let tall = false;
    this.root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const g = o.geometry as THREE.BufferGeometry;
      if (!g.boundingBox) g.computeBoundingBox();
      if (!g.boundingBox || g.boundingBox.isEmpty()) return;
      box.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
      const [low, high] = side > 0 ? [box.min.y, box.max.y] : [-box.max.y, -box.min.y];
      const edge = side * framed.center.y + framed.radius;
      if (low <= edge) {
        tall ||= high > edge + framed.radius;
        return;
      }
      o.layers.set(1);
      this.outOfSight.add(o);
    });
    if (tall) this.setNear(Math.max(NEAR, this.camera.position.distanceTo(framed.center) - framed.radius * 1.7));
  }

  private setNear(near: number): void {
    if (this.camera.near === near) return;
    this.camera.near = near;
    this.camera.updateProjectionMatrix();
  }

  /** 骨に付いて動くもの (軟部組織・インプラント・切り口・線・ラベル) を今の姿勢に合わせる。 */
  private updateFollowers(): void {
    if (this.atlas) {
      this.root.updateMatrixWorld(true);
      const ctx = this.ctx;
      this.soft?.update(ctx);
      this.implants?.update(ctx);
      this.structures?.update(ctx);
      this.updateSection();
    }
    for (const o of this.overlays.values()) this.updateOverlay(o);
    for (const l of this.labels.values()) {
      try {
        l.obj.position.set(...l.at(this.landmarkWorld));
        if (l.awayFrom) l.away.set(...l.awayFrom(this.landmarkWorld));
        if (!l.text) continue;
        const text = l.text(this.landmarkWorld);
        if (l.obj.element.textContent !== text) l.obj.element.textContent = text;
      } catch {
        /* ランドマークのない骨は無視 */
      }
    }
  }

  /** 画像に写す間、ラベルを置かない範囲 */
  private keepOut: { left: number; top: number; w: number; h: number }[] = [];
  /** CSS2DRenderer が置いたラベルを、ステージからはみ出さず重ならない位置へずらす。 */
  private placeLabels(): void {
    const { width, height } = this.stage;
    const v = new THREE.Vector3();
    const screenX = (p: THREE.Vector3) => ((p.project(this.camera).x + 1) / 2) * width;
    const items: { el: HTMLElement; box: Parameters<typeof layoutLabels>[0][number] }[] = [];
    const add = (obj: CSS2DObject, opts: { pin?: boolean; linger?: boolean; avoid?: boolean; cx?: number }) => {
      const el = obj.element;
      if (!el.isConnected || el.style.display === "none") return;
      const text = el.textContent ?? "";
      let size = this.labelSizes.get(el);
      if (size?.text !== text) {
        size = { text, w: el.offsetWidth, h: el.offsetHeight };
        if (size.w) this.labelSizes.set(el, size);
      }
      const x = screenX(v.setFromMatrixPosition(obj.matrixWorld));
      const y = ((1 - v.y) / 2) * height;
      items.push({ el, box: { x, y, w: size.w, h: size.h, cx: opts.cx ?? obj.center.x, cy: obj.center.y, pin: opts.pin, linger: opts.linger, avoid: opts.avoid } });
    };
    for (const l of this.implants?.labels ?? []) add(l, { pin: true, avoid: true });
    for (const l of [...(this.soft?.labels ?? []), ...(this.structures?.labels ?? [])]) add(l, { avoid: true });
    for (const l of this.labels.values()) {
      let cx: number | undefined;
      if (l.awayFrom) {
        const dx = screenX(v.setFromMatrixPosition(l.obj.matrixWorld)) - screenX(this.root.localToWorld(v.copy(l.away)));
        cx = 0.5 - 0.5 * THREE.MathUtils.clamp(dx / 30, -1, 1);
      }
      add(l.obj, { linger: true, avoid: true, cx });
    }
    for (const m of this.markers.values()) for (const c of m.children) if (c instanceof CSS2DObject) add(c, {});
    layoutLabels(items.map((i) => i.box), width, height, this.keepOut).forEach(({ left, top }, i) => {
      items[i].el.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)`;
    });
  }
}

/** ラベル要素 (CSS2D)。 */
function makeLabel(text: string, className: string): HTMLElement {
  const el = document.createElement("div");
  el.className = `bone-atlas-label bone-atlas-label--${className}`;
  el.textContent = text;
  Object.assign(el.style, {
    font: "12px/1.3 system-ui, sans-serif",
    color: "#fff",
    background: "rgba(0,0,0,0.55)",
    padding: "1px 5px",
    borderRadius: "3px",
    whiteSpace: "nowrap",
  });
  return el;
}

